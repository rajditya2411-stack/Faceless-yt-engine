"""Timed captions and editorial ranges. Adapted from SupoClip workflows/units.py."""
import html
import json
from pathlib import Path
import re
import sys
from reel_styles import MUSIC, STYLES, REFERENCE

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "supoclip/backend/src"))
from workflows.language import ends_sentence, starts_lowercase


def milliseconds(value):
    parts = value.replace(",", ".").split(":")
    if len(parts) == 2:
        parts.insert(0, "0")
    hours, minutes, seconds = parts
    return (int(hours) * 3600 + int(minutes) * 60) * 1000 + round(float(seconds) * 1000)


def subtitles(data):
    cues = []
    for block in re.split(r"\n[ \t]*\n", data.strip()):
        lines = block.splitlines()
        if lines[0].startswith(("WEBVTT", "NOTE", "STYLE", "REGION")):
            continue
        if "-->" not in lines[0]:
            lines = lines[1:]
        if len(lines) < 2 or "-->" not in lines[0]:
            raise ValueError("Malformed subtitle cue.")
        start, end = lines[0].split("-->")
        text = html.unescape(re.sub("<[^>]+>", "", " ".join(lines[1:])))
        cues.append(dict(text=text, startMs=milliseconds(start.strip()),
                         endMs=milliseconds(end.strip().split(" ")[0])))
    return cues


def normalize(path, duration):
    data = path.read_text(encoding="utf-8-sig")
    timing = "word"
    if path.suffix.lower() in (".srt", ".vtt"):
        rows = subtitles(data)
        timing = "phrase"
    else:
        rows = json.loads(data)
        if isinstance(rows, dict):
            timing = "word" if "words" in rows else "phrase"
            rows = rows.get("words", rows.get("cues"))
    if not isinstance(rows, list) or not rows:
        raise ValueError("Supply timed JSON words, cues, SRT or WebVTT from speech.wav.")
    items = []
    for number, row in enumerate(rows, 1):
        if not isinstance(row, dict):
            raise ValueError(f"Expected an object at caption {number}.")
        text = row.get("text", row.get("w", row.get("word")))
        if not isinstance(text, str) or not text.strip():
            raise ValueError(f"Missing caption text at {number}.")
        if "startMs" in row:
            start, end = row["startMs"], row.get("endMs")
        else:
            start, end = row.get("s", row.get("start")), row.get("e", row.get("end"))
            if any(type(t) not in (int, float) for t in (start, end)):
                raise ValueError(f"Missing timings at caption {number}.")
            start, end = round(start * 1000), round(end * 1000)
        if type(start) != int or type(end) != int or not 0 <= start < end <= duration:
            raise ValueError(f"Invalid or out-of-source timing at caption {number}.")
        if items and start < items[-1]["endMs"]:
            raise ValueError(f"Overlapping or unordered caption {number}. Export sequential cues.")
        items.append(dict(text=text.strip(), startMs=start, endMs=end, speaker=row.get("speaker")))
    return dict(timing=timing, items=items)


def sentences(items):
    units = []
    first = 0
    for index, item in enumerate(items):
        if index + 1 < len(items):
            following = items[index + 1]
            gap = following["startMs"] - item["endMs"]
            change = following["speaker"] is not None and following["speaker"] != item["speaker"]
            pause = gap >= 2500 or (gap >= 800 and not starts_lowercase(following["text"]))
            punctuation = ends_sentence(item["text"].split()[-1], following["text"], gap / 1000)
            # Unpunctuated runs still need addressable breaks at whole cue boundaries.
            if not (change or pause or punctuation or item["endMs"] - items[first]["startMs"] >= 20000):
                continue
        units.append(dict(id=len(units) + 1, startMs=items[first]["startMs"], endMs=item["endMs"],
                          text=" ".join(i["text"] for i in items[first:index + 1])))
        first = index + 1
    return units


def sections(units):
    parts = []
    start = 0
    while start < len(units):
        end = start + 1
        while end < len(units) and units[end]["startMs"] - units[start]["startMs"] < 600000:
            end += 1
        parts.append(units[start:end])
        if end == len(units):
            break
        overlap = end
        while overlap > start + 1 and units[overlap - 1]["startMs"] >= units[end]["startMs"] - 60000:
            overlap -= 1
        start = overlap
    return parts


def select(units, picks):
    if not isinstance(picks, list):
        raise ValueError("Expected a ranked picks array.")
    clips, skipped, accepted = [], [], []
    for rank, pick in enumerate(picks, 1):
        if not isinstance(pick, dict) or any(
            not isinstance(pick.get(key), str) or not pick[key].strip() for key in ("title", "reason")
        ):
            raise ValueError(f"Pick {rank} requires a title and reason.")
        first, last = pick.get("first"), pick.get("last")
        style, music = pick.get("captionStyle", "newsprint"), pick.get("musicBed", "none")
        if not isinstance(style, str) or style not in STYLES:
            raise ValueError(f"Unknown captionStyle at pick {rank}. Use {', '.join(STYLES)}.")
        if not isinstance(music, str) or (music != "none" and music not in MUSIC):
            raise ValueError(f"Unknown musicBed at pick {rank}. Use none or {', '.join(MUSIC)}.")
        if type(first) != int or type(last) != int or not 1 <= first <= last <= len(units):
            raise ValueError(f"Invalid sentence range at pick {rank}.")
        start, end = units[first - 1]["startMs"], units[last - 1]["endMs"]
        text = " ".join(unit["text"] for unit in units[first - 1:last])
        tokens = re.findall(r"\w+", text.casefold())
        phrases = set(zip(tokens, tokens[1:], tokens[2:])) or {text.casefold()}
        minimum = 7 if style in REFERENCE else 25
        emphasis = pick.get("emphasis", {})
        if not isinstance(emphasis, dict) or any(
                not k.strip() or v not in ("gold", "green", "pink", "red") for k, v in emphasis.items()):
            raise ValueError(f"Invalid emphasis at pick {rank}.")
        if not minimum * 1000 <= end - start <= 60000:
            reason = f"outside {minimum}–60 seconds"
        elif any(start < c["endMs"] and end > c["startMs"] for c in clips):
            reason = "overlap"
        elif any(len(old & phrases) >= 0.8 * len(old | phrases) for old in accepted):
            reason = "repeated transcript"
        elif len(clips) >= 5:
            reason = "batch full"
        else:
            clips.append(dict(rank=rank, title=pick["title"], reason=pick["reason"],
                              first=first, last=last, startMs=start, endMs=end, text=text,
                              **{key: pick[key] for key in ("captionStyle", "musicBed", "emphasis") if key in pick}))
            accepted.append(phrases)
            continue
        skipped.append(dict(rank=rank, reason=reason))
    return clips, skipped
