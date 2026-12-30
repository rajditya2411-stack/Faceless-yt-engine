"""Local cross-story evidence and a scoped improvement backlog."""
from collections import Counter, defaultdict

from .families import components
from .history import DB, entries
from .refinement import evaluate_trial
from .schema import VERSION

MIN_STORIES = 2
ENGINES = ("minimalism", "neubrutalism", "echo", "roblox")
FINDINGS = {
    "roblox_contact_gap": (
        "engine", "Check that each gripping hand meets the prop throughout the declared contact.",
        "Scrub the pickup, overlap and release. Check the active grip within 3 cm."),
    "roblox_prop_out_of_view": (
        "engine", "Keep the required prop visible during the action.",
        "Inspect the projected prop at each camera cut and the closest frame."),
    "echo_text_outside_active_picture": (
        "gateway", "Check whether a required label is clipped in the letterboxed active picture.",
        "Inspect a settled label and the same label during a mask reveal at phone size."),
    "repeated_panel_placement": (
        "library", "Vary the dominant evidence layout between adjacent beats.",
        "Exercise deliberately repeated and deliberately distinct compositions in each style."),
    "narrow_center_group": (
        "engine", "Plan enough width for the evidence group at phone scale.",
        "Compare a narrow isolated panel with a wider evidence group inside the safe area."),
    "panel_safe_zone_risk": (
        "gateway", "Check transformed panel edges and required text against the safe zone.",
        "Test the safe-area check with a camera transform and a panel that straddles its edge."),
    "default_metric_text": (
        "tokenizer", "Carry the named metric and literal value from the narration into the widget.",
        "Check that the storyboard preserves the metric label, units, and quantity before drawing."),
    "insufficient_camera_staging": (
        "gateway", "Stage the evidence with intentional framing on the timeline.",
        "Keep a zero-staged-shots rejection and a staged control in the regression suite."),
    "long_low_change_hold": (
        "engine", "Review long holds and time meaningful state changes to the narration.",
        "Compare an intentional reading hold with a shot that misses an expected evidence beat."),
    "cue_without_visible_change": (
        "engine", "Call out the visible source, change, and destination at the spoken cue.",
        "Check the cue region before and after its word anchor, using a missed cue as a control."),
    "busy_side_regions": (
        "library", "Keep secondary background detail subordinate to the central evidence.",
        "Compare side detail with the foreground at 360 pixels wide in light and dark themes."),
    "caption_mismatch": (
        "gateway", "Match the encoded caption timeline to the narration.",
        "Pair an altered caption sequence with an exact transcript control."),
    "audio_mastering": (
        "engine", "Check the encoded audio mix and mastering on the candidate.",
        "Measure encoded quiet, loud, and in-range mixes with the existing audio gate."),
}


def in_scope(report, engine, format_name):
    recorded_format = report.get("format")
    podcast = report.get("engine") == "clipping" and recorded_format == "podcast-reel-v1"
    return (report.get("version") == VERSION and (report.get("engine") in ENGINES or podcast)
            and ((report["engine"] == "roblox") == (recorded_format == "character-roblox-3d-v1"))
            and isinstance(recorded_format, str) and recorded_format not in ("", "unknown")
            and (engine is None or report["engine"] == engine)
            and (format_name is None or recorded_format == format_name))


def verified_release(row):
    report = row["payload"]
    receipt = report.get("release") or {}
    return (row["kind"] == "released" and row["media"] == report.get("sha256") == receipt.get("sha256")
            and all(receipt.get(key) for key in ("sha256", "review_sha256", "lessons_sha256")))


def independent(rows):
    seen = set()
    for key, row in components(rows):
        if key not in seen:
            seen.add(key)
            yield row


def evidence(row, details=None):
    report = row["payload"]
    return {"event": row["id"], "kind": row["kind"], "project": report["project"],
            "sha256": row["media"], **(details or {})}


def repeated_findings(rows):
    by_code = defaultdict(list)
    for row in rows:
        first = {}
        for finding in row["payload"]["findings"]:
            if finding["code"] in FINDINGS:
                first.setdefault(finding["code"], finding)
        for code, finding in first.items():
            by_code[code].append(evidence(row, {"shot": finding.get("shot"), "seconds": finding.get("at")}))
    result = []
    for code, examples in sorted(by_code.items(), key=lambda item: (-len(item[1]), item[0])):
        owner, guidance, verification = FINDINGS[code]
        result.append({"code": code, "owner": owner, "stories": len(examples),
                       "status": "recurring" if len(examples) >= MIN_STORIES else "observed",
                       "guidance": guidance, "verification": verification, "examples": examples[:5]})
    return result


def visual_demand(rows):
    by_concept = defaultdict(list)
    for row in rows:
        gaps = row["payload"].get("visual_gaps", {})
        for concept, gap in gaps.items():
            by_concept[concept].append(evidence(row, gap))
    result = []
    for concept, examples in sorted(by_concept.items(), key=lambda item: (-len(item[1]), item[0])):
        stories = len(examples)
        result.append({"concept": concept, "owners": ["library", "tokenizer"], "stories": stories,
                       "status": "recurring" if stories >= MIN_STORIES else "observed",
                       "guidance": "Check for a reusable literal asset and verify its exported name before adding a mapping.",
                       "examples": examples[:5]})
    return result


