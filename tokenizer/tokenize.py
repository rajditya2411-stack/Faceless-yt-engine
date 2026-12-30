"""Script-to-Visual Tokenizer for Faceless Shorts (Minimalism & Neubrutalism).

Breaks narration scripts (script.json or raw text) into quantitative units,
(Subject + Action/Context) pairs, and content tokens, then classifies each beat as:
  - LIBRARY            : Covered by reusable engine widgets/entities
  - LIBRARY [COOLDOWN] : Exists in library, but recently used (avoid overfitting!)
  - ONLINE / NEW       : Novel visual metaphor -> research online & craft custom visual

Antigravity also acts as a semantic co-tokenizer alongside this deterministic tool.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path
from functools import lru_cache
from sqlite3 import Error as HistoryError
from typing import Any

HERE = Path(__file__).resolve().parent
REGISTRY_PATH = HERE / "library_registry.json"
HISTORY_PATH = HERE / "usage_history.json"
DICTIONARY_PATH = HERE / "visual_dictionary.json"
TERM = re.compile(r"[^\W_]+(?:[’'][^\W_]+)*", re.UNICODE)

STOPWORDS = {
    "a", "about", "above", "across", "after", "again", "against", "all", "almost",
    "alone", "along", "already", "also", "although", "always", "am", "among", "an",
    "and", "another", "any", "anything", "are", "around", "as", "at", "away", "back",
    "be", "became", "because", "become", "been", "before", "being", "below", "between",
    "beyond", "both", "broke", "but", "by", "can", "could", "did", "do", "does", "doing",
    "done", "down", "during", "each", "either", "else", "enough", "even", "ever", "every",
    "everything", "exact", "facing", "fast", "few", "finally", "first", "five", "for",
    "forced", "from", "full", "further", "get", "got", "had", "has", "have", "having",
    "he", "her", "here", "hers", "herself", "him", "himself", "his", "how", "however",
    "i", "if", "in", "inside", "into", "is", "it", "its", "itself", "just", "keep",
    "kept", "knew", "know", "known", "last", "later", "learned", "least", "left", "less",
    "let", "letting", "like", "little", "long", "made", "make", "making", "man", "many",
    "may", "maybe", "me", "might", "more", "most", "much", "must", "my", "myself",
    "near", "needed", "neither", "never", "new", "next", "no", "nobody", "none", "nor",
    "not", "now", "of", "off", "often", "old", "on", "once", "one", "only", "or",
    "other", "others", "our", "out", "over", "own", "part", "per", "piece", "put",
    "quite", "rather", "really", "replied", "said", "same", "saw", "say", "see",
    "seemed", "seen", "set", "several", "she", "should", "show", "since", "so", "some",
    "something", "soon", "still", "such", "take", "taken", "than", "that", "the",
    "their", "them", "themselves", "then", "there", "these", "they", "thing", "this",
    "those", "though", "three", "through", "tiny", "to", "today", "together", "told",
    "too", "took", "toward", "tried", "true", "turned", "two", "under", "until", "up",
    "upon", "us", "use", "used", "using", "very", "walked", "want", "wanted", "was",
    "way", "we", "well", "went", "were", "what", "whatever", "when", "where", "whether",
    "which", "while", "who", "whom", "whose", "why", "will", "with", "within", "without",
    "work", "worked", "would", "year", "years", "yet", "you", "young", "your",
}

NUMBER_WORDS = {
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "twenty", "thirty", "forty", "fifty", "sixty",
    "seventy", "eighty", "ninety", "hundred", "thousand", "million", "billion",
}


def load_json(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path: Path, data: Any) -> None:
    path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def stem_word(word: str) -> str:
    w = re.sub(r"[^a-z0-9]", "", word.lower())
    if len(w) <= 3:
        return w
    if w.endswith("ies") and len(w) > 4:
        return w[:-3] + "y"
    if w.endswith("ing") and len(w) > 5:
        base = w[:-3]
        if len(base) >= 3 and base[-1] == base[-2]:
            base = base[:-1]
        return base
    if w.endswith("ed") and len(w) > 4:
        base = w[:-2]
        if len(base) >= 3 and base[-1] == base[-2]:
            base = base[:-1]
        return base
    if w.endswith(("sses", "shes", "ches", "xes", "zzes")) and len(w) > 4:
        return w[:-2]
    if w.endswith("s") and not w.endswith("ss") and len(w) > 3:
        return w[:-1]
    return w


def terms(text: str) -> list[str]:
    return [unicodedata.normalize("NFKC", match.group()).casefold().replace("’", "'").removesuffix("'s")
            for match in TERM.finditer(text)]


@lru_cache(maxsize=4096)
def phrase_terms(phrase):
    return tuple(terms(phrase))


def phrase_hits(tokens: list[str], phrase: str) -> list[tuple[int, int]]:
    wanted = phrase_terms(phrase)
    if not wanted:
        return []
    return [(i, i + len(wanted)) for i in range(len(tokens) - len(wanted) + 1)
            if all(actual == query or (actual.isascii() and query.isascii() and stem_word(actual) == stem_word(query) != "")
                   for actual, query in zip(tokens[i:i + len(wanted)], wanted))]


def inventory(engine: str) -> tuple[set[str], dict[str, list[str]]]:
    """Look up callable names and local examples without loading or running JavaScript."""
    root = HERE.parent
    engine_dir = root / f"{engine}-engine"
    available = set()
    examples: dict[str, list[str]] = {}
    if engine in ("character", "roblox"):
        return available, examples
    if engine == "echo":
        lib_file = engine_dir / "core" / "library.js"
        if lib_file.is_file():
            lib_src = lib_file.read_text(encoding="utf-8")
            m = re.search(r"ECHO_LIBRARY_COMPONENTS\s*=\s*Object\.freeze\(\[(.*?)\]\)", lib_src, re.S)
            if m:
                available.update(re.findall(r"'([^']+)'", m.group(1)))
        for mod in (
            "props.js",
            "evidence.js",
            "sunk_widgets.js",
            "typography.js",
            "motion.js",
            "composition.js",
            "physical.js",
            "screenshot.js",
            "props_sheet1.js",
            "staging_sheet2.js",
            "comparison_sheet3.js",
            "source_evidence_sheet4.js",
            "motion_sheet5_6_7.js",
            "captions_proofs_sheet8_9.js",
            "kinetic_typography.js",
        ):
            p = engine_dir / "core" / mod
            if p.is_file():
                available.update(re.findall(r"\bexport\s+(?:async\s+)?function\s+(\w+)", p.read_text(encoding="utf-8")))
        for path in sorted(engine_dir.glob("*/story.js")):
            src = path.read_text(encoding="utf-8")
            for name in re.findall(r"\bfunction\s+(createLocal\w+)", src):
                examples.setdefault(name, []).append(path.relative_to(root).as_posix())
        return available, examples

    for path in [*(engine_dir / "core").glob("*.js"), *(root / "shared").glob("*.js")]:
        source = path.read_text(encoding="utf-8")
        available.update(re.findall(r"\bexport\s+(?:async\s+)?function\s+(\w+)", source))
        available.update(re.findall(r"""\bregisterEntity\(\s*['"]([\w-]+)['"]""", source))
    for path in sorted(engine_dir.glob("*/story.js")):
        for name in re.findall(r"""\bregisterEntity\(\s*['"]([\w-]+)['"]""", path.read_text(encoding="utf-8")):
            examples.setdefault(name, []).append(path.relative_to(root).as_posix())
    return available, examples


