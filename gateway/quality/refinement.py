"""Bounded same-story trials for story-owned rendering controls."""
from collections import Counter

from shared.render_inputs import write_json
from .history import compare

ACTION = "stagger-panel"
TRIAL_FILE = "quality-trial.json"


def choose_trial(report):
    if not report or report.get("status") != "candidate" or not all(
        report.get(key) for key in ("sha256", "story_sha256", "narration_sha256")
    ) or any(report.get(key) for key in ("capture_error", "media_analysis_error")):
        return None
    if any(f["level"] == "defect" for f in report["findings"]):
        return None
    supported = report.get("supported_tuning", {})
    if not isinstance(supported, dict):
        return None
    for finding in report["findings"]:
        shot = finding["shot"]
        actions = supported.get(shot)
        if finding["code"] == "repeated_panel_placement" and isinstance(actions, list) and ACTION in actions:
            return {"shot": shot, "action": ACTION, "finding": finding["code"]}
    return None


def evaluate_trial(baseline, trial, plan):
    def fingerprints(report):
        return Counter((f["code"], f["shot"], f["evidence"].get("cue")) for f in report["findings"])

    def timeline(report):
        return [(s["id"], s["at"], s["end"]) for s in report["shots"]]

    comparison = compare(trial, baseline, same_story=True)
    new_findings = fingerprints(trial) - fingerprints(baseline)
    target_remains = any(f["code"] == plan["finding"] and f["shot"] == plan["shot"] for f in trial["findings"])
    lost_comparable_measure = any(
        baseline["scores"][key]["value"] is not None for key in comparison["unmeasured"])
    accepted = (
        trial["status"] == "candidate" and trial.get("applied_tuning") == plan
        and trial.get("build_sha256") == baseline.get("build_sha256")
        and trial.get("render_profile") == baseline.get("render_profile")
        and trial.get("render_inputs") == baseline.get("render_inputs")
        and timeline(trial) == timeline(baseline)
        and not any(trial.get(key) for key in ("capture_error", "media_analysis_error"))
        and comparison["status"] == "measured_proxy_improvement"
        and "widgets" in comparison["improved"]
        and all(delta is None or delta >= 0 for delta in comparison["delta_points"].values())
        and not lost_comparable_measure and not target_remains and not new_findings
    )
    return {"status": "selected" if accepted else "rejected", "comparison": comparison,
            "target_remains": target_remains, "lost_comparable_measure": lost_comparable_measure,
            "new_findings": [{"code": code, "shot": shot, "cue": cue, "count": count}
                             for (code, shot, cue), count in new_findings.items()]}