def trial_observations(rows, attempts, releases, engine, format_name):
    for row in rows:
        decision = row["payload"]
        plan = decision.get("plan")
        baseline = attempts.get(decision.get("baseline_attempt"))
        trial = attempts.get(decision.get("trial_attempt"))
        if not plan or not baseline or not in_scope(baseline["payload"], engine, format_name):
            continue
        before = baseline["payload"]
        if not before.get("sha256") or decision.get("baseline_sha256", before["sha256"]) != before["sha256"]:
            continue
        status = decision.get("status")
        if not trial or trial["payload"].get("baseline_attempt") != before["attempt"]:
            # A failing retry may have stopped before an attempt report could be saved.
            if status != "trial_failed":
                continue
        if status == "selected":
            after = trial["payload"]
            if (trial["media"] != after.get("sha256")
                    or evaluate_trial(before, after, plan)["status"] != "selected"):
                continue
            release = releases.get((trial["media"], after["attempt"]))
            baseline_release = releases.get((baseline["media"], before["attempt"]))
            if release:
                status = "reviewed_win"
            elif baseline_release:
                status = "baseline_released"
            else:
                status = "pending_review"
        elif status not in {"rejected", "trial_failed"}:
            continue
        yield plan, {**baseline, "id": row["id"], "outcome": status,
                     "trial_sha256": trial["media"] if trial else None,
                     "trial": trial, "decision": decision}


def refinement_outcomes(rows, attempts, releases, engine, format_name):
    groups = defaultdict(list)
    for plan, observation in trial_observations(rows, attempts, releases, engine, format_name):
        groups[plan["finding"], plan["action"]].append(observation)
    result = []
    for (finding, action), observations in sorted(groups.items()):
        examples = list(independent(observations))
        counts = Counter(row["outcome"] for row in examples)
        enough = counts["reviewed_win"] >= MIN_STORIES and not (counts["rejected"] or counts["trial_failed"])
        result.append({"finding": finding, "action": action, "outcomes": dict(counts),
                       "status": "ready_for_validation" if enough else "collecting_evidence",
                       "examples": [evidence(row, {"outcome": row["outcome"], "trial_sha256": row["trial_sha256"]})
                                    for row in examples[:5]]})
    return result


def learning_report(db=DB, *, engine=None, format_name=None, exclude_project=None):
    rows = entries(db, read_only=True)
    attempts = {row["payload"]["attempt"]: row for row in rows
                if row["kind"] in {"candidate", "failed"} and row["payload"].get("attempt")}
    released = [row for row in rows if verified_release(row)]
    releases = {(row["media"], row["payload"].get("attempt")): row for row in reversed(released)}
    decisions = [row for row in rows if row["kind"] == "refinement" and row["payload"].get("policy") == "refinement-v1"]
    scopes = defaultdict(list)
    for row in rows:
        report = row["payload"]
        if not in_scope(report, engine, format_name) or report.get("project") == exclude_project:
            continue
        if (row["kind"] in {"candidate", "failed"} and not report.get("baseline_attempt")
                and not (report.get("capture_error") or report.get("media_analysis_error"))):
            scopes[report["engine"], report["format"]].append(row)
        elif verified_release(row) and not report.get("baseline_attempt"):
            scopes[report["engine"], report["format"]].append(row)
    groups = []
    if exclude_project:
        attempts = {key: row for key, row in attempts.items() if row["payload"].get("project") != exclude_project}
    for (style, fmt), observations in sorted(scopes.items()):
        baselines = list(independent(observations))
        approved = list(independent(row for row in released if in_scope(row["payload"], style, fmt)
                                    and row["payload"].get("project") != exclude_project))
        groups.append({"engine": style, "format": fmt, "observed_stories": len(baselines),
                       "released_stories": len(approved), "findings": repeated_findings(baselines),
                       "visual_demand": visual_demand(approved),
                       "refinements": refinement_outcomes(
                           decisions, attempts, releases, style, fmt)})
    return {"version": "quality-learning-v1", "minimum_stories": MIN_STORIES, "scopes": groups}


def authoring_context(engine, format_name, gaps, *, db=DB, exclude_project=None):
    if not isinstance(format_name, str) or format_name in ("", "unknown"):
        return {"status": "format_required", "findings": [], "visual_demand": []}
    report = learning_report(db, engine=engine, format_name=format_name, exclude_project=exclude_project)
    scope = next(iter(report["scopes"]), {})
    return {"status": "scoped", "format": format_name, "observed_stories": scope.get("observed_stories", 0),
            "findings": [item for item in scope.get("findings", []) if item["status"] == "recurring"],
            "visual_demand": [item for item in scope.get("visual_demand", [])
                              if item["status"] == "recurring" and item["concept"] in gaps]}
