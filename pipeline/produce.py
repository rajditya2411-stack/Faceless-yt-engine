"""Run native graphics, painted Character or Roblox WebGL through Normal."""

import argparse
import hashlib
import json
import os
import re
import sqlite3
import subprocess
import sys
import tempfile
from pathlib import Path

from pipeline.retention import ENGINES, FIXTURES, ROOT, record_build, source_inventory
from shared.media_paths import (
    MediaResolutionError,
    default_staging_path,
    is_within_root,
    resolve_candidate_media,
    validate_delivery_target,
)
from shared.render_inputs import DATA_FILES, PROVENANCE, audio_source, digest, read, verify_audio_source, verify_bundle, workspace_lock, write_json


def run_script(script, *args):
    result = subprocess.run([sys.executable, str(script), *map(str, args)], cwd=ROOT,
                            capture_output=True, encoding="utf-8", errors="replace",
                            env={**os.environ, "PYTHONIOENCODING": "utf-8"})
    if result.stderr:
        print(result.stderr, file=sys.stderr, end="")
    if result.returncode:
        raise ValueError(result.stdout.strip() or f"{script.name} exited with {result.returncode}")
    return result.stdout


def inputs(project):
    renderer = project.parent / "scripts/render.py"
    paths = [renderer, project / "script.json", ROOT / "gateway/refining-tests/check.py",
             ROOT / "gateway/review/check.py", ROOT / "gateway/review/edit_diagnostics.py"]
    paths += [project / name for name in source_inventory(project)]
    paths += [project / "data" / name for name in (*DATA_FILES, PROVENANCE)
              if (project / "data" / name).is_file()]
    for directory in (ROOT / "shared", project.parent / "core", project.parent / "assets",
                      project / "assets"):
        paths.extend(path for path in directory.rglob("*")
                     if path.is_file() and path.suffix.lower() not in {".pyc", ".md", ".txt"})
    fingerprint = {path.relative_to(ROOT).as_posix(): digest(path) for path in sorted(set(paths))}
    if project.parent.name == "echo-engine":
        manifest = project / "data" / PROVENANCE
        source = audio_source(project, read(project / "script.json"), read(manifest) if manifest.is_file() else {})
        if source is not None:
            fingerprint["echo:imported-narration"] = digest(source)
    return fingerprint


def candidate_manifest(folder_or_candidate, target):
    folder = folder_or_candidate if folder_or_candidate.is_dir() else folder_or_candidate.parent
    manifest = read(folder / "refining-pass.json")
    resolved = resolve_candidate_media(folder, expected_sha256=manifest["sha256"])
    if Path(manifest["target"]).resolve() != target:
        raise ValueError("Candidate Gateway destination changed")
    trial = folder / "quality-trial.json"
    if trial.is_file() and read(trial).get("status") != "selected":
        raise ValueError("Gateway refinement trial is ineligible")
    return manifest, resolved.path


