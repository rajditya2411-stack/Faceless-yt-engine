"""Review an exact encoded candidate, audit current lessons, then release it."""
import argparse
import hashlib
import importlib
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from shared.media_paths import (
    HashMismatchError,
    MediaResolutionError,
    default_staging_path,
    is_within_root,
    resolve_candidate_media,
    validate_delivery_target,
)
from shared.render_inputs import workspace_lock
refining = importlib.import_module("gateway.refining-tests.check")
LESSONS = ROOT / "gateway/lessons.md"
LAYOUTS = {"establishing", "close-up", "split", "network", "timeline", "grid",
           "centered-card", "asymmetric", "map", "full-bleed"}
ECHO_LAYOUTS = LAYOUTS | {"editorial", "mirror"}
DEXON_LAYOUTS = LAYOUTS | {
    "editorial", "release-brief", "full-bleed-evidence", "evidence-zoom",
    "workflow-trace", "benchmark", "kinetic-type", "kinetic-verdict",
    "kinetic-strike", "presenter", "source-verdict",
    "split-vertical-hook", "evidence-stack", "split-equation",
    "radial-orbit", "rollout-rail", "search-opener",
    "waveform-triad", "absorbing-nodes", "mono-color-flip",
}
DEXON_PARADIGMS = {
    "hero", "comparison", "living-metric", "sourceTag", "releaseBrief",
    "screenshot", "newsLabel", "workflowTrace", "benchmarkComparison",
    "resultType", "sourceVerdict", "shutterWipe16x9", "shutterWipe", "kineticType",
    "kineticVerdictSplit", "kineticStrikeReplace", "editorial-caption",
    "focus-caption", "paper-caption",
    "ssZoomFrame", "docAuditStrip", "versionRail", "evidenceStamp",
    "pressQuoteCard", "thresholdGate", "blueprintGrid", "splitEquation",
    "radialOrbitWheel", "searchBarOpener", "pushToNextBar", "waveformTriad",
    "absorbingNodes", "pauseBarsOverlay", "cropMarqueeZoom",
    "monoToColorFlip", "accentFlashWord", "curvedArcLabel",
}
CHARACTER_LAYOUTS = LAYOUTS | {"insert", "reaction", "character-action"}
CHECKS = ("framing", "safe_zones", "story_evidence", "visual_change", "continuity")
WHOLE_CLIP = ("hook", "pacing", "caption_sync", "audio", "payoff_and_loop")


def preflight(duration, shots, captions, cameras, project, *, profile="default", trace=None):
    staged = refining.check_timeline(duration, shots, captions, cameras, profile=profile, trace=trace)
    silence = refining.check_project(project, duration)
    ordered = sorted(captions, key=lambda caption: caption["s"])
    overlaps = [{"at": after["s"], "overlap_s": round(before["e"]-after["s"], 3)}
                for before, after in zip(ordered, ordered[1:]) if before["e"]-after["s"] > .02]
    return {"camera_staged_shots": staged, "loop_silence": silence, "caption_overlap_advisories": overlaps}


