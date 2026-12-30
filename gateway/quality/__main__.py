"""Local render quality, evidence, and rollout commands."""
import argparse
import asyncio
import importlib.util
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

from shared.media_paths import ALLOWED_MEDIA_ROOTS, MediaResolutionError, resolve_candidate_media
from shared.render_inputs import read as read_packet, write_json as write_packet

from .analysis import VERSION, build_report
from .history import DB, ROOT, baselines, compare, digest, entries, project_metadata, save
from .learning import ENGINES, learning_report
from .policy import control_policy
from . import feedback, guidance, model


def engine_root(engine):
    return ROOT / "character-engine/roblox" if engine == "roblox" else ROOT / f"{engine}-engine"


def renderer(engine):
    file = ROOT / f"{engine}-engine/scripts/render.py"
    spec = importlib.util.spec_from_file_location("quality_local_renderer", file)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def timestamp(path):
    return datetime.fromtimestamp(path.stat().st_mtime, timezone.utc).isoformat()


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


async def replay(project):
    from playwright.async_api import async_playwright

    engine = project.parent.name.removesuffix("-engine")
    module = renderer(engine)
    handler, port = module.start_server(project.parent)
    try:
        async with async_playwright() as playwright:
            browser = await playwright.chromium.launch(**module.browser_options(playwright))
            try:
                page = await browser.new_page()
                await page.goto(f"http://127.0.0.1:{port}/{project.name}/index.html?capture=1")
                await page.wait_for_function("window.OP && (OP.ready || OP.bootError)", timeout=15000)
                error = await page.evaluate("OP.bootError || null")
                if error:
                    raise ValueError(error)
                if engine == "echo":
                    return await page.evaluate("OP.gatewayTrace ? OP.gatewayTrace() : {}")
                return await page.evaluate("""async () => {
                    const {captureQuality}=await import('/shared/quality-probe.js');
                    return captureQuality(OP,document.getElementById('cv'));
                }""")
            finally:
                await browser.close()
    finally:
        handler.shutdown()
        handler.server_close()


def analyze(args):
    video = args.video.resolve()
    identity = digest(video)
    trace = {}
    technical = {}
    meta = {"project": video.stem, "engine": args.engine, "format": args.format}
    provenance = "encoded-only"
    if args.replay:
        project = args.replay.resolve()
        if project.parent not in {engine_root(e) for e in ENGINES}:
            raise ValueError("Replay must be a project in one of the supported engines")
        old_final = project/"renders/final.mp4"
        matched = old_final.is_file() and digest(old_final) == identity
        if not matched:
            for pkt in project.glob("renders/gateway/render-*"):
                try:
                    if read(pkt / "refining-pass.json").get("sha256") != identity:
                        continue
                    if resolve_candidate_media(pkt, expected_sha256=identity).sha256 == identity:
                        matched = True
                        break
                except (MediaResolutionError, OSError, ValueError):
                    continue
        if not matched:
            raise ValueError("Replay requires the video to match the project's existing final.mp4 or a verified Gateway packet byte for byte")
        if project.parent == engine_root("roblox"):
            from pipeline.roblox import browser_scene, config, inputs
            from .roblox import capture
            spec = config(project)
            with browser_scene(project) as page:
                trace = capture(page, spec, inputs(project, spec))
        else:
            trace = asyncio.run(replay(project))
        local_meta = project_metadata(project)
        technical = {key: local_meta[key] for key in ("hook_lead", "loop_silence")}
        meta.update(local_meta)
        provenance = "encoded MP4 plus current source replay; geometry describes replay"
    technical["engine"] = meta["engine"]
    report = {**build_report(trace, video, technical), **meta, "sha256": identity,
              "path": str(video), "provenance": provenance}
    report["comparison"] = baselines(report, db=args.db)
    analysis_key = feedback.identity([VERSION, identity, meta["engine"], meta["format"],
                                      meta.get("revision_id"), trace])
    save("analysis", report, media=identity, db=args.db, event_id=f"analysis:{analysis_key}")
    return report


