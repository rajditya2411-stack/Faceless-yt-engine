"""Editorial captions and their ASS representation for FFmpeg/libass."""
from pathlib import Path

MUSIC_DIR = Path(__file__).resolve().parent / "music"
MUSIC = {
    "sincerely": ("Sincerely", "USUAN1900016"),
    "backbay-lounge": ("Backbay Lounge", "USUAN1700068"),
    "fluidscape": ("Fluidscape", "USUAN1100393"),
    "investigations": ("Investigations", "USUAN1100646"),
    "cipher": ("Cipher", "USUAN1100844"),
    "carefree": ("Carefree", "USUAN1400037"),
}
REFERENCE = ("briefing", "contrast", "keepsake")
# ASS colors are encoded BGR.
STYLES = {
    "briefing": ("Arial", 53, "FFFFFF", "00EFFF", 3, 2),
    "contrast": ("Arial Black", 65, "FFFFFF", "00EFFF", 2, 5),
    "keepsake": ("Impact", 64, "FFFFFF", "39BEFF", 2, 5),
    "signal": ("Impact", 90, "F4F8F8", "6BFBD4", 5, 2),
    "newsprint": ("Georgia", 76, "E7F2FF", "82A1FF", 3, 1),
    "field-notes": ("Consolas", 59, "F1F9F3", "FFDB80", 2, 1),
    "afterglow": ("Segoe UI", 66, "FAECF7", "FFA5E8", 3, 2),
}


def credit(track):
    if track == "none":
        return None
    title, isrc = MUSIC[track]
    return (f'{title} by Kevin MacLeod (Incompetech), excerpted and mixed. '
            f'https://incompetech.com/music/royalty-free/index.html?isrc={isrc} '
            'Licensed CC BY 4.0 https://creativecommons.org/licenses/by/4.0/')


def stamp(ms):
    minutes, sub = divmod(ms // 10, 6000)
    seconds, cs = divmod(sub, 100)
    return f"{minutes // 60}:{minutes % 60:02}:{seconds:02}.{cs:02}"


def escaped(text):
    # Keep subtitle input literal. ASS uses braces and backslashes for control sequences.
    return text.translate(str.maketrans({"\\": "＼", "{": "｛", "}": "｝"}))


def caption_script(props, name):
    font, size, ink, accent, outline, alignment = STYLES[name]
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,{font},{size},&H00{ink},&H00{accent},&H00181010,&H80181010,-1,0,0,0,100,100,0,0,1,{outline},2,{alignment},126,154,440,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    events = []

    def event(layer, start, end, margin, text):
        if stamp(end) != stamp(start):
            events.append(f"Dialogue: {layer},{stamp(start)},{stamp(end)},Caption,,0,0,{margin},,{text}")

    if name in REFERENCE:
        return header + reference_events(props, name, size, accent)
    for page in props["pages"]:
        start, end = page[0]["startMs"], page[-1]["endMs"]
        # Split cue events when the face layout changes so captions clear the split seam.
        split_changes = [round(point["frame"] * 1000 / 30)
                         for previous, point in zip(props["track"], props["track"][1:])
                         if (len(previous["centers"]) == 2) != (len(point["centers"]) == 2)
                         and start < point["frame"] * 1000 / 30 < end]
        boundaries = sorted({start, end, *split_changes,
                             *(cue[key] for cue in page for key in ("startMs", "endMs"))})
        texts = [escaped(cue["text"]) for cue in page]
        if name == "signal":
            texts = [word.upper() for word in texts]
        length = len(" ".join(texts))
        font_size = min(size, max(38, 3200 // max(1, length)))
        for enter, leave in zip(boundaries, boundaries[1:]):
            active = next((i for i, cue in enumerate(page) if cue["startMs"] <= enter < cue["endMs"]), -1)
            faces = next(len(p["centers"]) for p in reversed(props["track"])
                         if p["frame"] <= round(enter * .03))
            margin = 825 if faces == 2 else 452
            base = rf"{{\fs{font_size}}}"
            words = []
            for i, word in enumerate(texts):
                if i == active:
                    detail = {"signal": r"\fsp2", "newsprint": r"\i1",
                              "field-notes": r"\u1", "afterglow": r"\blur0.25"}[name]
                    words.append(rf"{{\1c&H{accent}&{detail}}}{word}{{\rCaption\fs{font_size}}}")
                else:
                    words.append(word)
            if name in ("newsprint", "field-notes"):
                y = 1920 - margin
                shape = "m 0 0 l 5 0 5 74 0 74" if name == "newsprint" else "m 0 0 l 22 0 22 4 5 4 5 68 22 68 22 72 0 72"
                event(0, enter, leave, margin, rf"{{\an7\pos(91,{y - 75})\bord0\shad0\1c&H{accent}&\p1}}{shape}")
            if name == "afterglow":
                fade = r"\fad(95,0)" if enter == start else ""
                glow = rf"{{\fs{font_size}\1c&H{accent}&\3c&H{accent}&\alpha&HAA&\bord7\blur7{fade}}}"
                event(0, enter, leave, margin, glow + " ".join(texts))
                base = rf"{{\fs{font_size}\3c&H322031&\bord5\shad3{fade}}}"
            event(1, enter, leave, margin, base + " ".join(words))
    return header + "\n".join(events) + "\n"


def reference_events(props, name, size, accent):
    events = []
    colors = dict(red="2424FF", green="47EF54", pink="CD68FF", gold=accent)
    highlights = {k.upper(): colors[v] for k, v in props.get("emphasis", {}).items()}

    def line(text, y, start, end, limit, glow=True):
        words = escaped(" ".join(text.upper().split())).split()
        if not words or stamp(start) == stamp(end):
            return
        # Keep the same line breaks on both layers.
        rows = [[]]
        for word in words:
            if rows[-1] and len(" ".join(rows[-1] + [word])) > limit:
                rows.append([])
            rows[-1].append(word)
        width = max(len(" ".join(row)) for row in rows)
        fs = min(size, int((1050 if name == "contrast" else 1330) / max(width, 1)))
        for layer in ([0, 1] if glow else [1]):
            def paint(word):
                color = highlights.get(word.strip(".,!?:;’'"), "FFFFFF")
                return rf"{{\1c&H{color}&\3c&H{color if not layer else '101010'}&}}{word}"
            body = r"\N".join(" ".join(map(paint, row)) for row in rows)
            effect = r"\blur18\bord9\alpha&H85&" if not layer else r"\bord1"
            tags = rf"{{\an5\pos(540,{y})\q2\fs{fs}\shad0{effect}}}"
            events.append(f"Dialogue: {layer},{stamp(start)},{stamp(end)},Caption,,40,40,0,,{tags}{body}")

    if name != "contrast":
        end = round(props.get("frames", 30) * 1000 / 30)
        line(props.get("headline", ""), 559 if name == "briefing" else 355, 0, end, 26, False)
    # Hold the caption baseline steady even when the speaker leans forward.
    y = 1340
    if name == "contrast":
        chin = max((p.get("faceBottom", 0) for p in props["track"] if len(p["centers"]) == 1),
                   default=0)
        y = min(1450, max(1030, round(224 + 1472 * chin + 100)))
    for page in props["pages"]:
        line(" ".join(w["text"] for w in page), y,
             page[0]["startMs"], page[-1]["endMs"], 18)
    return "\n".join(events) + "\n"