async def inspect_project(page, project, duration, shots, captions, *, trace=None, profile=None):
    profile = refining.resolve_profile(project, profile)
    cameras = await page.evaluate("OP.gatewayCameras()")
    if profile in refining.WIDE_PROFILES:
        is_dexon = profile in refining.DEXON_PROFILES
        if trace is None:
            trace = await page.evaluate("OP.gatewayTrace ? OP.gatewayTrace() : null")
        if not trace or trace.get("renderer") != "canvas2d":
            raise refining.GateError(f"{'DEXON' if is_dexon else 'ECHO'} requires the Canvas 2D stage")
        result = preflight(duration, shots, captions, cameras, project, profile=profile, trace=trace)
        report = await page.evaluate("""async (shots) => {
          const anchors = shots.flatMap(shot => [
            {id: shot.id, t: (shot.at + shot.end) / 2},
            ...(shot.transition ? [{id: shot.id, t: shot.at + shot.transition.duration / 2}] : []),
          ]);
          const originals = anchors.map(({t}) => OP.frame(t, 0.8));
          const count = Math.ceil(OP.duration() * 4);
          for (let i = 0; i < count; i++) OP.draw(i / 4);
          const unstable = [];
          for (let i = anchors.length - 1; i >= 0; i--) {
            if (OP.frame(anchors[i].t, 0.8) !== originals[i]) unstable.push(anchors[i].id);
          }
          return {unstable, count};
        }""", shots)
        if report["unstable"]:
            raise refining.GateError(f"Non-deterministic {'DEXON' if is_dexon else 'ECHO'} shots: {report['unstable']}")
        key = "dexon_trace" if is_dexon else "echo_trace"
        return {**result, "profile": profile, key: trace,
                "browser_sample_count": report["count"], "canvas_lint": refining.lint_canvas(trace, profile=profile)}

    result = preflight(duration, shots, captions, cameras, project, profile=profile)
    report = await page.evaluate("""async (shots) => {
      const {validateCaptions} = await import('/core/captions.js');
      const script = await (await fetch('script.json')).json();
      const mismatches = validateCaptions(script);
      const anchors = shots.map(shot => (shot.at + shot.end) / 2);
      const originals = anchors.map(t => OP.frame(t, 0.8));
      const count = Math.ceil(OP.duration() * 4);
      for (let i = 0; i < count; i++) OP.draw(i / 4);
      const unstable = [];
      for (let i = anchors.length - 1; i >= 0; i--) {
        if (OP.frame(anchors[i], 0.8) !== originals[i]) unstable.push(shots[i].id);
      }
      return {mismatches, unstable, count};
    }""", shots)
    if report["mismatches"] or report["unstable"]:
        raise refining.GateError(
            f"Caption coverage: {report['mismatches']}; non-deterministic shots: {report['unstable']}")
    if trace is None:
        from playwright.async_api import Error as BrowserError

        try:
            trace = await page.evaluate("""async () => {
              const canvas = document.getElementById('cv');
              if (!canvas) return null;
              const {captureQuality} = await import('/shared/quality-probe.js');
              return captureQuality(OP, canvas);
            }""")
        except BrowserError as exc:
            print(f"GATEWAY REVIEW HINT: Canvas lint unavailable: {exc}")
    lint = refining.lint_canvas(trace)
    for warning in lint["warnings"]:
        print(f"GATEWAY REVIEW HINT: {warning}")
    return {**result, "profile": profile, "browser_sample_count": report["count"], "canvas_lint": lint}


def new_candidate(project, target):
    base = project / "renders" / "gateway"
    target = target.resolve()
    if target.is_relative_to(base.resolve()) or target.suffix.lower() != ".mp4":
        raise refining.GateError("Choose an MP4 release path outside the gateway candidate directory")
    if is_within_root(project, ROOT):
        try:
            engine = project.parent.name.removesuffix("-engine")
            validate_delivery_target(target, engine=engine, allow_trial=True, repo_root=ROOT)
        except MediaResolutionError as exc:
            raise refining.GateError(str(exc)) from exc
    base.mkdir(parents=True, exist_ok=True)
    return Path(tempfile.mkdtemp(prefix="render-", dir=base)) / "candidate.mp4"


