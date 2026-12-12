"""Render the local Vey Cut opening camera test with Chrome, Kokoro and FFmpeg."""

import argparse
import base64
from math import ceil
from pathlib import Path
import shutil
import subprocess
import tempfile

import numpy as np
from scipy import signal
from scipy.io import wavfile
from playwright.sync_api import sync_playwright


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
FPS = 24
LENGTH = 30
RATE = 24000


def mix_sound(output):
    from kokoro_onnx import Kokoro

    cache = Path.home() / ".faceless-shorts" / "kokoro"
    kokoro = Kokoro(str(cache / "kokoro-v1.0.onnx"), str(cache / "voices-v1.0.bin"))
    random = np.random.default_rng(38)
    ticks = np.arange(RATE * LENGTH) / RATE
    rain = random.normal(0, 1, len(ticks))
    rain = signal.sosfilt(signal.butter(2, (125, 5500), btype="bandpass", fs=RATE, output="sos"), rain)
    wind = signal.sosfilt(signal.butter(1, 165, fs=RATE, output="sos"), random.normal(0, 1, len(ticks)))
    audio = 0.024 * rain + 0.065 * wind
    audio += 0.013 * np.sin(ticks * 2 * np.pi * 49) * (0.55 + 0.40 * np.sin(ticks * 0.9))

    def place(start, samples, gain):
        first = round(start * RATE)
        end = min(len(audio), first + len(samples))
        audio[first:end] += samples[:end-first] * gain

    def impact(start, freq, gain, length, decay):
        t = np.arange(round(length * RATE)) / RATE
        sample = (0.53 * np.sin(t * 2 * np.pi * freq) + 0.22 * np.sin(t * 2 * np.pi * freq * 2.34)
                  + 0.12 * random.normal(0, 1, len(t))) * np.exp(-t * decay)
        place(start, sample, gain)

    for start in (6.8, 8.03, 14.43, 16.2):
        impact(start, 660, .105, 0.41, 24)
    for start in (18.0, 18.52, 18.94, 19.08, 19.23):
        impact(start, 151, .22, .21, 24)
    impact(26.15, 414, .24, 3.5, 2.2)
    cues = [
        (10.18, "am_onyx", "Bell Bridge. West return. Please answer.", True),
        (13.10, "af_nicole", "West return. Clear.", False),
        (15.0, "am_onyx", "East return. Please answer.", True),
        (20.4, "af_bella", "Can you make it open from your side?", True),
        (23.15, "af_nicole", "Which side are you on?", False),
        (25.02, "af_bella", "The side with the wet steps.", True),
    ]
    for start, voice, text, radio in cues:
        samples, sr = kokoro.create(text, voice=voice, speed=1.02, lang="en-us")
        if sr != RATE:
            raise ValueError(f"Expected {RATE} Hz audio, got {sr}")
        peak = max(0.02, float(np.max(np.abs(samples))))
        if radio:
            samples = signal.sosfilt(signal.butter(2, (370, 3350), btype="bandpass", fs=RATE, output="sos"), samples)
        place(start, samples / peak, 0.43 if radio else 0.46)
        if radio:
            place(start + 0.072, samples / peak, 0.052)
    fade = np.minimum(np.minimum(ticks / .65, (LENGTH-ticks) / .80), 1)
    wavfile.write(output, RATE, np.int16(np.clip(audio * fade, -1, 1) * 32767))


def mix_foley(source, output):
    rate, wav = wavfile.read(source)
    if rate != RATE or wav.dtype != np.int16 or wav.ndim != 1:
        raise ValueError("Expected the 24 kHz mono PCM opening mix.")
    audio = wav.astype(float) / 32768
    random = np.random.default_rng(1738)
    t = np.arange(round(rate * .25))/rate
    for step, distance in enumerate(np.arange(.58, 7.0, .58), 1):
        low, high = 0., 1.
        for _ in range(24):
            u = (low+high)*.5
            if 7.06*(u-.075*np.sin(2*np.pi*u)) < distance:
                low = u
            else:
                high = u
        start = round(rate*(8 + (12.78-8)*high))
        wet = signal.sosfilt(signal.butter(2, (280, 3400), btype="bandpass", fs=rate, output="sos"),
                             random.normal(0, 1, len(t)))
        heel = np.sin(t*2*np.pi*(98-step%3*9))*np.exp(-t*32)
        tap = (.065*heel + .038*wet*np.exp(-t*24)) * np.minimum(t/.009,1)
        audio[start:start+len(tap)] += tap
    wavfile.write(output, rate, np.int16(np.clip(audio, -1, 1)*32767))


