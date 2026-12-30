"""Frame observations for the local 30 fps WebGL route."""
import math

from .analysis import finding, score


def capture(page, spec, inputs):
    cuts = spec["cuts"] + [spec["frames"]]
    shots = [{"id": f"S{i:02}", "at": a/30, "end": b/30}
             for i, (a, b) in enumerate(zip(cuts, cuts[1:]), 1)]
    frames, models = [], set()
    if page and page.evaluate("typeof window.qualityFrame === 'function'"):
        for shot, a, b in zip(shots, cuts, cuts[1:]):
            if spec.get("renderer") == "threejs":
                for start in range(a,b,16):
                    samples = page.evaluate("""([start,end])=>Array.from({length:end-start},
                        (_,i)=>window.qualityFrame(start+i))""",[start,min(start+16,b)])
                    for f,sample in enumerate(samples,start):
                        models.update(sample.pop("models", []))
                        frames.append(dict(sample,frame=f,at=f/30,shot=shot["id"]))
            else:
                for f in range(a,b):
                    sample = page.evaluate("f=>window.qualityFrame(f)",f)
                    models.update(sample.pop("models", []))
                    frames.append(dict(sample,frame=f,at=f/30,shot=shot["id"]))
    captions = spec.get("captions", [])
    words = [w for w in spec.get("words", []) if isinstance(w, dict) and not w.get("estimated")
             and w.get("w") and type(w.get("line")) is int and w["line"] >= 0
             and all(type(w.get(k)) in (int, float) for k in ("s", "e"))
             and 0 <= w["s"] < w["e"] <= spec["frames"]/30]
    return {"version": "roblox-trace-v1", "shots": shots, "samples": frames,
            "viewport": [720, 1280], "words": words,
            "precision": "word" if words else "line" if captions else None,
            "lines": [dict(at=c["start"]/30, end=c["end"]/30, text=c["text"]) for c in captions],
            "models": {path: sha for path, sha in inputs.items()
                       if any(path.endswith("/" + model) for model in models)},
            "inputs": dict(inputs)}


def measure(trace, findings):
    coverage, reported = [], set()
    passed = 0
    for frame in trace.get("samples", []):
        data = frame.get("evidence") or {}
        visible = data.get("visible", data.get("centerInView"))
        checks = []
        if isinstance(visible, bool):
            checks.append(("roblox_prop_out_of_view", visible))
        gaps = [v for v in (data.get("contacts") or {}).values()
                if type(v) in (int, float) and math.isfinite(v) and v >= 0]
        if gaps:
            checks.append(("roblox_contact_gap", max(gaps) <= .03))
        for code, ok in checks:
            coverage.append(f"{frame['frame']}:{code}")
            passed += ok
            key = frame["shot"], code
            if not ok and key not in reported:
                findings.append(finding(code, "graphics", data, shot=frame["shot"], at=frame["at"]))
                reported.add(key)
    return score(passed, len(coverage), "declared grip distance and prop visibility v1", coverage)