def proof_sheet(candidate, shots, duration, *, profile="default", wide=False):
    from PIL import Image, ImageDraw

    last = max(0, math.floor(duration * 30) - 1)
    frame_numbers = [[max(0, min(last, round(30 * (shot["at"] + fraction * (shot["end"] - shot["at"])))))
                      for fraction in (.10, .50, .90)] for shot in shots]
    is_landscape_echo = profile == refining.ECHO_LANDSCAPE_PROFILE
    if profile in refining.ECHO_PROFILES:
        for shot, numbers in zip(shots, frame_numbers):
            if transition := shot.get("transition"):
                numbers[0] = min(last, round(30 * (shot["at"] + transition["duration"] / 2)))
    chosen = sorted(set(number for row in frame_numbers for number in row))
    scale_arg = "480:270" if is_landscape_echo else "270:480"
    with tempfile.TemporaryDirectory(dir=candidate.parent) as scratch:
        scratch = Path(scratch)
        select = "+".join(f"eq(n\\,{number})" for number in chosen)
        subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-i", str(candidate), "-an",
                        "-vf", f"select={select},scale={scale_arg}", "-fps_mode", "vfr",
                        str(scratch / "%04d.png")], check=True)
        paths = sorted(scratch.glob("*.png"))
        if len(paths) != len(chosen):
            raise refining.GateError("Encoded frame extraction did not cover every shot")
        frames = dict(zip(chosen, paths))
        for index, (shot, numbers) in enumerate(zip(shots, frame_numbers), 1):
            if is_landscape_echo:
                sheet = Image.new("RGB", (1464, 624), "#181a1f")
                draw = ImageDraw.Draw(sheet)
                draw.text((8, 7), f"{shot['id']} | 16:9 encoded frames above, 608x1080 Shorts corridor (#f0784a) below", fill="white")
                for col, number in enumerate(numbers):
                    x = 8 + 486 * col
                    with Image.open(frames[number]) as image:
                        sheet.paste(image, (x, 26))
                        sheet.paste(image, (x, 326))
                    draw.text((x, 303), f"{number / 30:.2f}s", fill="white")
                    draw.rectangle((x + 164, 326, x + 316, 596), outline="#f0784a", width=2)
                    draw.rectangle((x + 6, 332, x + 474, 590), outline="#5b8db8", width=1)
            else:
                sheet = Image.new("RGB", (834, 1040), "#181a1f")
                draw = ImageDraw.Draw(sheet)
                draw.text((8, 7), f"{shot['id']} | Encoded frames above, safe-zone guides below", fill="white")
                for col, number in enumerate(numbers):
                    x = 8 + 276 * col
                    with Image.open(frames[number]) as image:
                        sheet.paste(image, (x, 26))
                        sheet.paste(image, (x, 540))
                    draw.text((x, 513), f"{number / 30:.2f}s", fill="white")
                    if profile == refining.ECHO_PROFILE or (wide and profile != refining.DEXON_VERTICAL_PROFILE):
                        draw.rectangle((x, 540 + 164, x + 270, 540 + 316), outline="#f0784a" if profile == refining.ECHO_PROFILE else "#e6d3b5", width=2)
                        draw.rectangle((x + 12, 540 + 292, x + 258, 540 + 314), outline="#5b8db8", width=2)
                        draw.rectangle((x + 15, 540 + 168, x + 255, 540 + 312), outline="#ff5369", width=1)
                    elif profile == refining.DEXON_VERTICAL_PROFILE:
                        # Full 9:16 DEXON safe zone: x 48..950, y 220..1497 (scaled 0.25x on 270x480 sheet)
                        draw.rectangle((x + 12, 540 + 55, x + 237, 540 + 374), outline="#e6d3b5", width=2)
                        draw.rectangle((x + 12, 540 + 340, x + 237, 540 + 374), outline="#6b9bff", width=1)
                    else:
                        draw.rectangle((x + 15, 540 + 72, x + 237, 540 + 374), outline="#ff5369", width=2)
            sheet.save(candidate.parent / f"shot-{index:02d}.jpg", quality=92)
    return [[round(number / 30, 3) for number in row] for row in frame_numbers]