def extract_metrics(text: str) -> list[dict[str, Any]]:
    units = r"zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion"
    spoken = rf"(?:{units})(?:(?:[ -]+)(?:and[ -]+)?(?:{units}))*"
    number = rf"(?:\d+(?:,\d{{3}})*(?:\.\d+)?(?:\s+(?:thousand|million|billion))?|{spoken})"
    patterns = [
        ("currency", rf"[$£€₹]\s?{number}(?:[kmb]\b)?|\b{number}[ -]+(?:dollars?|bucks?|euros?|rupees?|pounds sterling)\b"),
        ("frequency_hz", rf"\b{number}\s*(?:hz|hertz)\b"),
        ("percentage", rf"\b{number}\s*(?:%|percent\b|per cent\b)"),
        ("dimensions", rf"\b{number}[ -]*(?:by|x|×)[ -]*{number}\b|\b{number}[ -]+(?:feet|foot|ft|inches?|met(?:er|re)s?|kilomet(?:er|re)s?|miles?|pounds?|lbs?|kilograms?|kg)\b"),
        ("duration", rf"\b{number}[ -]+(?:seconds?|minutes?|hours?|days?|weeks?|months?|years?|decades?)\b"),
        ("multiplier", rf"\b{number}\s*(?:times\b|×|x\b)"),
        ("date", r"\b\d{4}-\d{2}-\d{2}\b"),
        ("year", r"\b(?:18|19|20)\d{2}\b"),
        ("count", rf"\b{number}[ -]+(?:smartphones?|phones?|tickets?|spins?|meals?|calls?|devices?|votes?|entries|people|cars?|pixels?|boards?|orders?|visitors?|users?|flights?|palettes?|combinations?)\b"),
    ]
    candidates = [(m.start(), m.end(), kind) for kind, pattern in patterns
                  for m in re.finditer(pattern, text, flags=re.IGNORECASE)]
    selected = []
    for start, end, kind in sorted(candidates, key=lambda item: (item[0], item[0] - item[1])):
        if selected and start < selected[-1]["span"][1]:
            continue
        selected.append({"kind": kind, "value": text[start:end].lower(), "span": [start, end]})
    return selected


def get_recent_cooldown_ids(
    history: dict[str, Any],
    window: int = 2,
    engine: str | None = None,
) -> dict[str, list[str]]:
    if window <= 0:
        return {}
    videos = [entry for entry in (history.get("videos") or []) if isinstance(entry, dict)]
    if engine is not None:
        videos = [entry for entry in videos if entry.get("engine") == engine]
    recent = videos[-window:]
    used_in: dict[str, list[str]] = {}
    for entry in recent:
        vid = str(entry.get("video_id", "recent"))
        for w in dict.fromkeys(entry.get("archetypes") or []):
            if isinstance(w, str) and w:
                used_in.setdefault(w.casefold(), []).append(vid)
    return used_in