def review_packet(folder_or_candidate, manifest, project, build_inputs, *, narration=None):
    folder = folder_or_candidate if folder_or_candidate.is_dir() else folder_or_candidate.parent
    resolved = resolve_candidate_media(folder, expected_sha256=manifest["sha256"])
    candidate = resolved.path
    review = read(folder / "review.json")
    if review["sha256"] != manifest["sha256"]:
        raise ValueError("The review points to different candidate bytes")
    from pipeline.shot_match import on_video
    on_video(project, candidate)
    if (folder / "quality-report.json").is_file() and not (folder / "sie-guidance.json").is_file():
        try:
            from gateway.quality.guidance import write_candidate_guidance
            write_candidate_guidance(folder)
        except (OSError, ValueError, KeyError, sqlite3.Error) as exc:
            print(f"SIE guidance unavailable: {exc}", file=sys.stderr)
    technical = manifest["technical"]
    cand_rel = candidate.relative_to(ROOT).as_posix() if is_within_root(candidate, ROOT) else str(candidate)
    packet = {
        "candidate": cand_rel,
        "packet_folder": folder.relative_to(ROOT).as_posix() if is_within_root(folder, ROOT) else str(folder),
        "sha256": manifest["sha256"],
        "profile": manifest.get("profile", "default"),
        "gateway_checks": manifest["checks"],
        "review_decision": review["decision"],
        "playback_with_sound": review["full_playback_with_audio"],
        "shot_sheets": [p.name for p in sorted(folder.glob("shot-*.jpg"))],
        "duration": technical["duration"],
        **({"active_rect": technical[trace_key]["active_rect"],
            "caption_ownership": technical[trace_key].get("caption_ownership")}
           if (trace_key := ("dexon_trace" if "dexon_trace" in technical else ("echo_trace" if "echo_trace" in technical else None))) else {}),
        "script_sha256": build_inputs[(project / "script.json").relative_to(ROOT).as_posix()],
        "narration_sha256": build_inputs[(narration or project / "data/narration.wav").relative_to(ROOT).as_posix()],
        "boundary_sha256": digest(ROOT / "boundary.md"),
        "boundary": {
            "policy": "boundary.md",
            "mode": "advisory",
            "needs_review": [key for key, status in manifest["checks"].items() if status != "pass"],
            "benchmarks": ["BENCHMARK/BENCHMARK_ANALYSIS.md", "BENCHMARK/BENCHMARK_TRACKER.md"],
            "progress": "Record the reference, technique, two proof timestamps, and remaining gap in critique.md.",
        },
        "evidence": [p.name for p in (folder / "quality-report.json", folder / "review.json",
                                    folder / "critique.md", folder / "released.json",
                                    folder / "production-inputs.json",
                                    folder / "sie-guidance.json", folder / "sie-feedback.json") if p.is_file()],
        "production_notes": [name for name in ("brief.md", "tokenizer.json", "shot-plan.md", "learning.md")
                             if (project / "production" / name).is_file()],
    }
    if manifest.get("profile") == "echo-v1":
        packet["boundary"]["engine_policy"] = "echo-engine/boundary.md"
        packet["boundary"]["engine_policy_sha256"] = digest(ROOT / "echo-engine/boundary.md")
        cross_story = None
        if (folder / "quality-report.json").is_file():
            try:
                cross_story = read(folder / "quality-report.json").get("echo_cross_story")
            except (OSError, ValueError):
                cross_story = None
        if cross_story is None and "echo_trace" in technical:
            from gateway.quality.cross_story import compare_echo_story_recipes, discover_recent_echo_traces
            cur_trace = {
                **technical["echo_trace"],
                "project": project.name,
                "story_sha256": packet.get("script_sha256"),
            }
            priors = discover_recent_echo_traces(project.parent, exclude_project=project.name, repo_root=ROOT)
            cross_story = compare_echo_story_recipes(cur_trace, priors)
        if cross_story is not None:
            packet["echo_cross_story"] = {
                "source_project": project.name,
                "candidate_sha256": manifest["sha256"],
                "status": cross_story.get("status"),
                "leads": cross_story.get("leads", []),
                "note": cross_story.get("note"),
            }
    write_json(folder / "normal-review.json", packet)
    print(f"Review packet: {folder / 'normal-review.json'}")