def prepare(candidate, target, project, duration, shots, probe, technical, *, sfx=None,
            prior_target_sha256=None, profile=None, narration=None):
    profile = refining.resolve_profile(project, profile)
    try:
        metrics = refining.check_export(candidate, probe, duration,
                                        narration if narration is not None else project / "data/narration.wav",
                                        profile=profile)
    except (ValueError, KeyError, subprocess.SubprocessError) as exc:
        raise refining.GateError(f"Encoded media verification failed: {exc}") from exc
    try:
        from gateway.review.edit_diagnostics import measure
        diagnostics = measure(candidate, shots, sfx=sfx, profile=profile)
    except (FileNotFoundError, ImportError, ValueError, subprocess.SubprocessError) as exc:
        diagnostics = {"unavailable": str(exc)}
    metrics["edit_diagnostics"] = diagnostics
    wide = False
    script_file = Path(project) / "script.json"
    if script_file.is_file():
        try:
            wide = refining.read_json(script_file).get("picture") == "16:9"
        except (OSError, ValueError):
            wide = False
    samples = proof_sheet(candidate, shots, metrics["duration"], profile=profile, wide=wide)
    capture_id = refining.digest(candidate)
    is_echo = profile in refining.ECHO_PROFILES
    is_dexon = profile in refining.DEXON_PROFILES
    if is_echo or is_dexon:
        if diagnostics.get("bar_leak_frames"):
            raise refining.GateError(f"{'DEXON' if is_dexon else 'ECHO'} active picture leaked into the black bars")
        lint = technical.get("canvas_lint") or {"warnings": []}
        canvas_status = "needs_review" if lint.get("warnings") else ("pass" if "bar_leak_frames" in diagnostics else "needs_review")
    elif profile == refining.CHARACTER_PROFILE:
        canvas_status = "pass" if technical.get("renderer") == "remotion-stills" else "needs_review"
    else:
        lint = technical["canvas_lint"]
        canvas_status = "needs_review" if not lint["sampled_shots"] or lint["warnings"] else "pass"
    report = {"sha256": capture_id, "profile": profile, "target": str(target.resolve()), "checks": {
                  "media_integrity": "pass",
                  "edit_diagnostics": "needs_review" if ("unavailable" in diagnostics or
                         diagnostics["long_end_hold"] or diagnostics["black_frames"]
                         or diagnostics.get("bar_leak_frames")) else "pass",
                  "captions": "needs_review" if (technical.get("caption_overlap_advisories")
                                                 or profile == refining.CHARACTER_PROFILE) else "pass",
                  ("still_renderer" if profile == refining.CHARACTER_PROFILE else "canvas"): canvas_status,
              },
              "prior_target_sha256": prior_target_sha256,
              "technical": {**technical, **metrics},
              "shots": [{**shot, "samples": times} for shot, times in zip(shots, samples)]}
    persisted = candidate
    if is_within_root(project, ROOT):
        engine = project.parent.name.removesuffix("-engine")
        staged = default_staging_path(engine, project.name, candidate.parent.name, repo_root=ROOT)
        staged.parent.mkdir(parents=True, exist_ok=True)
        if candidate.resolve() != staged:
            shutil.move(str(candidate), str(staged))
            persisted = staged
        report["media_path"] = persisted.relative_to(ROOT).as_posix()
        # Zero-.mp4 rule: remove scratch work/video_raw.mp4 and any stray MP4s inside engine packet folders.
        from pipeline.retention import cleanup_scratch_mp4s
        cleaned = cleanup_scratch_mp4s(candidate.parent)
        if cleaned:
            report["scratch_mp4s_removed"] = cleaned
    else:
        report["media_path"] = str(persisted.resolve())
    refining.write_json(candidate.parent / "refining-pass.json", report)
    template = {
        "sha256": capture_id, "reviewer": "", "decision": "pending", "full_playback_with_audio": False,
        "whole_clip": dict.fromkeys(WHOLE_CLIP, ""),
        "shots": [{"id": shot["id"], "timestamp": times[1], "layout": "",
                   "focal_span_px": [None, None], "isolated_card": None,
                   "paradigms": [], "observations": dict.fromkeys(CHECKS, "")}
                  for shot, times in zip(shots, samples)],
    }
    if is_echo:
        template["whole_clip"]["echo_boundary"] = ""
        for row in template["shots"]:
            row["observations"]["entry_and_depth"] = ""
    refining.write_json(candidate.parent / "review.json", template)
    print(f"REFINING PASS. Candidate only: {persisted}")
    print(f"Inspect every shot sheet and play the encoded MP4 with audio. Fill {candidate.parent / 'review.json'}.")


def observation(value):
    return isinstance(value, str) and len(value.strip()) >= 12 and value.strip().lower() not in {
        "looks good overall", "no issues found", "no issues detected", "not applicable", "passed review"}


