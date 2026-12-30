"""Validate and deploy one allowlisted story adjustment using the local evidence ledger."""
import hashlib
import json
import uuid
from contextlib import closing
from pathlib import Path

from shared.render_inputs import VOICE_SCRIPT, WORDS_SCRIPT

from .history import DB, ROOT, connect, digest, entries, now
from .learning import ENGINES, MIN_STORIES, in_scope, independent, trial_observations, verified_release
from .refinement import ACTION, choose_trial

FINDING = "repeated_panel_placement"
POLICY_VERSION = "rollout-v1"


def build_fingerprint(engine):
    engine_root = ROOT / f"{engine}-engine"
    paths = [*engine_root.joinpath("core").rglob("*.js"), *ROOT.joinpath("shared").rglob("*.js")]
    paths += [engine_root / "scripts/render.py", ROOT / "gateway/lessons.md",
              *ROOT.joinpath("shared").glob("*.py"), ROOT / "gateway/refining-tests/check.py",
              VOICE_SCRIPT, WORDS_SCRIPT,
              ROOT / "gateway/review/check.py", ROOT / "gateway/review/edit_diagnostics.py"]
    paths += [ROOT / "gateway/quality" / name for name in
              ("analysis.py", "schema.py", "history.py", "refinement.py", "integration.py", "learning.py", "policy.py")]
    if engine == "echo":
        assets_dir = engine_root / "assets"
        if assets_dir.is_dir():
            paths += [p for p in assets_dir.rglob("*") if p.is_file()]
        paths += [ROOT / "gateway/quality" / name for name in ("guidance.py", "feedback.py", "model.py", "__main__.py")]
    identity = hashlib.sha256()
    for path in sorted(set(paths)):
        identity.update(path.relative_to(ROOT).as_posix().encode())
        identity.update(bytes.fromhex(digest(path)))
    return identity.hexdigest()


def controls_scope(report, engine, format_name, build):
    return (in_scope(report, engine, format_name) and report.get("build_sha256") == build
            and report.get("render_profile") == "production")


def reviewed(rows):
    return {(row["media"], row["payload"].get("attempt")): row
            for row in reversed(rows) if verified_release(row)}


def packet(row):
    """Check the recorded candidate and refining receipt against exact bytes on disk."""
    report = row["payload"]
    if row["kind"] != "candidate" or not report.get("path") or not row["media"]:
        return None
    video = Path(report["path"])
    try:
        manifest = json.loads(video.with_name("refining-pass.json").read_text(encoding="utf-8"))
        if row["media"] != report["sha256"] or manifest["sha256"] != row["media"] or digest(video) != row["media"]:
            return None
    except (OSError, ValueError, KeyError):
        return None
    return {"event": row["id"], "attempt": report["attempt"], "project": report["project"],
            "story_sha256": report["story_sha256"], "sha256": row["media"]}


def qualification(rows, engine, format_name, holdout, control, build):
    result = {"version": POLICY_VERSION, "engine": engine, "format": format_name, "action": ACTION,
              "build_sha256": build, "holdout_project": holdout, "control_project": control,
              "status": "blocked", "reasons": [], "training": [], "holdout": None, "control": None}
    reasons = result["reasons"]
    attempts = {row["payload"]["attempt"]: row for row in rows
                if row["kind"] in {"candidate", "failed"} and row["payload"].get("attempt")}
    decisions = [row for row in rows if row["kind"] == "refinement" and row["payload"].get("policy") == "refinement-v1"]
    wins = []
    for plan, case in trial_observations(decisions, attempts, reviewed(rows), engine, format_name):
        if plan["action"] != ACTION or plan["finding"] != FINDING:
            continue
        before = case["payload"]
        if not controls_scope(before, engine, format_name, build):
            continue
        if case["outcome"] in {"rejected", "trial_failed"}:
            reasons.append(f"Regression evidence for this build in {before['project']} ({case['id']}).")
            continue
        retry = case["trial"]
        if (retry and choose_trial(before) == plan and controls_scope(retry["payload"], engine, format_name, build)
                and case["outcome"] in {"reviewed_win", "pending_review"}):
            original, changed = packet(attempts[before["attempt"]]), packet(retry)
            if original and changed:
                wins.append({**case, "pair": {"decision": case["id"], "baseline": original, "trial": changed}})

    held = next((row for row in wins if row["payload"]["project"] == holdout), None)
    if held:
        result["holdout"] = held["pair"]
    else:
        reasons.append("Supply an independent holdout with a selected production trial and intact packets.")

    healthy = None
    for row in decisions:
        decision = row["payload"]
        if decision["status"] != "no_eligible_adjustment":
            continue
        baseline = attempts.get(decision.get("baseline_attempt"))
        before = baseline["payload"] if baseline else {}
        if before.get("project") != control or not controls_scope(before, engine, format_name, build):
            continue
        support = before.get("supported_tuning", {})
        if (not isinstance(support, dict)
                or not any(isinstance(actions, list) and ACTION in actions for actions in support.values())
                or any(f["code"] == FINDING or f["level"] == "defect" for f in before["findings"])
                or any(before.get(key) for key in ("capture_error", "media_analysis_error"))
                or before["scores"]["widgets"]["observations"] < 1):
            continue
        proof = packet(baseline)
        if proof:
            healthy = {**proof, "decision": row["id"]}
            break
    result["control"] = healthy
    if not healthy:
        reasons.append("Supply a healthy production control with a declared adjustment and a recorded no-op.")
    elif held and (healthy["project"] == holdout or
                   healthy["story_sha256"] == held["payload"]["story_sha256"]):
        reasons.append("The control and holdout must be independent stories.")

    excluded = {case["story_sha256"] for case in
                (healthy, held["pair"]["baseline"] if held else None) if case}
    training = [row for row in wins if row["outcome"] == "reviewed_win"
                and row["payload"]["project"] not in {holdout, control}
                and row["payload"]["story_sha256"] not in excluded]
    result["training"] = [case["pair"] for case in list(independent(training))[:MIN_STORIES]]
    if len(result["training"]) < MIN_STORIES:
        reasons.append(f"Need {MIN_STORIES} independent current-build production wins with reviewed release receipts.")
    if not reasons:
        result["status"] = "validated"
    return result


