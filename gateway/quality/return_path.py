"""Advisory return from inspected findings to the next production brief."""
import math
import re

from shared.render_inputs import write_json
from .analysis import FPS, build_report, decoded_metrics
from .families import clean
from .history import DB, entries
from .learning import FINDINGS, in_scope
from .model import group_reviews


def risks(engine, fmt, *, db=DB, project=None, family=None, story=None):
    if not fmt or not engine:
        return []
    groups = group_reviews(entries(db, read_only=True))
    skip = {g for g, r in groups if
            (project and clean(r["payload"]["project"]) == clean(project))
            or (family and g == "family:" + clean(family))
            or (story and r["payload"]["story_sha256"] == story)}
    selected, seen = {}, set()
    for g, row in groups:
        p = row["payload"]
        if g in skip or not in_scope(p, engine, fmt):
            continue
        for item in p["findings"]:
            code, at = item["code"], item.get("at")
            if (g, code) in seen:
                continue
            if item["verdict"] != "confirmed":
                continue
            if (item.get("level") == "defect" or code not in FINDINGS or not item.get("observation")
                    or type(at) not in (int, float) or not math.isfinite(at) or at < 0):
                continue
            selected.setdefault(code, dict(code=code, check=FINDINGS[code][1], at=at,
                                           observation=item["observation"], project=p["project"],
                                           sha256=row["media"], event=row["id"]))
            if len(selected) == 3:
                return list(selected.values())
        seen.update((g, item["code"]) for item in p["findings"])
    return list(selected.values())


def planning(project, meta, *, db=DB):
    rows = risks(meta["engine"], meta.get("format"), db=db, project=meta["project"],
                 family=meta.get("story_family_id"), story=meta.get("story_sha256"))
    brief = project / "production/brief.md"
    start, end = "<!-- sie:start -->", "<!-- sie:end -->"
    text = brief.read_text(encoding="utf-8") if brief.exists() else ""
    block = ""
    if rows:
        lines = [start, "## Reviewed checks for preview", ""]
        for r in rows:
            lines.append(f"- {r['check']} See {r['project']} at {r['at']:.2f}s "
                         f"({r['sha256']}). {r['observation']}")
        block = "\n".join(lines + [end])
    if start in text and end in text:
        updated = re.sub(start + ".*?" + end, lambda _: block, text, count=1, flags=re.S)
    else:
        updated = text + ("\n\n" + block + "\n" if block else "")
    if updated != text:
        brief.parent.mkdir(exist_ok=True)
        brief.write_text(updated, encoding="utf-8")
    return rows


async def echo_preview_trace(page, duration):
    """Sample active-picture motion without a second encode or audio claims."""
    import base64
    import numpy as np
    trace = await page.evaluate("() => OP.gatewayTrace?.() || {}")
    if not trace.get("shots"):
        return trace
    raw = await page.evaluate("""count=>{
      const source=document.getElementById('cv'), small=document.createElement('canvas');
      small.width=90; small.height=160;
      const ctx=small.getContext('2d',{willReadFrequently:true});
      let bytes='';
      for(let i=0;i<count;i++){
        OP.draw((i+.5)/4);
        ctx.drawImage(source,0,0,90,160);
        const rgba=ctx.getImageData(0,0,90,160).data;
        bytes+=String.fromCharCode(...rgba);
      }
      return btoa(bytes);
    }""", round(duration * FPS))
    frames = np.frombuffer(base64.b64decode(raw), dtype=np.uint8).reshape(-1,160,90,4)
    findings = []
    motion, _, _ = decoded_metrics(frames[:,:,:,:3].astype(np.int16), trace["shots"],
                                   trace.get("quality_cues", []), findings,
                                   {"duration": duration, "audio": {}}, echo=True,
                                   active_rect=trace.get("active_rect"))
    trace["preview_motion"] = {"findings": findings, "coverage": motion["coverage"]}
    return trace


def preview(project, meta, trace, *, db=DB, video=None):
    rows = planning(project, meta, db=db)
    report = build_report(trace, video, {"engine": meta["engine"]})
    sampled = trace.get("preview_motion", {})
    report["findings"].extend(sampled.get("findings", []))
    measured = {entry.split(":", 1)[1] for entry in report["scores"]["graphics"]["coverage"]
                if entry.startswith(tuple("0123456789")) and ":" in entry}
    if meta["engine"] == "echo" and report["scores"]["graphics"]["observations"]:
        measured.add("echo_text_outside_active_picture")
    if meta["engine"] == "echo" and report["scores"]["widgets"]["observations"]:
        measured.add("repeated_panel_placement")
    if sampled.get("coverage"):
        measured.add("cue_without_visible_change")
    if (video or sampled) and any(s["end"] - s["at"] >= 5 for s in report["shots"]):
        measured.add("long_low_change_hold")
    for row in rows:
        matches = [f for f in report["findings"] if f["code"] == row["code"]]
        result = "manual_check_required"
        if matches:
            result = "review"
        elif row["code"] in measured:
            result = "clear_at_samples"
        elif row["code"] == "long_low_change_hold" and report["shots"] and all(
                s["end"] - s["at"] < 5 for s in report["shots"]):
            result = "no_eligible_shot"
        row.update(result=result, examples=matches)
    output = {"advisory": True, "engine": meta["engine"], "revision_id": meta.get("revision_id"),
              "checks": rows, "findings": report["findings"]}
    dest = project / "production/sie-preview.json"
    dest.parent.mkdir(exist_ok=True)
    write_json(dest, output)
    return output

