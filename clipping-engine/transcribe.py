"""Run offline speech recognition on the episode's original audio."""
import argparse
import json
import os
from pathlib import Path


def main():
    from faster_whisper import WhisperModel

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("audio", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("models", type=Path)
    parser.add_argument("duration", type=int)
    parser.add_argument("--language")
    args = parser.parse_args()
    language = args.language.split("-")[0] if args.language else None
    model_name = os.environ.get("CLIPPING_WHISPER_MODEL", "base.en" if language == "en" else "base")
    # Reuse an existing complete Hugging Face snapshot when available.
    cache = Path(os.environ.get("HF_HUB_CACHE", Path.home() / ".cache/huggingface/hub"))
    snapshots = cache / f"models--Systran--faster-whisper-{model_name}" / "snapshots"
    for snapshot in sorted(snapshots.glob("*")):
        if all((snapshot / name).is_file() for name in ("model.bin", "config.json", "tokenizer.json")):
            model_name = str(snapshot)
            break
    model = WhisperModel(model_name, device="cpu", compute_type="int8", download_root=str(args.models))
    segments, _ = model.transcribe(str(args.audio), language=language, word_timestamps=True, vad_filter=True)
    words = []
    for segment in segments:
        for word in segment.words or []:
            start = max(words[-1]["endMs"] if words else 0, round(word.start * 1000))
            end = min(args.duration, round(word.end * 1000))
            if start < end and word.word.strip():
                words.append(dict(text=word.word.strip(), startMs=start, endMs=end))
    if not words:
        raise ValueError("Whisper found no timed dialogue.")
    args.output.write_text(json.dumps({"words": words}, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main()