def load_capture(folder, *, explicit_path=None):
    manifest = refining.read_json(folder / "refining-pass.json")
    try:
        resolved = resolve_candidate_media(folder, explicit_path=explicit_path, expected_sha256=manifest["sha256"])
    except HashMismatchError as exc:
        raise refining.GateError(f"Candidate changed after refining tests: {exc}") from exc
    except MediaResolutionError as exc:
        raise refining.GateError(f"Candidate media unavailable: {exc}") from exc
    video = resolved.path
    trial_path = folder / "quality-trial.json"
    if trial_path.is_file():
        trial = refining.read_json(trial_path)
        if trial.get("status") != "selected" or trial.get("sha256") != manifest["sha256"]:
            raise refining.GateError("This refinement trial is ineligible for review. Use the recommended candidate.")
        deployment = trial.get("deployment")
        if deployment:
            from gateway.quality.policy import deployment_current
            if not deployment_current(deployment, deployment["event"]):
                raise refining.GateError("This rollout is no longer active. Review the baseline candidate.")
    return video, manifest


def review_checks(review, manifest):
    profile = manifest.get("profile", "default")
    is_echo = profile in refining.ECHO_PROFILES
    is_dexon = profile in refining.DEXON_PROFILES
    webgl = manifest.get("technical", {}).get("renderer") == "roblox-webgl"
    allowed_layouts = CHARACTER_LAYOUTS if webgl else {
        refining.ECHO_PROFILE: ECHO_LAYOUTS,
        refining.ECHO_LANDSCAPE_PROFILE: ECHO_LAYOUTS,
        refining.DEXON_PROFILE: DEXON_LAYOUTS,
        refining.DEXON_VERTICAL_PROFILE: DEXON_LAYOUTS,
        refining.CHARACTER_PROFILE: CHARACTER_LAYOUTS,
    }.get(profile, LAYOUTS)
    allowed_paradigms = DEXON_PARADIGMS if is_dexon else {"hero", "comparison", "living-metric"}
    if (review.get("sha256") != manifest["sha256"] or review.get("decision") != "pass"
            or not str(review.get("reviewer", "")).strip() or review.get("full_playback_with_audio") is not True):
        raise refining.GateError(
            "Approve this exact candidate and attest full playback with audio "
            '(set "decision": "pass", non-empty "reviewer", and "full_playback_with_audio": true)'
        )
    problems = [f"Whole clip: describe observed {key}" for key in WHOLE_CLIP
                if not observation(review.get("whole_clip", {}).get(key))]
    flat_echo = is_echo and manifest.get("technical", {}).get("echo_trace", {}).get("renderer") == "canvas2d"
    if flat_echo and not observation(review.get("whole_clip", {}).get("echo_boundary")):
        problems.append("ECHO: cite the boundary comparison with timestamps from both clips")
    rows = review.get("shots", [])
    expected = manifest["shots"]
    if [row.get("id") for row in rows] != [shot["id"] for shot in expected]:
        raise refining.GateError("Review every shot in timeline order using the supplied IDs")
    previous = None
    streak = 0
    layouts = set()
    for row, shot in zip(rows, expected):
        shot_id = shot["id"]
        layout = row.get("layout")
        if layout not in allowed_layouts:
            problems.append(f"{shot_id}: assign a supported dominant composition (allowed: {', '.join(sorted(allowed_layouts))})")
        streak = streak + 1 if (previous == layout and layout is not None) else 1
        if (is_echo and previous == layout and layout is not None) or (not is_echo and streak >= 3):
            problems.append(f"{shot_id}: repeats preceding {layout} layout; restage the beat")
        previous = layout
        layouts.add(layout)
        timestamp = row.get("timestamp")
        if not isinstance(timestamp, (int, float)) or not shot["at"] <= timestamp < shot["end"]:
            problems.append(f"{shot_id}: supply a timestamp inside the shot")
        max_span = 1920 if profile == refining.ECHO_LANDSCAPE_PROFILE else 1080
        span = row.get("focal_span_px", [])
        if (not isinstance(span, list) or len(span) != 2
                or not all(type(x) is int for x in span) or not 0 <= span[0] < span[1] <= max_span):
            problems.append(f"{shot_id}: give measured x bounds [minX, maxX] of the focal group (2 ints, 0..{max_span})")
        elif not (is_echo or is_dexon or webgl) and row.get("isolated_card") is True and span[1] - span[0] < 420:
            problems.append(f"{shot_id}: isolated {span[1]-span[0]}px card; widen it or stage a supporting group")
        if not webgl and type(row.get("isolated_card")) is not bool:
            problems.append(f"{shot_id}: indicate whether the focal group is an isolated card")
        for key in CHECKS:
            if not observation(row.get("observations", {}).get(key)):
                problems.append(f"{shot_id}: record specific evidence for {key}")
        if flat_echo and not observation(row.get("observations", {}).get("entry_and_depth")):
            problems.append(f"{shot_id}: record the entry focal evidence and the flat layer separation")
        tags = row.get("paradigms", [])
        if not isinstance(tags, list) or any(tag not in allowed_paradigms for tag in tags):
            problems.append(f"{shot_id}: use only documented paradigm tags ({', '.join(sorted(allowed_paradigms))})")
    min_layouts = min(3 if is_echo else 2, len(expected))
    if len(layouts & allowed_layouts) < min_layouts:
        problems.append(f"Use at least {min_layouts} visibly distinct layouts across the edit")
    if problems:
        raise refining.GateError("\n".join(problems))