def bootstrap(args):
    known = {(event["kind"], event["media"]) for event in entries(args.db)
             if event["payload"].get("version") == VERSION}
    imported, errors = [], []
    legacy_projects = {}
    receipt_projects = []
    for engine in ENGINES:
        engine_dir = engine_root(engine)
        if not engine_dir.is_dir():
            continue
        for project in engine_dir.iterdir():
            if not project.is_dir():
                continue
            final = project / "renders/final.mp4"
            if final.is_file() and (project/"script.json").is_file():
                legacy_projects[digest(final)] = (engine, project.name)
            receipt_projects.extend((engine, project, receipt) for receipt in project.glob("renders/gateway/*/released.json"))
    for engine, project, receipt_path in receipt_projects:
        try:
            receipt = read(receipt_path)
            identity = receipt["sha256"]
            if ("released", identity) in known:
                continue
            manifest = read(receipt_path.with_name("refining-pass.json"))
            candidate = resolve_candidate_media(receipt_path.parent, expected_sha256=identity).path
            if manifest["sha256"] != identity:
                raise ValueError("Receipt, candidate and manifest hashes disagree")
            trace = {"shots": manifest["shots"]}
            quality_trace = receipt_path.with_name("quality-trace.json")
            if quality_trace.is_file():
                recorded = read(quality_trace)
                if recorded["sha256"] == identity:
                    trace = recorded["trace"]
            technical = {"engine": engine, "loop_silence": manifest["technical"].get("loop_silence")}
            if "caption_issues" in trace:
                technical["caption_issues"] = trace["caption_issues"]
            report_path = receipt_path.with_name("quality-report.json")
            prior = read(report_path) if report_path.is_file() else {}
            same_attempt = (prior.get("version") == VERSION and prior.get("status") == "candidate"
                            and prior.get("sha256") == identity and prior.get("engine") == engine
                            and prior.get("project") == project.name)
            report = (prior if same_attempt else {
                **build_report(trace, candidate, technical), "project": project.name,
                "engine": engine, "format": "unknown",
            })
            report = {**report, "status": "released", "sha256": identity,
                      "release": receipt, "provenance": "imported gateway receipt"}
            event_id = (f"release:{identity}:{receipt['output']}" if same_attempt
                        else f"seed:{VERSION}:released:{identity}")
            save("released", report, at=timestamp(receipt_path), db=args.db, media=identity,
                 event_id=event_id)
            known.add(("released", identity))
            imported.append(project.name)
        except (OSError, ValueError, KeyError) as exc:
            errors.append(f"{receipt_path}: {exc}")
        except Exception as exc:
            errors.append(f"{receipt_path}: {type(exc).__name__}: {exc}")
    if not args.receipts_only:
        media_files = []
        for root_name in ALLOWED_MEDIA_ROOTS:
            media_dir = ROOT / root_name
            if media_dir.is_dir():
                media_files.extend(sorted(media_dir.glob("*.mp4")))
        for video in media_files:
            try:
                identity = digest(video)
                if {("legacy", identity), ("released", identity)} & known:
                    continue
                engine, project = legacy_projects.get(identity, ("unknown", video.stem))
                report = {**build_report(video=video, technical={"engine": engine}), "project": project, "engine": engine,
                          "format": "unknown", "sha256": identity, "path": str(video),
                          "provenance": "legacy export; modification time is not release approval"}
                save("legacy", report, at=timestamp(video), db=args.db, media=identity,
                     event_id=f"seed:{VERSION}:legacy:{identity}")
                known.add(("legacy", identity))
                imported.append(video.name)
            except Exception as exc:
                errors.append(f"{video}: {type(exc).__name__}: {exc}")
    return {"imported": imported, "errors": errors}


