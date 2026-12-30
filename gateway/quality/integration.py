"""Advisory quality hooks for the common gateway. Never grants release approval."""
import asyncio
import json
import sys
import uuid

from shared.media_paths import resolve_candidate_media

from .analysis import build_report
from .history import baselines, digest, now, project_metadata, save
from .learning import ENGINES, authoring_context
from .policy import build_fingerprint, claim_deployment, deployment_current
from .refinement import TRIAL_FILE, choose_trial, evaluate_trial, write_json


def warn(exc):
    print(f"QUALITY INCOMPLETE: {type(exc).__name__}: {exc}", file=sys.stderr, flush=True)


class Attempt:
    def __init__(self, project, plan=None, parent=None):
        self.id = uuid.uuid4().hex
        self.project = project
        self.meta = {"engine": project.parent.name.removesuffix("-engine"), "project": project.name}
        self.trace = None
        self.candidate = None
        self.capture_error = None
        self.plan = plan
        if plan:
            self.meta.update(trial_plan=plan, baseline_attempt=parent)
        started = now()
        try:
            save("attempt_started", self.meta, event_id=f"{self.id}:start", at=started)
            self.meta.update(project_metadata(project))
        except Exception as exc:
            warn(exc)
        if self.meta.get("story_sha256") and self.meta["engine"] in ENGINES:
            tok_path = project / "production" / "tokenizer.json"
            if not tok_path.is_file():
                try:
                    from tokenizer.tokenize import analyze_script, visual_gaps
                    self.meta["visual_gaps"] = visual_gaps(
                        analyze_script(project / "script.json", None, self.meta["engine"], window=0))
                except Exception as exc:
                    warn(exc)

    async def capture(self, page):
        if self.plan and not await page.evaluate(
            "plan => OP.applyQualityTuning?.(plan.shot, plan.action) === true", self.plan
        ):
            raise ValueError("Story did not acknowledge the planned quality adjustment")
        try:
            if self.meta.get("engine") == "echo":
                self.trace = await page.evaluate("""() => {
                  const trace = OP.gatewayTrace ? OP.gatewayTrace() : {};
                  const own = trace.caption_ownership || {};
                  const issues = [...(trace.caption_issues || [])];
                  if (own.duplicatedWords > 0) issues.push(`duplicatedWords=${own.duplicatedWords}`);
                  if (own.uncoveredWords > 0) issues.push(`uncoveredWords=${own.uncoveredWords}`);
                  return {...trace, caption_issues: issues, tuning: OP.qualityTuning || {}};
                }""")
            elif self.meta.get("engine") == "minimalism" and await page.evaluate("() => typeof OP.gatewayTrace === 'function'"):
                self.trace = await page.evaluate("""() => {
                  const trace = OP.gatewayTrace();
                  const own = trace.caption_ownership || {};
                  const issues = [...(trace.caption_issues || [])];
                  if (own.duplicatedWords > 0) issues.push(`duplicatedWords=${own.duplicatedWords}`);
                  if (own.uncoveredWords > 0) issues.push(`uncoveredWords=${own.uncoveredWords}`);
                  return {...trace, caption_issues: issues, tuning: OP.qualityTuning || {}};
                }""")
            else:
                self.trace = await page.evaluate("""async () => {
                  const {captureQuality}=await import('/shared/quality-probe.js');
                  const {validateCaptions}=await import('/core/captions.js');
                  const script=await (await fetch('script.json')).json();
                  const captured=captureQuality(OP, document.getElementById('cv'));
                  return {...captured, caption_issues:validateCaptions(script),
                          tuning:OP.qualityTuning || {}};
                }""")
        except Exception as exc:
            self.capture_error = str(exc)
            warn(exc)

    def stage(self, candidate):
        self.candidate = candidate
        if self.plan:
            write_json(candidate.parent / TRIAL_FILE, {"status": "pending", "plan": self.plan})

    def bind_inputs(self, snapshot):
        pinned = project_metadata(snapshot)
        for key in ("title", "format", "refinement_enabled", "story_sha256", "narration_sha256",
                    "timing_inputs", "render_inputs", "hook_lead", "loop_silence"):
            self.meta[key] = pinned[key]
        for key in ("fixture", "revision_id", "story_family_id"):
            self.meta.pop(key, None)
            if key in pinned:
                self.meta[key] = pinned[key]
        from tokenizer.tokenize import analyze_script, visual_gaps
        try:
            tokenized = None
            tok_status = "missing"
            tok_path = self.project / "production" / "tokenizer.json"
            if tok_path.is_file():
                try:
                    existing = json.loads(tok_path.read_text(encoding="utf-8-sig"))
                    script_raw = json.loads((snapshot / "script.json").read_text(encoding="utf-8-sig"))
                    script_lines = [
                        (line.get("text", "") if isinstance(line, dict) else str(line)).strip()
                        for line in script_raw.get("lines", [])
                    ]
                    script_lines = [line for line in script_lines if line]
                    tok_beats = existing.get("beats") if isinstance(existing, dict) else None
                    tok_lines = (
                        [b.get("text", "").strip() for b in tok_beats if isinstance(b, dict)]
                        if isinstance(tok_beats, list) else None
                    )
                    if (isinstance(existing, dict)
                            and existing.get("engine") == self.meta["engine"]
                            and tok_lines == script_lines):
                        tokenized = existing
                        tok_status = "retained"
                        self.meta["tokenizer_sha256"] = digest(tok_path)
                    else:
                        tok_status = "stale"
                except (OSError, ValueError, TypeError):
                    tok_status = "stale"
            self.meta["tokenizer_status"] = tok_status
            if tokenized is None:
                tokenized = analyze_script(snapshot / "script.json", None, self.meta["engine"], window=0)
            self.meta["visual_gaps"] = visual_gaps(tokenized)
            self.meta["script_beats"] = [
                {key: beat[key] for key in ("text", "visual_tokens", "asset_recommendations", "action_cues")}
                for beat in tokenized["beats"]
            ]
        except Exception as exc:
            warn(exc)

    def finish(self, failure=None):
        metadata = {key: self.meta.get(key) for key in ("hook_lead", "loop_silence")}
        if self.trace and "caption_issues" in self.trace:
            metadata["caption_issues"] = self.trace["caption_issues"]
        if failure is not None:
            metadata["failure"] = failure
        video = self.candidate if self.candidate and self.candidate.is_file() else None
        folder = self.candidate.parent if self.candidate else None
        metadata["engine"] = self.meta["engine"]
        expected = None
        if folder and (rp_path := folder / "refining-pass.json").is_file():
            manifest = json.loads(rp_path.read_text(encoding="utf-8"))
            expected = manifest["sha256"]
            video = resolve_candidate_media(folder, expected_sha256=expected).path
            try:
                rp_tech = manifest.get("technical", {})
                if "lufs" in rp_tech and "true_peak" in rp_tech and "duration" in rp_tech:
                    is_ls = manifest.get("profile") == "echo-landscape-v1"
                    mw = int(rp_tech.get("width") or (1920 if is_ls else 1080))
                    mh = int(rp_tech.get("height") or (1080 if is_ls else 1920))
                    metadata["_known_media"] = {
                        "duration": rp_tech["duration"],
                        "width": mw,
                        "height": mh,
                        "fps": "30/1",
                        "audio": {"lufs": rp_tech["lufs"], "peak_dbtp": rp_tech["true_peak"]},
                    }
            except (OSError, ValueError, KeyError, TypeError):
                pass
        try:
            report = build_report(self.trace, video, metadata)
        except Exception as exc:
            warn(exc)
            report = build_report(technical=metadata)
            report["media_analysis_error"] = str(exc)
        try:
            identity = digest(video) if video else None
            if expected and identity != expected:
                raise ValueError("Candidate changed during analysis")
            report.update({**self.meta, "attempt": self.id, "sha256": identity, "at": now(),
                           "path": str(video.resolve()) if video else None,
                           "status": "failed" if failure is not None else "candidate",
                           "capture_error": self.capture_error})
            report["supported_tuning"] = (self.trace or {}).get("tuning", {})
            if self.plan and failure is None:
                report["applied_tuning"] = self.plan
            try:
                report["quality_history"] = authoring_context(
                    report["engine"], report.get("format"), report.get("visual_gaps", {}),
                    exclude_project=report["project"])
            except Exception as exc:
                warn(exc)
            try:
                report["comparison"] = baselines(report, before=report["at"])
            except Exception as exc:
                warn(exc)
                report["comparison_error"] = str(exc)
            if report.get("engine") == "echo" and self.trace:
                try:
                    from .cross_story import compare_echo_story_recipes, discover_recent_echo_traces
                    cur_trace = {
                        **self.trace,
                        "project": report.get("project"),
                        "story_sha256": report.get("story_sha256"),
                    }
                    priors = discover_recent_echo_traces(
                        self.project.parent,
                        exclude_project=report.get("project"),
                    )
                    report["echo_cross_story"] = compare_echo_story_recipes(cur_trace, priors)
                except Exception as exc:
                    warn(exc)
                    report["echo_cross_story_error"] = str(exc)
            try:
                save(report["status"], report, event_id=f"{self.id}:finish", media=identity, at=report["at"])
            except Exception as exc:
                warn(exc)
                report["history_error"] = str(exc)
            if video:
                destination = folder / "quality-report.json"
                write_json(destination, report)
                if failure is None and (folder / "refining-pass.json").is_file():
                    try:
                        from .guidance import write_candidate_guidance
                        write_candidate_guidance(folder)
                    except Exception as exc:
                        warn(exc)
                if self.trace:
                    write_json(folder / "quality-trace.json", {"sha256": identity, "trace": self.trace})
                print(f"QUALITY REPORT: {destination}", flush=True)
            else:
                print(f"QUALITY HISTORY: attempt {self.id}", flush=True)
            return report
        except Exception as exc:
            warn(exc)