def lesson_items(raw, *, profile="default"):
    text = raw.decode("utf-8-sig")
    titles = list(dict.fromkeys(re.findall(r"^#{2,6}\s+((?:Blunder\b|Rule\s+\d+\b).+?)\s*$", text, re.M))) or ["Entire lessons.md"]
    if profile not in refining.ECHO_PROFILES:
        scoped = [title for title in titles if not re.search(r"\becho\b", title, re.I)]
        if scoped:
            return scoped
    return titles


def enforce_echo_boundary(manifest):
    if (manifest.get("profile") in refining.ECHO_PROFILES
            and manifest.get("technical", {}).get("echo_trace", {}).get("renderer") != "canvas2d"):
        raise refining.GateError("ECHO's current production boundary requires a new Canvas 2D encode")


def approve_review(folder, *, explicit_path=None):
    _, manifest = load_capture(folder, explicit_path=explicit_path)
    review_path = folder / "review.json"
    review = refining.read_json(review_path)
    enforce_echo_boundary(manifest)
    review_checks(review, manifest)
    lesson_bytes = LESSONS.read_bytes()
    lesson_hash = hashlib.sha256(lesson_bytes).hexdigest()
    receipt = {"sha256": manifest["sha256"], "review_sha256": refining.digest(review_path),
               "lessons_sha256": lesson_hash}
    refining.write_json(folder / "review-pass.json", receipt)
    lesson_path = folder / "lessons-audit.json"
    if not lesson_path.exists() or any(refining.read_json(lesson_path).get(k) != v for k, v in receipt.items()):
        profile = manifest.get("profile", "default")
        refining.write_json(lesson_path, {**receipt, "decision": "pending", "read_current_lessons": False,
                                         "checks": {title: {"timestamp": None, "evidence": ""}
                                                    for title in lesson_items(lesson_bytes, profile=profile)}})
    print(f"REVIEW PASS. Read {LESSONS} and fill {lesson_path}.")