def sie_action(args):
    operation = args.sie_command
    if operation == "brief":
        from .return_path import planning
        project = args.project.resolve()
        if project.parent not in {engine_root(e) for e in ENGINES} or not (project / "script.json").is_file():
            raise ValueError("Choose an engine project with a script.json")
        return planning(project, project_metadata(project), db=args.db)
    if operation == "prepare":
        return guidance.write_candidate_guidance(args.folder.resolve(), db=args.db)
    if operation == "record":
        recorded = feedback.record(args.folder.resolve(), args.db)
        if args.train:
            recorded["training"] = model.control("train", db=args.db)
        return recorded
    if operation == "approve":
        review_digest = digest(args.folder / "review.json")
        recorded = feedback.record(args.folder.resolve(), args.db,
                                   approval=(args.video_sha256, args.feedback_sha256))
        if read_packet(args.folder / "quality-report.json").get("engine") == "clipping":
            write_packet(args.folder / "sie-approval.json", {
                "sha256": args.video_sha256, "feedback_sha256": args.feedback_sha256,
                "review_sha256": review_digest})
        if recorded["status"] in {"recorded", "already_recorded"} and recorded["resolved_checks"]:
            recorded["training"] = model.control("train", db=args.db)
        return recorded
    if operation == "guidance":
        report, _ = feedback.candidate(args.folder.resolve())
        return guidance.candidate_guidance(report, args.db)
    if operation == "backlog":
        return guidance.backlog(args.db, engine=args.engine, format_name=args.format)
    if operation == "compare":
        current, _ = feedback.candidate(args.current.resolve())
        previous, _ = feedback.candidate(args.previous.resolve())
        report = guidance.compare_reviewed(
            current, previous, feedback.review_state(args.current, current["sha256"]),
            feedback.review_state(args.previous, previous["sha256"]))
        if args.record:
            result = {**report, "engine": current["engine"], "format": current["format"],
                      "story_sha256": current["story_sha256"],
                      "current_review_sha256": digest(args.current / "review.json"),
                      "previous_review_sha256": digest(args.previous / "review.json")}
            event_id = f"sie-comparison:{feedback.identity(result)}"
            save("sie_comparison", result, event_id=event_id, media=current["sha256"], db=args.db)
            report["event"] = event_id
        return report
    return model.control(operation, getattr(args, "model_id", None), args.db)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--db", type=Path, default=DB)
    sub = cli.add_subparsers(dest="command", required=True)
    scan = sub.add_parser("analyze", help="Analyze an existing MP4")
    scan.add_argument("video", type=Path)
    scan.add_argument("--replay", type=Path, help="Gather geometry from a matching legacy engine project")
    scan.add_argument("--engine", choices=(*ENGINES, "unknown"), default="unknown")
    scan.add_argument("--format", default="unknown")
    scan.add_argument("--out", type=Path, help="Also save the analysis as a JSON report")
    seed = sub.add_parser("bootstrap", help="Import verified gateway receipts and legacy MP4s")
    seed.add_argument("--receipts-only", action="store_true")
    history = sub.add_parser("history")
    history.add_argument("--limit", type=int, default=10)
    learn = sub.add_parser("learn", help="Show recurring findings and evidence for project improvements")
    learn.add_argument("--engine", choices=ENGINES)
    learn.add_argument("--format")
    policy = sub.add_parser("policy", help="Validate, activate, inspect or roll back a scoped rollout")
    policy.add_argument("operation", choices=("validate", "activate", "status", "rollback"))
    policy.add_argument("--engine", choices=[e for e in ENGINES if e != "roblox"], required=True)
    policy.add_argument("--format", required=True)
    policy.add_argument("--holdout", help="Independent project with a selected production trial")
    policy.add_argument("--control", help="Independent project with a healthy production no-op")
    diff = sub.add_parser("compare", help="Compare two candidate quality-report.json files")
    diff.add_argument("current", type=Path)
    diff.add_argument("previous", type=Path)
    diff.add_argument("--same-story", action="store_true")
    sie = sub.add_parser("sie", help="Capture reviewed checks and validate local SIE guidance")
    sie_commands = sie.add_subparsers(dest="sie_command", required=True)
    sie_commands.add_parser("brief").add_argument("project", type=Path)
    for action in ("prepare", "record", "guidance"):
        capture = sie_commands.add_parser(action)
        capture.add_argument("folder", type=Path)
        if action == "record":
            capture.add_argument("--train", action="store_true", help="Stage a batch evaluation after recording")
    approval = sie_commands.add_parser("approve", help="Submit staged feedback after explicit user approval")
    approval.add_argument("folder", type=Path)
    approval.add_argument("--video-sha256", required=True)
    approval.add_argument("--feedback-sha256", required=True)
    upkeep = sie_commands.add_parser("backlog")
    upkeep.add_argument("--engine", choices=ENGINES)
    upkeep.add_argument("--format")
    delta = sie_commands.add_parser("compare")
    delta.add_argument("current", type=Path)
    delta.add_argument("previous", type=Path)
    delta.add_argument("--record", action="store_true", help="Keep the exact reviewed comparison in SIE history")
    for action in ("status", "train", "rollback"):
        sie_commands.add_parser(action)
    sie_commands.add_parser("activate").add_argument("model_id")
    args = cli.parse_args()
    try:
        if args.command in {"analyze", "bootstrap"}:
            renderer("minimalism").ensure_ffmpeg_path()
        if args.command == "analyze":
            if args.out and (args.out.exists() or args.out.suffix.lower() != ".json"):
                raise ValueError("Analysis output must be a new .json file")
            result = analyze(args)
            if args.out:
                args.out.write_text(json.dumps(result, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
        elif args.command == "bootstrap":
            result = bootstrap(args)
        elif args.command == "history":
            result = entries(args.db, limit=max(0,args.limit))
        elif args.command == "learn":
            result = learning_report(args.db, engine=args.engine, format_name=args.format)
        elif args.command == "policy":
            if args.operation == "validate" and (not args.holdout or not args.control):
                raise ValueError("Validation requires --holdout and --control projects")
            result = control_policy(args.operation, args.engine, args.format, db=args.db,
                                    holdout=args.holdout, control=args.control)
        elif args.command == "sie":
            result = sie_action(args)
        else:
            result = compare(read(args.current), read(args.previous), same_story=args.same_story)
    except Exception as exc:
        cli.exit(1, f"QUALITY ERROR: {type(exc).__name__}: {exc}\n")
    print(json.dumps(result, indent=2, ensure_ascii=True))
    if args.command == "bootstrap" and result["errors"]:
        sys.exit(1)
    if args.command == "policy" and result.get("status") == "blocked":
        sys.exit(1)


if __name__ == "__main__":
    main()