def render_once(project, runner, args, tracker):
    if tracker.meta["engine"] in ENGINES:
        try:
            tracker.meta.update(build_sha256=build_fingerprint(tracker.meta["engine"]),
                                render_profile="draft" if getattr(args, "draft", False) else "production")
        except OSError as exc:
            warn(exc)
    try:
        asyncio.run(runner(project, args, tracker))
    except BaseException as exc:
        tracker.finish(f"{type(exc).__name__}: {exc}")
        raise
    else:
        return tracker.finish()


def run_attempt(project, runner, args):
    tracker = Attempt(project)
    baseline = render_once(project, runner, args, tracker)
    enabled = getattr(args, "refine", None)
    if enabled is None:
        enabled = tracker.meta.get("refinement_enabled")
    plan = choose_trial(baseline)
    deployment = None
    if enabled is None and plan:
        try:
            deployment = claim_deployment(baseline)
        except Exception as exc:
            warn(exc)
    if not (enabled or deployment):
        return
    result = {"policy": "refinement-v1", "status": "no_eligible_adjustment",
              "baseline_attempt": tracker.id, "baseline_sha256": (baseline or {}).get("sha256"),
              "recommended": str(tracker.candidate)}
    if deployment:
        result["deployment"] = deployment
    if plan:
        retry = Attempt(project, plan, tracker.id)
        result.update(plan=plan, trial_attempt=retry.id)
        try:
            trial = render_once(project, runner, args, retry)
            decision = evaluate_trial(baseline, trial, plan)
            if deployment and not deployment_current(baseline, deployment):
                decision.update(status="withdrawn", reason="The rollout changed during the retry.")
            provenance = {"deployment": {"event": deployment, "engine": baseline["engine"],
                                         "format": baseline["format"], "attempt": baseline["attempt"]}} if deployment else {}
            write_json(retry.candidate.parent / TRIAL_FILE,
                       {**decision, **provenance, "plan": plan, "sha256": trial["sha256"],
                        "baseline_sha256": baseline["sha256"]})
            result.update(**decision, trial=str(retry.candidate), trial_sha256=trial["sha256"])
            if decision["status"] == "selected":
                result["recommended"] = str(retry.candidate)
        except (Exception, SystemExit) as exc:
            result.update(status="trial_failed", error=str(exc),
                          trial=str(retry.candidate) if retry.candidate else None)
    if tracker.candidate:
        try:
            write_json(tracker.candidate.parent / "quality-refinement.json", result)
        except OSError as exc:
            warn(exc)
    try:
        save("refinement", result, event_id=f"{tracker.id}:refinement")
    except Exception as exc:
        warn(exc)
    print(f"QUALITY REFINEMENT {result['status']}: {result['recommended']}", flush=True)


def record_release(folder, receipt):
    """Called only after the gateway issued the exact-byte release receipt."""
    report_path = folder / "quality-report.json"
    try:
        if not report_path.is_file():
            return  # Older gateway packets can be imported with the quality CLI.
        report = json.loads(report_path.read_text(encoding="utf-8"))
        if report["sha256"] != receipt["sha256"] or report["status"] != "candidate":
            warn(ValueError("Release is missing a matching candidate analysis; import it via quality bootstrap"))
            return
        report.update(release=receipt, status="released")
        save("released", report, event_id=f"release:{receipt['sha256']}:{receipt['output']}", media=receipt["sha256"])
    except Exception as exc:
        warn(exc)