def match_beat(text: str, registry: dict[str, Any], cooldown_map: dict[str, list[str]],
               engine: str, dictionary=None, catalog=None) -> dict[str, Any]:
    matches = list(TERM.finditer(text))
    tokens = terms(text)
    metrics = extract_metrics(text)
    metric_kinds = {metric["kind"] for metric in metrics}
    available, examples = catalog if catalog is not None else inventory(engine)
    library, references, choreography = [], [], []
    covered = set()
    visual_tokens = []
    occupied = set()
    detected = []
    for category, phrases in (dictionary or {}).get("categories", {}).items():
        if category == "staging intent" and engine != "echo":
            continue
        for phrase in phrases:
            detected.extend((start, end, category, phrase) for start, end in phrase_hits(tokens, phrase))
    for start, end, category, phrase in sorted(detected, key=lambda item: (item[0], item[0] - item[1])):
        indices = set(range(start, end))
        if indices & occupied:
            continue
        occupied.update(indices)
        begin, finish = matches[start].start(), matches[end - 1].end()
        config = dictionary or {}
        canonical = config.get("asset_aliases", {}).get(phrase, phrase)
        asset = config.get("assets", {}).get(phrase) or config.get("capabilities", {}).get(canonical, {})
        component = asset.get("component")
        is_native = component in available and engine not in asset.get("exclude", [])
        visual_tokens.append({
            "token": text[begin:finish], "concept": phrase, "category": category, "span": [begin, finish],
            "status": "LIBRARY" if is_native else "ONLINE / NEW",
            **({"component": component, "options": asset.get("options", {})} if is_native else {}),
        })

    action_cues = []
    action_candidates = []
    for action, phrases in (dictionary or {}).get("actions", {}).items():
        for phrase in phrases:
            action_candidates.extend((start, end, action) for start, end in phrase_hits(tokens, phrase))
    action_indices = set()
    for start, end, action in sorted(action_candidates, key=lambda item: (item[0], item[0] - item[1])):
        span_indices = set(range(start, end))
        if span_indices & (action_indices | occupied):
            continue
        action_indices.update(span_indices)
        begin, finish = matches[start].start(), matches[end - 1].end()
        action_cues.append({"token": text[begin:finish], "action": action, "span": [begin, finish]})

    for arch in registry.get("archetypes", []):
        if any(phrase_hits(tokens, neg) for neg in arch.get("negative_phrases", [])):
            continue
        triggers = []
        for phrase in arch.get("stems", []):
            for start, end in phrase_hits(tokens, phrase):
                triggers.append((30 if end - start > 1 else 10, f"stem:{phrase}", start, end))
        for pair in arch.get("pairs", []):
            groups = [phrase_hits(tokens, phrase) for phrase in pair]
            if not all(groups):
                continue
            for start, _ in groups[0]:
                nearby = [next(((a, b) for a, b in group if abs(a - start) <= 5), None)
                          for group in groups]
                if len(set(nearby)) == len(groups) and all(nearby):
                    triggers.append((40, f"pair:{'+'.join(pair)}", min(a for a, _ in nearby),
                                     max(b for _, b in nearby)))
                    break
        for cue in action_cues:
            if cue["action"] in arch.get("action_cues", []):
                triggers.append((24, f"action:{cue['action']}", None, None))
        for kind in arch.get("metric_kinds", []):
            if kind in metric_kinds and (not arch.get("metric_requires_context") or triggers):
                triggers.append((20, f"metric:{kind}", None, None))
        if not triggers:
            continue
        refs = arch.get("engines", {}).get(engine) or arch.get("engines", {}).get("shared") or []
        # Resolve only executable component names. Legacy prose recipes and old story assets
        # remain usable as references without implying they are imported into a new story.
        names = list(dict.fromkeys(re.findall(r"[A-Za-z][A-Za-z0-9]*", " ".join(refs))))
        widgets = [name for name in names if name in available]
        local = {name: examples[name] for name in names if name in examples and name not in available}
        strength, reason, start, end = max(triggers, key=lambda hit: hit[0])
        if local or not widgets:
            references.append({"id": arch["id"], "reason": reason,
                               "story_examples": local, "reference_hints": refs})
        if not widgets:
            continue
        for _, _, start, end in triggers:
            if start is not None:
                covered.update(range(start, end))
        archetype_history = cooldown_map.get(arch["id"].casefold(), []) if arch.get("cooldown_eligible") else []
        reusable = arch.get("batch") in (13, 14, 15, 17) and not arch.get("cooldown_eligible")
        widget_history = {} if reusable else {widget: cooldown_map[widget.casefold()] for widget in widgets
                          if widget.casefold() in cooldown_map}
        recent = list(dict.fromkeys(archetype_history + [
            video for release_ids in widget_history.values() for video in release_ids
        ]))
        fresh_widgets = [widget for widget in widgets if widget not in widget_history]
        candidates = choreography if arch.get("role") == "choreography" else library
        candidates.append({
            "id": arch["id"], "category": arch.get("category", "widget"),
            "status": "LIBRARY [COOLDOWN]" if recent else "LIBRARY",
            "cooldown_videos": recent, "reason": reason,
            **({"signals": list(dict.fromkeys(hit[1] for hit in triggers))} if arch.get("sheet") else {}),
            "recommended_widgets": fresh_widgets + [widget for widget in widgets if widget in widget_history],
            "widget_cooldowns": widget_history, "note": arch.get("note", ""),
            "span": [matches[start].start(), matches[end - 1].end()] if start is not None else None,
            "score": strength, "role": arch.get("role", "staging" if arch.get("category") in {"staging", "world"} else "support"),
        })
    for candidates in (library, choreography):
        candidates.sort(key=lambda item: (-item["score"], bool(item["cooldown_videos"]), item["id"]))

    novel = []
    seen = set()
    for visual in visual_tokens:
        if visual["status"] == "ONLINE / NEW":
            novel.append({"token": visual["token"], "stem": visual["concept"], "status": "ONLINE / NEW",
                          "span": visual["span"]})
    for index, match in enumerate(matches):
        token = tokens[index]
        stem = stem_word(token) or token
        if index in covered or index in occupied or index in action_indices or stem in seen or (
            token.isnumeric() or token in NUMBER_WORDS or token in STOPWORDS or len(token) <= 2
        ) or any(m["span"][0] <= match.start() and match.end() <= m["span"][1] for m in metrics):
            continue
        seen.add(stem)
        novel.append({"token": match.group(), "stem": stem, "status": "ONLINE / NEW",
                      "span": [match.start(), match.end()]})
    novel.sort(key=lambda item: item["span"][0])
    return {"text": text, "metrics": metrics, "library_matches": library, "online_tokens": novel,
            "visual_tokens": visual_tokens, "reference_matches": references, "action_cues": action_cues,
            "choreography": choreography,
            "asset_recommendations": recommend_assets(text, visual_tokens, dictionary or {}, available)}