def browser_frames(ffmpeg, audio, output, samples, sculpted=False):
    with sync_playwright() as context:
        browser = context.chromium.launch(
            executable_path="C:/Program Files/Google/Chrome/Application/chrome.exe",
            args=["--allow-file-access-from-files", "--use-angle=swiftshader",
                  "--enable-unsafe-swiftshader", "--disable-background-networking"],
        )
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        page.on("pageerror", lambda error: print(error, flush=True))
        page.goto((HERE/"preview.html").as_uri() + ("?mara=3d" if sculpted else ""))
        page.wait_for_function("typeof window.capture === 'function'", timeout=20000)
        if samples:
            times = (9.5, 11.45, 13.6, 21.55, 23.85, 26) if sculpted else (103/30, 322/30, 449/30, 515/30, 693/30)
            folder = HERE / "sculta-mara" if sculpted else HERE
            for time in times:
                still = folder / f"frame-{round(time*30)}.jpg"
                still.write_bytes(base64.b64decode(page.evaluate("t => capture(t)", time)))
            return
        command = [
            ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe",
            "-framerate", str(FPS), "-probesize", "32", "-analyzeduration", "0",
            "-vcodec", "mjpeg", "-i", "pipe:0", "-i", str(audio),
        ]
        first, last = 0, FPS*LENGTH
        baseline = ROOT / "trial vids" / "other-end-of-the-bell--vey-cut--opening-preview.mp4"
        if sculpted and baseline.is_file():
            first, last = 8*FPS, ceil(24.9*FPS)
            command += [
                "-i", str(baseline), "-filter_complex",
                f"[2:v]trim=end_frame={first},setpts=PTS-STARTPTS,setsar=1[a];"
                "[0:v]setpts=PTS-STARTPTS,setsar=1[b];"
                f"[2:v]trim=start_frame={last},setpts=PTS-STARTPTS,setsar=1[c];"
                "[a][b][c]concat=n=3:v=1:a=0[edit]",
                "-map", "[edit]", "-map", "1:a:0",
            ]
        command += [
            "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
            "-r", str(FPS),
            "-c:a", "aac", "-b:a", "160k", "-af", "alimiter=limit=0.84:level=false",
            "-movflags", "+faststart", str(output),
        ]
        with subprocess.Popen(command, stdin=subprocess.PIPE) as process:
            for start in range(first, last, 6):
                count = min(6, last-start)
                batch = page.evaluate("([f,fps,n]) => Array.from({length:n},(_,i)=>capture((f+i)/fps))",
                                      [start,FPS,count])
                for frame in batch:
                    process.stdin.write(base64.b64decode(frame))
                if (start-first) % 60 == 0:
                    print(f"Captured {start+count-first}/{last-first} new frames", flush=True)
            process.stdin.close()
            if process.wait():
                raise RuntimeError("FFmpeg failed to encode the opening.")
        browser.close()


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--samples", action="store_true")
    cli.add_argument("--audio", type=Path)
    cli.add_argument("--sculta-mara", action="store_true", help="Use the articulated Sculta model.")
    args = cli.parse_args()
    ffmpeg = shutil.which("ffmpeg")
    suffix = "sculta-mara" if args.sculta_mara else "opening-preview"
    output = ROOT / "trial vids" / f"other-end-of-the-bell--vey-cut--{suffix}.mp4"
    if args.samples:
        browser_frames(None, None, None, True, args.sculta_mara)
    else:
        with tempfile.TemporaryDirectory() as tmp:
            audio = args.audio or Path(tmp) / "opening.wav"
            if not args.audio:
                mix_sound(audio)
            if args.sculta_mara:
                wet_mix = Path(tmp) / "mara-foley.wav"
                mix_foley(audio,wet_mix)
                audio = wet_mix
            browser_frames(ffmpeg, audio, output, False, args.sculta_mara)


if __name__ == "__main__":
    main()
