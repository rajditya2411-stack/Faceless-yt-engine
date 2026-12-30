"""Turn inspected evidence into checks, maintenance leads and floor proposals."""

from collections import defaultdict

from shared.render_inputs import read, write_json

from .feedback import candidate, checks, template
from .history import DB, compare, entries
from .learning import FINDINGS, verified_release
from .model import MIN_CODE_STORIES, TOP, active, datasets, group_reviews, rank, support

VERIFICATION = {
    "dictionary": "Check the exact script phrase, a near-miss counterexample and the existing engine prop.",
    "tokenizer": "Replay the recorded beat and compare its token spans and library matches with the reviewer observation.",
    "library": "Prove any change in the target engine's browser fixture before registering a prop.",
    "engine": "Reproduce the behavior in the named engine and use a healthy control before changing shared code.",
    "gateway": "Confirm the finding against the encoded candidate and add a healthy control to the technical check.",
    "floor": "Compare reviewed releases and check that the proposed requirement works across stories in this scope.",
}


def priorities(rows, scope, events):
    model = active(events)
    enabled = bool(model and scope in model["approved_scopes"])
    counts = model["support"] if enabled else support(datasets(events)[0])
    scoped = [{**row, "scope": scope} for row in rows]
    ordered = rank(scoped, counts, model["weights"] if enabled else None)
    for row in ordered:
        count = counts.get(f"{scope}:{row['code']}", 0)
        row["reviewed_training_stories"] = count
        row["ranking_basis"] = "model" if enabled and count >= MIN_CODE_STORIES else "rules"
    used = any(row["ranking_basis"] == "model" for row in ordered)
    return ordered, {"mode": "model" if used else "rules", "model_id": model["model_id"] if used else None}


def candidate_guidance(report, db=DB):
    observed = checks(report)
    unique = {}
    for row in observed:
        if row["level"] != "defect":
            unique.setdefault(row["code"], row)
    scope = f"{report['engine']}/{report.get('format')}"
    ordered, mode = priorities(unique.values(), scope, entries(db, read_only=True))
    return {**mode, "sha256": report["sha256"],
            "defects": [row for row in observed if row["level"] == "defect"],
            "priority_checks": ordered[:TOP], "observed_checks": len(observed)}


def write_candidate_guidance(folder, report=None, db=DB):
    verified, _ = candidate(folder)
    if report is not None and report != verified:
        raise ValueError("Report differs from packet")
    report = verified
    sha = report["sha256"]
    for name in ("sie-feedback.json", "sie-guidance.json", "review.json", "quality-trace.json"):
        path = folder / name
        if path.exists() and read(path).get("sha256") != sha:
            raise ValueError(f"{name} belongs to a different candidate")
    critique = folder / "critique.md"
    if not critique.exists():
        critique.write_text(f"# Candidate critique\n\nSHA-256 {sha}\n\n"
                            f"Media {report.get('path') or 'Resolve from refining-pass.json'}\n\n"
                            "Playback pending. Record opening, payoff, shot times, impact, "
                            "cause, fix, comparison and proof before review.\n", encoding="utf8")
    elif sha not in critique.read_text(encoding="utf-8-sig"):
        raise ValueError("Check existing critique against candidate SHA-256")
    feedback = template(folder, report, require_approval=True)
    destination = folder / "sie-guidance.json"
    write_json(destination, candidate_guidance(report, db))
    return {"feedback": str(feedback), "guidance": str(destination)}


def direction(context, engine, format_name, db=DB):
    rows = [{**row, "area": row["owner"], "level": "review",
             "at": (row.get("examples") or [{}])[0].get("seconds")}
            for row in context.get("findings", [])]
    ordered, mode = priorities(rows, f"{engine}/{format_name}", entries(db, read_only=True))
    return {**mode, "checks": ordered[:TOP]}


def backlog(db=DB, *, engine=None, format_name=None):
    events = entries(db, read_only=True)
    released = {row["media"] for row in events if verified_release(row)}
    issues = defaultdict(dict)
    for story, row in group_reviews(events):
        p = row["payload"]
        if (engine and p["engine"] != engine) or (format_name and p["format"] != format_name):
            continue
        for check in p["additional_checks"] + p["findings"]:
            area = check["area"]
            issue = check.get("issue", check.get("code"))
            # Keep different literal phrases apart. Recurrence of a broad issue alone cannot justify a mapping.
            phrase = (check.get("practice") or check.get("subject") or check.get("phrase") or "").casefold().strip()
            issues[p["engine"], p["format"], area, issue, phrase].setdefault(story, {
                "event": row["id"], "candidate": p["candidate"], "sha256": row["media"],
                "at": check["at"], "observation": check["observation"], "beat": check.get("beat"),
                "tokenizer_evidence": check.get("tokenizer_evidence"),
                "verdict": check["verdict"], "released": row["media"] in released,
            })
    result = []
    for (style, fmt, area, issue, phrase), examples in sorted(issues.items()):
        evidence = list(examples.values())
        confirmed = sum(e["verdict"] == "confirmed" for e in evidence)
        dismissed = len(evidence) - confirmed
        release_count = sum(e["verdict"] == "confirmed" and e["released"] for e in evidence)
        if area == "floor":
            status = "propose_floor_review" if release_count >= 2 and not dismissed else "gather_floor_evidence"
        else:
            status = "verify_change" if confirmed >= 2 and not dismissed else "investigate"
        verification = FINDINGS.get(issue, ("", "", VERIFICATION.get(area, VERIFICATION["gateway"])))[2]
        detail = {"floor": "practice", "library": "subject", "engine": "subject"}.get(area, "phrase")
        result.append({"engine": style, "format": fmt, "area": area, "issue": issue, detail: phrase or None,
                       "status": status, "confirmed_stories": confirmed, "dismissed_stories": dismissed,
                       "confirmed_releases": release_count, "verification": verification, "evidence": evidence[:5]})
    return {"reviewed_candidates": len({row["media"] for _, row in group_reviews(events)}), "issues": result}


def compare_reviewed(current, previous, current_review, previous_review):
    report = compare(current, previous, same_story=True)
    report["current_sha256"] = current["sha256"]
    report["review_decisions"] = {"current": current_review["decision"], "previous": previous_review["decision"]}
    if current.get("format") != previous.get("format"):
        report["status"] = "different_format"
    elif report["status"] == "measured_proxy_improvement" and current_review["decision"] != "pass":
        report["status"] = "measured_gain_with_review_defect"
    return report