def recommend_assets(text, objects, dictionary, available):
    """Annotate literal reuse with independently verified component capabilities."""
    proposals = []
    clauses = list(re.finditer(r"[^.!?;]+", text))
    capabilities = dictionary.get("capabilities", {})
    aliases = dictionary.get("asset_aliases", {})
    for obj in objects:
        concept = obj["concept"]
        canonical = aliases.get(concept, concept)
        spec = capabilities.get(canonical, {})
        component = obj.get("component")
        if component not in available:
            continue
        result = {"object": obj["token"], "span": obj["span"], "component": component,
                  "fit": "literal_object", "options": obj.get("options", {})}
        if spec.get("source"):
            result["source"] = spec["source"]
        if spec.get("caveat"):
            result["caveat"] = spec["caveat"]
        clause = next((c for c in clauses if c.start() <= obj["span"][0] < c.end()), None)
        if clause:
            nearby = [item for item in objects if clause.start() <= item["span"][0] < clause.end()]
            states = dictionary.get("state_words", {})
            for hit in TERM.finditer(clause.group()):
                state = states.get(hit.group().casefold())
                if not state:
                    continue
                at = clause.start() + hit.start()
                distances = [(abs(at - item["span"][0]), item) for item in nearby]
                distance = min(d for d, _ in distances)
                closest = [item for d, item in distances if d == distance]
                if closest != [obj] or distance > 52:
                    continue
                lo, hi = sorted((at, obj["span"][0]))
                if re.search(r",|\b(?:but|while|whereas|then)\b", text[lo:hi], re.I):
                    continue
                prefix = clause.group()[:hit.start()]
                negative = re.search(r"(?:\bnot\b|\bnever\b|n['’]t\b)[^,;.!?]{0,24}$", prefix, re.I)
                fit = "needs_review" if negative else (
                    "object_and_state" if state in spec.get("states", []) else "state_gap")
                result.update(fit=fit, state=state,
                              state_span=[at, clause.start()+hit.end()])
                if negative:
                    result["uncertainty"] = "Possible negation; confirm the narrated state."
                break
        proposals.append(result)
    priorities = {"object_and_state": 4, "literal_object": 3, "state_gap": 2, "needs_review": 1}
    return [{**item, "fit_rank": priorities[item["fit"]]} for item in proposals]


def add_character_assets(beats):
    root = HERE.parent
    remotion = root / "REMOTION"
    public = (remotion / "public").resolve()
    catalog = load_json(remotion / "src/character-engine/assets.json", {})
    paths = {**catalog.get("backgrounds", {}),
             **{key: value["path"] for key, value in catalog.get("poses", {}).items()}}
    phrases = load_json(root / "character-engine/design/asset-phrases.json", {})
    for beat in beats:
        tokens = terms(beat["text"])
        words = list(TERM.finditer(beat["text"]))
        matches = []
        for phrase, asset in phrases.items():
            path = paths.get(asset["id"])
            if path is None:
                continue
            resolved = (public / path).resolve()
            if resolved.is_relative_to(public) and resolved.is_file():
                for start, end in phrase_hits(tokens, phrase):
                    span = [words[start].start(), words[end - 1].end()]
                    matches.append({**asset, "phrase": phrase, "path": path, "span": span})
        beat["character_assets"] = matches
        beat["online_tokens"] = [
            token for token in beat["online_tokens"]
            if not any(asset["span"][0] <= token["span"][0] <= token["span"][1] <= asset["span"][1]
                       for asset in matches)
        ]


def attach_character_timing(report, lines, offset):
    for beat, line in zip(report["beats"], lines, strict=True):
        beat["timing"] = {key: round(line[key] + offset, 3) for key in ("start", "end")}