def produce(args, project, target):
    renderer = project.parent / "scripts/render.py"
    production = project / "production"
    production.mkdir(exist_ok=True)
    state_path = production / "normal-run.json"
    state = read(state_path) if state_path.is_file() else {}
    script_path = project / "script.json"
    script = read(script_path)
    manifest_path = project / "data" / PROVENANCE
    provenance = read(manifest_path) if manifest_path.is_file() else {}
    source = audio_source(project, script, provenance) if args.engine == "echo" else None
    try:
        bundle = verify_bundle(project)
        if args.engine == "echo":
            verify_audio_source(project, script, bundle)
    except (OSError, ValueError, KeyError) as exc:
        print(f"Narration needs preparation: {exc}")
        bundle = {}
    if not bundle.get("voice_sha256") and not (args.reuse_legacy_audio and bundle):
        if args.engine == "echo" and provenance.get("mode") == "imported" and source is None:
            raise ValueError("Restore the imported narration source before realigning")
        audio_args = ["--import-audio", source] if source is not None else []
        print(run_script(renderer, project, "--audio", *audio_args), end="")
        bundle = verify_bundle(project)
        if args.engine == "echo":
            verify_audio_source(project, script, bundle)
    else:
        print("Reusing verified narration and word timings.")

    tokenizer = ROOT / "tokenizer/tokenize.py"
    report = run_script(tokenizer, project / "script.json", "--engine", args.engine, "--timed", "--json")
    tok_data = json.loads(report)
    write_json(production / "tokenizer.json", tok_data)
    fingerprint = inputs(project)
    preview_key = [fingerprint, args.times]
    echo_trace = project / "stills/sie-trace.json"
    if (args.engine == "echo" and not echo_trace.exists()) or state.get("preview") != preview_key or not (project / "stills/contact.png").is_file():
        options = ["--times", args.times] if args.times else []
        print(run_script(renderer, project, "--check", "--stills", *options), end="")
        if inputs(project) != fingerprint:
            raise ValueError("Project inputs changed during preview. Resume with the current sources.")
        state["preview"] = preview_key
        write_json(state_path, state)
    else:
        print("Reusing the completed browser check and contact sheet.")
        if args.engine == "echo":
            from gateway.quality.history import project_metadata
            from gateway.quality.return_path import preview
            try:
                preview(project, project_metadata(project), read(echo_trace))
            except (ValueError, OSError, sqlite3.Error) as exc:
                print(f"SIE preview unavailable: {exc}", file=sys.stderr)
    if args.stage == "preview":
        return

    build_key = [fingerprint, target.relative_to(ROOT).as_posix(), args.draft]
    packet_folder = None
    candidate = None
    if not args.rebuild and state.get("build") == build_key:
        try:
            saved = state.get("packet_folder") or state["candidate"]
            prior = (project / saved).resolve()
            prior_folder = prior if prior.is_dir() else prior.parent
            if not prior_folder.is_relative_to(project / "renders/gateway"):
                raise ValueError("Unexpected saved packet path")
            manifest, candidate = candidate_manifest(prior_folder, target)
            packet_folder = prior_folder
        except (OSError, ValueError, KeyError):
            pass
        else:
            print("Reusing verified encoded candidate.")
    if packet_folder is None:
        options = ["--draft"] if args.draft else []
        output = run_script(renderer, project, "--out", target, *options)
        print(output, end="")
        review_dirs = re.findall(r"Fill (.+?)[/\\]review\.json\.", output, re.MULTILINE)
        captures = re.findall(r"^REFINING PASS\. Candidate only: (.+)$", output, re.MULTILINE)
        if not review_dirs and not captures:
            raise ValueError("The renderer did not produce a Gateway candidate")
        packet_folder = Path(review_dirs[0]).resolve() if review_dirs else Path(captures[0]).resolve().parent
        selection = packet_folder / "quality-refinement.json"
        if selection.is_file() and (choice := read(selection)).get("status") == "selected":
            rec = Path(choice["recommended"]).resolve()
            packet_folder = rec if rec.is_dir() else rec.parent
        if not packet_folder.is_relative_to(project / "renders/gateway"):
            raise ValueError("Unexpected Gateway packet path")
        manifest, candidate = candidate_manifest(packet_folder, target)
        if inputs(project) != fingerprint:
            raise ValueError("Project inputs changed during capture. Resume with the current sources.")
        state.update(
            build=build_key,
            packet_folder=packet_folder.relative_to(project).as_posix(),
            candidate=candidate.relative_to(ROOT).as_posix() if is_within_root(candidate, ROOT) else str(candidate),
        )
        write_json(state_path, state)
    review_packet(packet_folder, manifest, project, fingerprint)
    if not args.draft and project.name not in FIXTURES:
        try:
            from pipeline.approval_queue import record_video
            vid_rel = candidate.relative_to(ROOT).as_posix() if is_within_root(candidate, ROOT) else str(candidate)
            pkt_rel = packet_folder.relative_to(ROOT).as_posix() if is_within_root(packet_folder, ROOT) else str(packet_folder)
            _, reminder = record_video(args.engine, project.name, vid_rel, manifest["sha256"], packet=pkt_rel)
            if reminder:
                print(reminder, file=sys.stderr)
        except (OSError, ValueError) as exc:
            print(f"Approval queue update skipped: {exc}", file=sys.stderr)
        try:
            from tokenizer.tokenize import extract_used_archetypes, record_project_usage
            prefix = re.match(r"^(\d+)[-_]", target.stem)
            video_id = f"video-{int(prefix[1])}" if prefix else project.name
            story_src = (project / "story.js").read_text(encoding="utf-8-sig") if (project / "story.js").is_file() else ""
            used = extract_used_archetypes(tok_data, story_src)
            if used:
                record_project_usage(video_id, args.engine, used)
        except (OSError, ValueError, ImportError) as exc:
            print(f"Tokenizer usage history update skipped: {exc}", file=sys.stderr)
    if not (args.draft or args.keep_source or project.name in FIXTURES):
        for retired in record_build(project, packet_folder, target, delete_retired_folder=True):
            print(f"Archived & retired project: {retired}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("engine", choices=(*ENGINES, "character", "roblox"))
    parser.add_argument("project", help="Direct project folder name inside the selected engine")
    parser.add_argument("--stage", choices=("preview", "preflight", "build"), default="build")
    parser.add_argument("--out", type=Path, help="Gateway destination MP4 inside dexon vids, echo vids, roblox vids, clipping vids, or trial vids")
    parser.add_argument("--times", help="Existing renderer still times in seconds, comma separated")
    parser.add_argument("--draft", action="store_true")
    parser.add_argument("--rebuild", action="store_true", help="Encode a fresh candidate from matching inputs")
    parser.add_argument("--keep-source", action="store_true", help="Skip rotation for this build")
    parser.add_argument("--reuse-legacy-audio", action="store_true", help="Allow validated audio with no voice hash")
    args = parser.parse_args()
    if args.stage=="preflight" and args.engine!="roblox":
        parser.error("The preflight stage is available for Three.js Roblox projects")
    project = ROOT / f"{args.engine}-engine" / args.project
    entry = "production/remotion.json" if args.engine == "character" else "story.js"
    if args.engine == "roblox":
        project = ROOT / "character-engine" / "roblox" / args.project
        entry = "scene.js"
        if args.times or args.draft or args.reuse_legacy_audio:
            parser.error("Roblox uses script.json samples and project-local audio")
    if project.name != args.project or project.resolve() != project or not (project / entry).is_file():
        parser.error(f"Use a direct project folder containing {entry}")
    default_out = default_staging_path(args.engine, args.project, "staging", repo_root=ROOT)
    raw_target = (ROOT / args.out) if args.out else default_out
    try:
        target = validate_delivery_target(raw_target, engine=args.engine, allow_trial=True, repo_root=ROOT)
    except MediaResolutionError as exc:
        parser.error(str(exc))
    lock_name = hashlib.sha256(str(ROOT).casefold().encode()).hexdigest()
    lock = Path(tempfile.gettempdir()) / f"faceless-normal-{lock_name}.sqlite"
    try:
        with workspace_lock(lock):
            if args.engine == "roblox":
                from pipeline.roblox import produce as produce_roblox
                produce_roblox(args, project, target, review_packet)
            elif args.engine == "character":
                from pipeline.character import produce as produce_character
                result = produce_character(args, project, target, candidate_manifest)
                if result is not None:
                    folder, manifest, fingerprint, narration = result
                    review_packet(folder, manifest, project, fingerprint, narration=narration)
            else:
                produce(args, project, target)
    except (OSError, ValueError, KeyError, subprocess.SubprocessError) as exc:
        parser.exit(1, f"PRODUCTION PAUSED: {exc}\n")


if __name__ == "__main__":
    main()