def release(folder, *, explicit_path=None):
    video, manifest = load_capture(folder, explicit_path=explicit_path)
    enforce_echo_boundary(manifest)
    review_path = folder / "review.json"
    receipt_path = folder / "review-pass.json"
    audit_path = folder / "lessons-audit.json"
    if not receipt_path.is_file() or not audit_path.is_file():
        raise refining.GateError("Encoded review is pending. Fill review.json and run the review step first")
    receipt = refining.read_json(receipt_path)
    audit = refining.read_json(audit_path)
    lesson_bytes = LESSONS.read_bytes()
    current = {"sha256": manifest["sha256"], "review_sha256": refining.digest(review_path),
               "lessons_sha256": hashlib.sha256(lesson_bytes).hexdigest()}
    if any(receipt.get(k) != v or audit.get(k) != v for k, v in current.items()):
        raise refining.GateError("Candidate, review or lessons changed; run review again and refresh the lessons audit")
    review_checks(refining.read_json(review_path), manifest)
    if audit.get("decision") != "pass" or audit.get("read_current_lessons") is not True:
        raise refining.GateError("Complete the current lessons audit before release")
    checks = audit.get("checks", {})
    profile = manifest.get("profile", "default")
    for item in lesson_items(lesson_bytes, profile=profile):
        row = checks.get(item, {})
        t = row.get("timestamp")
        if not isinstance(t, (int, float)) or not 0 <= t < manifest["technical"]["duration"] or not observation(row.get("evidence")):
            raise refining.GateError(f"Add timestamped prevention evidence for {item}")
    target = Path(manifest["target"])
    if is_within_root(folder, ROOT):
        engine = {
            refining.ECHO_PROFILE: "echo",
            refining.ECHO_LANDSCAPE_PROFILE: "echo",
            refining.DEXON_PROFILE: "minimalism",
            refining.DEXON_VERTICAL_PROFILE: "minimalism",
            refining.CHARACTER_PROFILE: "character",
        }.get(profile)
        if manifest["technical"].get("renderer") in {"podcast-remotion", "podcast-ffmpeg"}:
            engine = "clipping"
            approval = folder / "sie-approval.json"
            expected = {"sha256": manifest["sha256"], "review_sha256": current["review_sha256"],
                        "feedback_sha256": refining.digest(folder / "sie-feedback.json")}
            if not approval.exists() or refining.read_json(approval) != expected:
                raise refining.GateError("Clipping release requires matching user-approved SIE feedback")
        try:
            target = validate_delivery_target(target, engine=engine, allow_trial=False, repo_root=ROOT)
        except MediaResolutionError as exc:
            raise refining.GateError(str(exc)) from exc
    lock_key = hashlib.sha256(os.path.normcase(str(target.resolve())).encode()).hexdigest()
    lock = Path(tempfile.gettempdir()) / f"faceless-release-{lock_key}.sqlite"
    release_receipt = {**current, "output": str(target)}
    with workspace_lock(lock):
        publish(folder, video, target, manifest, release_receipt)
    if (folder / "quality-report.json").is_file():
        try:
            from gateway.quality.integration import record_release
        except ImportError as exc:
            print(f"QUALITY INCOMPLETE: {exc}", file=sys.stderr)
        else:
            record_release(folder, release_receipt)
    print(f"GATEWAY PASS: {target}")


def publish(folder, video, target, manifest, receipt):
    delivered = refining.digest(target) if target.is_file() else None
    receipt_path = folder / "released.json"
    if delivered == manifest["sha256"]:
        # A prior invocation may have replaced the destination before writing its receipt.
        refining.write_json(receipt_path, receipt)
        return
    if receipt_path.is_file() or ("prior_target_sha256" in manifest and delivered != manifest["prior_target_sha256"]):
        raise refining.GateError("Release destination changed after rendering. Review a fresh candidate for this target.")
    temp_path = None
    try:
        with tempfile.NamedTemporaryFile(dir=target.parent, suffix=".mp4", delete=False) as temporary:
            temp_path = Path(temporary.name)
            with video.open("rb") as source:
                shutil.copyfileobj(source, temporary)
        if refining.digest(temp_path) != manifest["sha256"]:
            raise refining.GateError("Candidate changed during release")
        os.replace(temp_path, target)
    finally:
        if temp_path is not None:
            temp_path.unlink(missing_ok=True)
    refining.write_json(receipt_path, receipt)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("step", choices=["review", "release"])
    parser.add_argument("candidate_folder", type=Path)
    parser.add_argument("--media", type=Path, help="Optional explicit candidate MP4 path (must match packet SHA-256)")
    args = parser.parse_args()
    try:
        {"review": approve_review, "release": release}[args.step](
            args.candidate_folder.resolve(),
            explicit_path=args.media.resolve() if args.media else None,
        )
    except (ValueError, OSError, KeyError, TypeError) as exc:
        parser.exit(1, f"GATEWAY BLOCKED: {exc}\n")


if __name__ == "__main__":
    main()