def analyze_script(script_path: Path | None, raw_text: str | None, engine: str, window: int) -> dict[str, Any]:
    registry = load_json(REGISTRY_PATH, {"archetypes": []})
    history = load_json(HISTORY_PATH, {"videos": []})
    cooldown_map = get_recent_cooldown_ids(history, window=window, engine=engine)
    dictionary = load_json(DICTIONARY_PATH, {})

    if script_path is not None:
        script = load_json(script_path, {}) if script_path.is_file() else None
        if not isinstance(script, dict):
            raise ValueError(f"Expected a readable script JSON object at {script_path}")
        title = script.get("title") or script_path.stem
        beats_in = [line if isinstance(line, str) else line.get("text", "") for line in script.get("lines", [])]
    else:
        title = "Inline Script"
        beats_in = [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", raw_text or "") if s.strip()]

    beats_in = [beat.strip() for beat in beats_in if isinstance(beat, str) and beat.strip()]
    if not beats_in and engine == "roblox":
        beats_in = [c["text"] for c in script.get("captions", [])] if script_path else []
    if not beats_in and engine != "roblox":
        raise ValueError("Supply at least one nonempty narration line")
    catalog = inventory(engine)
    beats = [match_beat(b, registry, cooldown_map, engine, dictionary, catalog) for b in beats_in]
    if engine == "character":
        add_character_assets(beats)

    all_lib_ids = []
    cooldown_hits = []
    all_online = []
    for i, b in enumerate(beats):
        for m in b["library_matches"]:
            if m["id"] not in all_lib_ids:
                all_lib_ids.append(m["id"])
            if m["status"] == "LIBRARY [COOLDOWN]" and m["id"] not in cooldown_hits:
                cooldown_hits.append(m["id"])
        for ot in b["online_tokens"]:
            all_online.append({"beat": i + 1, **ot})

    return {
        "title": title,
        "engine": engine,
        "cooldown_window": window,
        "cooldown_active_archetypes": cooldown_map,
        "summary": {
            "total_beats": len(beats),
            "library_archetypes_matched": all_lib_ids,
            "cooldown_warnings": cooldown_hits,
            "online_new_tokens": [x["token"] for x in all_online],
        },
        "beats": beats,
        "agent_hybrid_note": (
            "Deterministic tokenizer handles known library archetypes, quantitative metrics, (Subject+Action) pairs, "
            "and recency cooldowns. Antigravity acts as semantic co-tokenizer to verify ONLINE/NEW tokens and design bespoke visuals."
        ),
    }


def attach_timing(report, project):
    """Use verified line windows, with an exact word span when alignment permits."""
    if str(HERE.parent) not in sys.path:
        sys.path.insert(0, str(HERE.parent))
    from shared.render_inputs import verify_bundle

    bundle = verify_bundle(project)
    lines = load_json(project / "data/lines.json", {})["lines"]
    words = load_json(project / "data/words.json", [])
    if len(lines) != len(report["beats"]):
        raise ValueError("Timed suggestions require one beat per narration line")
    estimated = set(bundle.get("estimated_word_indices") or [])
    for index, (beat, line) in enumerate(zip(report["beats"], lines)):
        beat["timing"] = {"start": line["start"], "end": line["end"], "precision": "line"}
        line_words = [(n, row) for n, row in enumerate(words) if row["line"] == index]
        matches = list(TERM.finditer(beat["text"]))
        aligned = [terms(row["w"]) for _, row in line_words] == [terms(m.group()) for m in matches]
        for suggestion in beat["asset_recommendations"] + beat["choreography"]:
            span = suggestion.get("span")
            anchors = [pair for match, pair in zip(matches, line_words)
                       if span and span[0] <= match.start() < span[1]] if aligned else []
            if anchors and bundle.get("voice_sha256") and not any(n in estimated for n, _ in anchors):
                suggestion["timing"] = {"start": anchors[0][1]["s"], "end": anchors[-1][1]["e"],
                                        "precision": "word"}
            else:
                suggestion["timing"] = beat["timing"]


def add_phrase(phrase, canonical, evidence, counterexample, engine):
    """Promote an explicit alias after validating a script example and negative fixture."""
    dictionary = load_json(DICTIONARY_PATH, {})
    phrase = " ".join(phrase.casefold().split())
    if not terms(phrase) or any(phrase in items for items in dictionary["categories"].values()):
        raise ValueError("Supply a new nonempty phrase")
    available, _ = inventory(engine)
    spec = dictionary["capabilities"].get(canonical)
    if not spec or spec["component"] not in available or engine in spec.get("exclude", []):
        raise ValueError("Choose a canonical prop available in the selected engine")
    dictionary["categories"].setdefault("reviewed aliases", []).append(phrase)
    dictionary["asset_aliases"][phrase] = canonical
    for text, should_match in ((evidence, True), (counterexample, False)):
        beat = match_beat(text, {}, {}, engine, dictionary, (available, {}))
        spans = {tuple(item["span"]) for item in beat["visual_tokens"] if item["concept"] == phrase}
        found = any(tuple(item["span"]) in spans and item["component"] == spec["component"]
                    for item in beat["asset_recommendations"])
        if found != should_match:
            raise ValueError("The alias must match its script example and avoid its counterexample")
    dictionary.setdefault("reviewed_alias_evidence", {})[phrase] = {
        "engine": engine, "example": evidence, "counterexample": counterexample}
    if str(HERE.parent) not in sys.path:
        sys.path.insert(0, str(HERE.parent))
    import tempfile
    from shared.render_inputs import workspace_lock, write_json
    lock = Path(tempfile.gettempdir()) / f"visual-dictionary-{HERE.stat().st_ino}.sqlite"
    with workspace_lock(lock):
        current = load_json(DICTIONARY_PATH, {})
        if any(phrase in items for items in current["categories"].values()):
            raise ValueError("This phrase was already promoted")
        current["categories"].setdefault("reviewed aliases", []).append(phrase)
        current["asset_aliases"][phrase] = canonical
        current.setdefault("reviewed_alias_evidence", {})[phrase] = dictionary["reviewed_alias_evidence"][phrase]
        write_json(DICTIONARY_PATH, current)


def visual_gaps(report: dict[str, Any]) -> dict[str, Any]:
    """Inventory gaps for dictionary-backed concepts, with their first beat as evidence."""
    gaps = {}
    for number, beat in enumerate(report["beats"], 1):
        for token in beat["visual_tokens"]:
            if token["status"] == "ONLINE / NEW":
                gaps.setdefault(token["concept"], {"beat": number, "category": token["category"]})
        by_span = {tuple(token["span"]): token for token in beat["visual_tokens"]}
        for item in beat.get("asset_recommendations", []):
            if item["fit"] == "state_gap":
                token = by_span.get(tuple(item["span"]))
                if token:
                    gaps.setdefault(f"{token['concept']} · {item['state']}", {
                        "beat": number, "category": token["category"], "state": item["state"],
                        "component": item["component"],
                    })
    return gaps


def add_quality_context(report, script_path, format_override, db):
    # The tokenizer can run directly from its own directory.
    root = str(HERE.parent)
    if root not in sys.path:
        sys.path.insert(0, root)
    from gateway.quality.learning import authoring_context
    from gateway.quality.history import DB
    script = load_json(script_path, {}) if script_path else {}
    format_name = format_override or (script.get("quality") or {}).get("format")
    result = authoring_context(report["engine"], format_name, visual_gaps(report), db=db or DB,
                               exclude_project=script_path.resolve().parent.name if script_path else None)
    from gateway.quality.return_path import risks
    from gateway.quality.history import project_metadata
    meta = project_metadata(script_path.resolve().parent) if script_path and script_path.name == "script.json" else {}
    reviewed = risks(report["engine"], format_name, db=db or DB,
                     project=meta.get("project"), family=(script.get("quality") or {}).get("story_family_id"),
                     story=meta.get("story_sha256"))
    compact_findings = [
        {
            "code": item["code"],
            "owner": item["owner"],
            "stories": item["stories"],
            "status": item["status"],
            "guidance": item["guidance"],
        }
        for item in (result.get("findings") or [])[:3]
    ]
    compact_demand = [
        {
            "concept": item["concept"],
            "stories": item["stories"],
            "status": item["status"],
        }
        for item in (result.get("visual_demand") or [])[:3]
    ]
    compact = {
        "status": result.get("status"),
        **({"format": result["format"]} if "format" in result else {}),
        **({"observed_stories": result["observed_stories"]} if "observed_stories" in result else {}),
        "reviewed_risks": reviewed,
        "findings": compact_findings,
        "visual_demand": compact_demand,
    }
    if result.get("findings"):
        from gateway.quality.guidance import direction
        raw_dir = direction(result, report["engine"], format_name, db=db or DB)
        compact["priority_checks"] = {
            "mode": raw_dir.get("mode"),
            "model_id": raw_dir.get("model_id"),
            "checks": [
                {
                    "code": chk["code"],
                    "area": chk["area"],
                    "reviewed_training_stories": chk.get("reviewed_training_stories"),
                    "ranking_basis": chk.get("ranking_basis"),
                }
                for chk in (raw_dir.get("checks") or [])[:3]
            ],
        }
    return compact


def format_markdown(report: dict[str, Any]) -> str:
    lines = [
        f"# Visual Tokenizer Report — {report['title']} (`{report['engine']}`)",
        "",
        f"- **Total Beats:** {report['summary']['total_beats']}",
        f"- **LIBRARY Matches:** {', '.join(report['summary']['library_archetypes_matched']) or 'None'}",
        f"- **COOLDOWN Warnings (used in last {report['cooldown_window']} videos):** {', '.join(report['summary']['cooldown_warnings']) or 'None'}",
        f"- **ONLINE / NEW Tokens (custom craft / reference needed):** {', '.join(report['summary']['online_new_tokens']) or 'None'}",
        "",
        "---",
        "",
    ]
    quality = report.get("quality_history", {})
    for risk in quality.get("reviewed_risks", []):
        lines.append(f"- {risk['check']} {risk['project']} at {risk['at']:.2f}s. {risk['observation']}")
    if quality.get("findings") or quality.get("visual_demand"):
        lines += ["## Quality watchlist", ""]
        prioritized = quality.get("priority_checks", {}).get("checks", [])
        codes = {item["code"] for item in prioritized}
        remaining = [item for item in quality["findings"] if item["code"] not in codes]
        for item in prioritized + remaining:
            lines.append(f"- {item['guidance']} Observed in {item['stories']} prior stories.")
        for item in quality["visual_demand"]:
            lines.append(f"- **{item['concept']}** came up without an inventory match in "
                         f"{item['stories']} reviewed stories. {item['guidance']}")
        lines.append("")
    for idx, b in enumerate(report["beats"], 1):
        lines.append(f"### Beat {idx}: \"{b['text']}\"")
        if timing := b.get("timing"):
            lines.append(f"- **Narration window:** {timing['start']:.2f}–{timing['end']:.2f}s")
        for asset in b.get("character_assets", []):
            lines.append(f"- **Character asset:** `{asset['id']}` — {asset['note']}")
        if b["metrics"]:
            ms = ", ".join(f"{m['kind']}={m['value']}" for m in b["metrics"])
            lines.append(f"- **Metrics:** {ms}")
        if b["visual_tokens"]:
            concepts = ", ".join(f"{token['token']} ({token['category']}, {token['status']})"
                                 for token in b["visual_tokens"])
            lines.append(f"- **Story evidence:** {concepts}")
        for item in b.get("asset_recommendations", []):
            if not item.get("component"):
                continue
            action = f", {item['state']}" if item.get("state") else ""
            clock = item.get("timing")
            timing = f" [{clock['start']:.2f}–{clock['end']:.2f}s, {clock['precision']}]" if clock else ""
            lines.append(f"- **Asset fit:** {item['object']} → `{item['component']}` "
                         f"({item['fit']}{action}){timing}. {item.get('uncertainty', '')}".rstrip())
        if b["action_cues"]:
            actions = ", ".join(f"{cue['token']} → {cue['action']}" for cue in b["action_cues"])
            lines.append(f"- **Visual change cues:** {actions}")
        for item in b["choreography"]:
            clock = item.get("timing")
            timing = f" [{clock['start']:.2f}–{clock['end']:.2f}s, {clock['precision']}]" if clock else ""
            lines.append(f"- **Choreography:** {', '.join(item['recommended_widgets'])}{timing} "
                         f"({item['reason']}). {item['note']}")
        if b["library_matches"]:
            for m in b["library_matches"]:
                widgets = ", ".join(m["recommended_widgets"]) or "custom"
                cd = f" (used in {', '.join(m['cooldown_videos'])})" if m["cooldown_videos"] else ""
                lines.append(f"- `{m['status']}` **{m['id']}**{cd} [{m['reason']}] -> `{widgets}`")
                if m["widget_cooldowns"]:
                    lines.append(f"  - Recently used components: {', '.join(m['widget_cooldowns'])}.")
        elif report["engine"] != "character":
            lines.append("- *No generic LIBRARY widget matched — lean into bespoke visual storytelling.*")
        for ref in b["reference_matches"]:
            paths = ", ".join(f"{name} in {path}" for name, files in ref["story_examples"].items() for path in files)
            lines.append(f"- **Reference only:** {ref['id']} — {paths or ', '.join(ref['reference_hints']) or 'bespoke artwork'}")
        if b["online_tokens"]:
            toks = ", ".join(f"`{o['token']}`" for o in b["online_tokens"])
            followup = ("Check whether the beat needs a new plate or pose" if report["engine"] == "character"
                        else "Research reference / craft bespoke `registerEntity` visual")
            lines.append(f"- `ONLINE / NEW` **{toks}** -> {followup}")
        lines.append("")
    lines.append(f"> **Co-Tokenizer Note:** {report['agent_hybrid_note']}")
    return "\n".join(lines)


def promote_archetype(args: argparse.Namespace) -> None:
    registry = load_json(REGISTRY_PATH, {"archetypes": []})
    stems = [s.strip() for s in args.stems.split(",") if s.strip()]
    pairs = []
    if args.pairs:
        for p in args.pairs.split(","):
            parts = [x.strip() for x in p.split("+") if x.strip()]
            if len(parts) >= 2:
                pairs.append(parts)

    entry = {
        "id": args.promote,
        "category": args.category,
        "stems": stems,
        "pairs": pairs,
        "metric_kinds": [],
        "cooldown_eligible": bool(args.cooldown),
        "engines": {
            "minimalism": [w.strip() for w in args.min_widget.split(",") if w.strip()],
            "neubrutalism": [w.strip() for w in args.neu_widget.split(",") if w.strip()],
            "echo": [w.strip() for w in getattr(args, "echo_widget", "").split(",") if w.strip()],
        },
        "note": args.note or "",
    }
    archetypes = [a for a in registry.get("archetypes", []) if a.get("id") != args.promote]
    archetypes.append(entry)
    registry["archetypes"] = archetypes
    save_json(REGISTRY_PATH, registry)
    print(f"Promoted archetype '{args.promote}' into {REGISTRY_PATH}")


def record_project_usage(video_id: str, engine: str, archetypes: list[str], *, history_path: Path = HISTORY_PATH) -> dict[str, Any]:
    """Persist used archetypes/widgets for cooldown tracking using the workspace lock."""
    import tempfile
    root = str(HERE.parent)
    if root not in sys.path:
        sys.path.insert(0, root)
    from shared.render_inputs import workspace_lock, write_json

    cleaned = list(dict.fromkeys(w.strip() for w in archetypes if isinstance(w, str) and w.strip()))
    lock = Path(tempfile.gettempdir()) / f"usage-history-{HERE.stat().st_ino}.sqlite"
    with workspace_lock(lock):
        history = load_json(history_path, {"videos": []})
        videos = [v for v in history.get("videos", []) if v.get("video_id") != video_id]
        videos.append({"video_id": video_id, "engine": engine, "archetypes": cleaned})
        history["videos"] = videos[-24:]
        write_json(history_path, history)
    return {"video_id": video_id, "engine": engine, "archetypes": cleaned}


def extract_used_archetypes(report: dict[str, Any], story_source: str = "") -> list[str]:
    """Collect cooldown-relevant archetypes/widgets from the tokenizer report and authored story.js."""
    used: list[str] = []
    if story_source:
        registry = load_json(REGISTRY_PATH, {"archetypes": []})
        engine = report.get("engine", "minimalism")
        for arch in registry.get("archetypes", []):
            refs = arch.get("engines", {}).get(engine) or arch.get("engines", {}).get("shared") or []
            names = re.findall(r"[A-Za-z][A-Za-z0-9]*", " ".join(refs))
            for name in names:
                if re.search(rf"\b{re.escape(name)}\b", story_source):
                    used.append(name)
                    if arch.get("cooldown_eligible"):
                        used.append(arch["id"])
    if not used:
        used.extend(report.get("summary", {}).get("library_archetypes_matched") or [])
    return list(dict.fromkeys(used))


def record_usage(args: argparse.Namespace) -> None:
    archetypes = [w.strip() for w in args.widgets.split(",") if w.strip()]
    recorded = record_project_usage(args.record, args.engine, archetypes)
    print(f"Recorded {len(recorded['archetypes'])} archetypes for '{args.record}' in {HISTORY_PATH}")


def main() -> None:
    ap = argparse.ArgumentParser(description="Tokenize narration scripts into LIBRARY vs ONLINE/NEW visual beats.")
    ap.add_argument("script", nargs="?", help="Path to script.json")
    ap.add_argument("--text", help="Raw narration script text (alternative to script.json path)")
    ap.add_argument("--engine", default="minimalism", choices=["minimalism", "neubrutalism", "echo", "character", "roblox"])
    ap.add_argument("--window", type=int, default=2, help="Cooldown window in recent videos (default: 2)")
    ap.add_argument("--quality-format", help="Format for scoped quality history when using inline narration")
    ap.add_argument("--quality-db", type=Path, help="Read quality evidence from an alternate local history")
    ap.add_argument("--json", action="store_true", help="Print JSON output instead of Markdown")
    ap.add_argument("--timed", action="store_true", help="Attach verified narration windows from the script folder")
    ap.add_argument("--add-phrase", help="Promote a reviewed dictionary alias for a canonical library prop")
    ap.add_argument("--asset", help="Canonical prop name from visual_dictionary.json capabilities")
    ap.add_argument("--example", help="Positive narration example for the alias")
    ap.add_argument("--counterexample", help="Nearby wording the alias must not match")
    ap.add_argument("--promote", help="Promote/add a new archetype id to library_registry.json")
    ap.add_argument("--category", default="object")
    ap.add_argument("--stems", default="")
    ap.add_argument("--pairs", default="", help="Comma-separated '+' pairs, e.g. '2600+hertz,blow+whistle'")
    ap.add_argument("--min-widget", default="")
    ap.add_argument("--neu-widget", default="")
    ap.add_argument("--echo-widget", default="")
    ap.add_argument("--cooldown", action="store_true")
    ap.add_argument("--note", default="")
    ap.add_argument("--record", help="Record archetype IDs used by a finished video_id into usage_history.json")
    ap.add_argument("--widgets", default="", help="Comma-separated archetype IDs used in --record")
    args = ap.parse_args()
    if args.window < 0:
        ap.error("--window cannot be negative")

    if args.add_phrase:
        if not all((args.asset, args.example, args.counterexample)):
            ap.error("--add-phrase requires --asset, --example and --counterexample")
        try:
            add_phrase(args.add_phrase, args.asset, args.example, args.counterexample, args.engine)
        except (OSError, ValueError) as exc:
            ap.error(str(exc))
        return
    if args.promote:
        promote_archetype(args)
        return
    if args.record:
        record_usage(args)
        return
    if not args.script and not args.text:
        ap.error("Provide a path to script.json or --text")

    if args.script and args.text:
        ap.error("Use either a script path or --text")
    try:
        script = Path(args.script) if args.script else None
        report = analyze_script(script, args.text, args.engine, args.window)
        if args.timed:
            if script is None:
                raise ValueError("--timed requires script.json and its narration bundle")
            if args.engine == "roblox":
                captions = load_json(script, {}).get("captions", [])
                for beat, line in zip(report["beats"], captions):
                    if beat["text"] == line["text"].strip():
                        beat["timing"] = dict(start=line["start"]/30, end=line["end"]/30, precision="line")
            elif args.engine == "character":
                if str(HERE.parent) not in sys.path:
                    sys.path.insert(0, str(HERE.parent))
                from pipeline.character import checked_audio, load_project
                project = script.parent.resolve()
                _, _, _, mix, data, offset, shots = load_project(project)
                _, lines = checked_audio(project, mix, data, offset, shots[-1]["end"])
                attach_character_timing(report, lines, offset)
            else:
                attach_timing(report, script.parent)
    except (OSError, ValueError, TypeError, AttributeError) as exc:
        ap.error(str(exc))
    try:
        report["quality_history"] = add_quality_context(report, script, args.quality_format, args.quality_db)
    except (OSError, HistoryError, ValueError, TypeError) as exc:
        report["quality_history"] = {"status": "unavailable", "message": str(exc)}
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="backslashreplace")
    print(json.dumps(report, indent=2) if args.json else format_markdown(report))


if __name__ == "__main__":
    main()
