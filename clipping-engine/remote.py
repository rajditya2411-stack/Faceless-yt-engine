"""YouTube metadata, timed text, and bounded media downloads."""
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import parse_qs, urlsplit


def video_id(url):
    parsed = urlsplit(url)
    value = ""
    if parsed.hostname == "youtu.be":
        value = parsed.path.strip("/")
    elif parsed.hostname in {"youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com"}:
        if parsed.path == "/watch":
            value = parse_qs(parsed.query).get("v", [""])[0]
        else:
            match = re.fullmatch(r"/(?:shorts|live|embed)/([\w-]+)/?", parsed.path)
            value = match[1] if match else ""
    if parsed.scheme != "https" or not re.fullmatch(r"[a-zA-Z0-9_-]{11}", value):
        raise ValueError("Use an HTTPS YouTube video URL or a local video file.")
    return value


def yt(video, *options):
    from clip import LOCAL
    env = os.environ.copy()
    env["PYTHONPATH"] = os.pathsep.join(filter(None, (str(LOCAL / "packages"), env.get("PYTHONPATH"))))
    return subprocess.check_output([
        sys.executable, "-m", "yt_dlp", "--ignore-config", "--no-playlist", "--no-cache-dir",
        "--js-runtimes", "node", "--match-filter", "!is_live & live_status!=?is_upcoming",
        "--no-progress", *map(str, options), "--", f"https://www.youtube.com/watch?v={video}",
    ], env=env)


def metadata(video):
    raw = json.loads(yt(video, "--skip-download", "--dump-single-json"))
    if raw.get("id") != video or not raw.get("duration") or raw.get("live_status") in {"is_live", "is_upcoming"}:
        raise ValueError("Expected a finite YouTube episode.")
    original = next((f.get("language") for f in reversed(raw.get("formats", []))
                     if "original" in (f.get("format_note") or "").lower() and f.get("language")), None)
    return raw, original or raw.get("language")


def caption_choices(raw, language):
    automatic = raw.get("automatic_captions") or {}
    originals = [code for code in automatic if code.endswith("-orig")]
    if not language and originals:
        language = originals[0].removesuffix("-orig")
    manual = raw.get("subtitles") or {}
    code = language if language in manual else next((code for code in manual if language and
                 code.split("-")[0] == language.split("-")[0]), None)
    if code:
        yield "--write-subs", code
    for code in originals:
        if not language or code.startswith(language.split("-")[0] + "-"):
            yield "--write-auto-subs", code


def json3_cues(data, duration):
    events = {}
    for event in data.get("events", []):
        start = event.get("tStartMs", 0)
        end = min(duration, start + event.get("dDurationMs", 0))
        text = " ".join("".join(s.get("utf8", "") for s in event.get("segs", [])).split())
        if text and 0 <= start < end:
            if event.get("aAppend") and start in events:
                old = events[start]
                text = old[1] + " " + text
                end = max(old[0], end)
            events[start] = end, text
    starts = sorted(events)
    return [dict(startMs=start, endMs=min(end, following), text=text)
            for start, following in zip(starts, starts[1:] + [duration])
            for end, text in [events[start]]]


def captions(video, raw, language, folder, duration):
    for flag, code in caption_choices(raw, language):
        try:
            yt(video, "--skip-download", flag, "--sub-langs", "^" + re.escape(code) + "$",
               "--sub-format", "json3", "-o", folder / "track.%(ext)s")
            path = folder / f"track.{code}.json3"
            if path.is_file():
                cues = json3_cues(json.loads(path.read_bytes()), duration)
                if cues:
                    return cues
        except (ValueError, subprocess.CalledProcessError, OSError) as error:
            print(f"Could not use caption track {code}: {error}", file=sys.stderr)
    return []


def audio_selector(language):
    if language and re.fullmatch(r"[\w-]+", language):
        return f"ba[language={language}]"
    return "ba"


def downloaded(folder, name):
    files = [p for p in folder.glob(name + ".*") if p.suffix in {".m4a", ".mp4", ".webm", ".mkv", ".opus"}]
    if len(files) != 1:
        raise ValueError(f"Expected one completed {name} download.")
    return files[0]


def audio_only(video, language, folder):
    yt(video, "-f", audio_selector(language), "-o", folder / "audio.%(ext)s")
    return downloaded(folder, "audio")


def section(video, language, start, end, folder):
    yt(video, "--download-sections", f"*{start / 1000:.3f}-{end / 1000:.3f}",
       "--force-keyframes-at-cuts", "--merge-output-format", "mkv",
       "--downloader-args", "ffmpeg:-hide_banner -loglevel error",
       "-f", "bv[height<=1080]+" + audio_selector(language),
       "-o", folder / "section.%(ext)s")
    path = downloaded(folder, "section")
    measured = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type",
        "-of", "json", path]))
    streams = {s["codec_type"] for s in measured["streams"]}
    if not {"audio", "video"} <= streams or abs(float(measured["format"]["duration"]) -
                                              (end - start) / 1000) > .15:
        raise ValueError("Downloaded range is missing picture or dialogue, or has an unexpected duration.")
    return path