def scoped(row, engine, format_name):
    payload = row["payload"]
    return (payload.get("version") == POLICY_VERSION and payload.get("engine") == engine
            and payload.get("format") == format_name)


def policy_state(rows, engine, format_name, build):
    event = next((row for row in rows if row["kind"] == "policy_transition" and scoped(row, engine, format_name)), None)
    if not event:
        return {"status": "inactive"}
    config = event["payload"]
    state = {**config, "event": event["id"], "status": "canary"}
    if config["operation"] == "rollback":
        return {**state, "status": "rolled_back"}
    if config["build_sha256"] != build:
        return {**state, "status": "stale_build"}
    decisions = [row["payload"] for row in rows if row["kind"] == "refinement"
                 and row["payload"].get("deployment") == event["id"]]
    failed = next((row for row in decisions if row["status"] in {"rejected", "trial_failed"}), None)
    if failed:
        return {**state, "status": "paused", "failed_attempt": failed.get("trial_attempt")}
    claim = next((row for row in rows if row["id"] == f"{event['id']}:canary"), None)
    if not claim:
        return state
    canary = next((row for row in decisions if row["baseline_attempt"] == claim["payload"]["attempt"]), None)
    state["canary_attempt"] = claim["payload"]["attempt"]
    if canary and canary["status"] == "selected":
        receipt = reviewed(rows).get((canary.get("trial_sha256"), canary.get("trial_attempt")))
        if receipt:
            return {**state, "status": "active", "canary_release": receipt["id"]}
    return {**state, "status": "canary_pending"}


def claim_deployment(baseline, *, db=DB):
    """Select a scoped deployment, reserving its only canary slot if needed."""
    if not baseline:
        return None
    engine, format_name, build = (baseline.get(key) for key in ("engine", "format", "build_sha256"))
    if not build or not controls_scope(baseline, engine, format_name, build):
        return None
    with closing(connect(db)) as connection, connection:
        connection.execute("BEGIN IMMEDIATE")
        state = policy_state(entries(db, read_only=True), engine, format_name, build)
        if state["status"] not in {"canary", "active"}:
            return None
        if (baseline["project"] in state["excluded_projects"]
                or baseline["story_sha256"] in state["excluded_stories"]):
            return None
        if state["status"] == "canary":
            reservation = connection.execute(
                "INSERT OR IGNORE INTO events(id,at,kind,media,payload) VALUES(?,?,?,?,?)",
                (f"{state['event']}:canary", now(), "policy_canary", None,
                 json.dumps({"attempt": baseline["attempt"], "project": baseline["project"]})))
            if not reservation.rowcount:
                return None
        return state["event"]


def deployment_current(baseline, deployment, *, db=DB):
    state = control_policy("status", baseline["engine"], baseline["format"], db=db)
    return state.get("event") == deployment and (
        state["status"] == "active" or
        (state["status"] == "canary_pending" and state.get("canary_attempt") == baseline["attempt"])
    )


def control_policy(command, engine, format_name, *, db=DB, holdout=None, control=None):
    if engine == "roblox" or engine not in ENGINES or not format_name or format_name == "unknown":
        raise ValueError("Choose a supported engine and explicit format")
    build = build_fingerprint(engine)
    if command == "status":
        return policy_state(entries(db, read_only=True), engine, format_name, build)
    with closing(connect(db)) as connection, connection:
        connection.execute("BEGIN IMMEDIATE")
        rows = entries(db, read_only=True)
        state = policy_state(rows, engine, format_name, build)
        if command == "validate":
            payload = qualification(rows, engine, format_name, holdout, control, build)
            kind = "policy_validation"
        else:
            kind = "policy_transition"
            payload = {"version": POLICY_VERSION, "engine": engine, "format": format_name,
                       "operation": command, "build_sha256": build}
            if command == "activate":
                if state["status"] in {"canary", "canary_pending", "active"}:
                    raise ValueError("A deployment already owns this scope")
                validation = next((row for row in rows if row["kind"] == "policy_validation"
                                   and scoped(row, engine, format_name)), None)
                if not validation or validation["payload"]["status"] != "validated":
                    raise ValueError("This scope needs a successful validation first")
                saved = validation["payload"]
                fresh = qualification(rows, engine, format_name, saved["holdout_project"], saved["control_project"], build)
                if fresh != saved:
                    raise ValueError("The build or evidence changed. Run validation again.")
                if any(row["kind"] == "policy_transition" and row["payload"].get("validation") == validation["id"]
                       for row in rows):
                    raise ValueError("This validation has already been deployed. Run validation again.")
                proof = [case["baseline"] for case in saved["training"] + [saved["holdout"]]] + [saved["control"]]
                payload.update(validation=validation["id"], excluded_projects=[p["project"] for p in proof],
                               excluded_stories=[p["story_sha256"] for p in proof])
            elif command == "rollback":
                if state["status"] in {"inactive", "rolled_back"}:
                    return state
                payload["previous"] = state["event"]
            else:
                raise ValueError("Unknown policy command")
        event_id = uuid.uuid4().hex
        connection.execute("INSERT INTO events(id,at,kind,payload) VALUES(?,?,?,?)",
                           (event_id, now(), kind, json.dumps(payload, ensure_ascii=False, allow_nan=False)))
    return {"event": event_id, **payload}
