"""Capture light/dark and motion proofs through both production engines."""
import argparse
import asyncio
import base64
import importlib.util
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("engine_renderer", ROOT / "minimalism-engine/scripts/render.py")
renderer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(renderer)


async def main(output_dir=None):
    from playwright.async_api import async_playwright

    env_out = os.environ.get("FACELESS_LIBRARY_PROOF_DIR")
    output = Path(output_dir or env_out or (ROOT / "gateway/review/library-proofs")).resolve()
    output.mkdir(parents=True, exist_ok=True)
    server, port = renderer.start_server(ROOT)
    base = f"http://127.0.0.1:{port}"
    errors = []
    report = {}
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(**renderer.browser_options(p))
            page = await browser.new_page(viewport={"width": 360, "height": 640})
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            for engine, palettes in [("minimalism", ["coolAlabaster", "obsidianEmerald"]),
                                     ("neubrutalism", ["classicArcade", "midnightArcade"])]:
                folder = ROOT / f"{engine}-engine"
                projects = sorted(f.parent.name for f in folder.glob("*/story.js")
                                  if (f.parent / "script.json").is_file())
                for project in projects:
                    await page.goto(f"{base}/{engine}-engine/{project}/index.html?capture=1")
                    await page.wait_for_function("window.OP && (OP.ready || OP.bootError)")
                    error = await page.evaluate("OP.bootError || null")
                    assert not error, f"{project}: {error}"
                    await page.evaluate("""() => {
                      for(const s of OP.shots()) for(const k of [.1,.5,.9]) OP.draw(s.at+(s.end-s.at)*k);
                    }""")
                await page.goto(f"{base}/{engine}-engine/library-showcase/index.html?capture=1")
                await page.wait_for_function("window.OP && OP.ready")
                contrast = await page.evaluate("""async engine => {
                  const {PALETTE_GROUPS} = await import('/'+engine+'-engine/core/draw.js');
                  const pairs = [['ink','bg'], ['ink','bgCard'], ...(engine === 'minimalism'
                    ? [['tooltipInk','tooltipBg'], ['tintInk','tint'], ['roseInk','roseBg']]
                    : [['cardText','white'], ['tagInk','tagBg']])];
                  function luminance(hex) {
                    if (!/^#[0-9a-f]{6}$/i.test(hex)) throw Error('Expected opaque RGB palette token: '+hex);
                    const channels = hex.slice(1).match(/../g).map(channel => parseInt(channel, 16) / 255);
                    const linear = channels.map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
                    return .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2];
                  }
                  return Object.fromEntries(Object.entries(PALETTE_GROUPS).map(([name, palette]) => [name,
                    Object.fromEntries(pairs.map(([text, surface]) => {
                      const a = luminance(palette[text]), b = luminance(palette[surface]);
                      const ratio = (Math.max(a,b) + .05) / (Math.min(a,b) + .05);
                      if (ratio < 4.5) throw Error(name + ' contrast: ' + text + ' on ' + surface + ' = ' + ratio);
                      return [text + '/' + surface, +ratio.toFixed(2)];
                    }))
                  ]));
                }""", engine)
                cue_proof = await page.evaluate("""async engine=>{
                  const {Wd}=await import('/'+engine+'-engine/core/timing.js');
                  const words=['fictional','recognize','routed','receives','refund','agree'];
                  return OP.shots().map((shot,i)=>{
                    const anchor=Wd(words[i],i);
                    const times=[Math.max(shot.at,anchor-.15),anchor+.2,Math.min(shot.end-.06,anchor+.76)];
                    const frames=times.map(t=>OP.frame(t,.85));
                    OP.draw(shot.end-.02);
                    if(OP.frame(times[1],.85)!==frames[1])throw Error('Unstable cue frame '+shot.id);
                    if(i>0&&frames[0]===frames[2])throw Error('No visible progression '+shot.id);
                    return {id:shot.id,times,frames};
                  });
                }""", engine)
                for shot in cue_proof:
                    for index, frame in enumerate(shot.pop("frames")):
                        (output / f"{engine}-{shot['id']}-{index}.jpg").write_bytes(base64.b64decode(frame.split(",")[1]))
                report[engine] = {"projects": projects, "cue_frames": cue_proof, "contrast": contrast}
                for palette in palettes:
                    gallery = await page.evaluate("""async ([engine,palette])=>{
                      const MG=await import('/'+engine+'-engine/core/motion_graphics.js');
                      const {PAL,FONT,setPalette}=await import('/'+engine+'-engine/core/draw.js');
                      const {fixtureCards,assertSharedGeometry}=await import('/gateway/review/library-fixtures.js');
                      assertSharedGeometry();setPalette(palette);
                      const cards=fixtureCards(MG,PAL,FONT,engine==='neubrutalism');
                      const canvas=document.createElement('canvas'),c=canvas.getContext('2d',{willReadFrequently:true});
                      canvas.width=1080;canvas.height=cards.length*374;
                      c.fillStyle=PAL.bg;c.fillRect(0,0,canvas.width,canvas.height);
                      for(let i=0;i<cards.length;i++){
                        const [name,render]=cards[i],y=i*374;
                        c.fillStyle=PAL.ink;c.font='700 24px '+FONT.mono;c.fillText(name,72,y+34,936);
                        const b={x:72,y:y+54,w:936,h:306};
                        c.clearRect(72,y+54,936,306);render(c,b,1);
                        const checkpoint=c.getImageData(72,y+54,936,306).data;
                        c.clearRect(72,y+54,936,306);render(c,b,.35,true);
                        c.clearRect(72,y+54,936,306);render(c,b,1);
                        const replay=c.getImageData(72,y+54,936,306).data;
                        if(!checkpoint.every((pixel,idx)=>Math.abs(pixel-replay[idx])<=1))throw Error(name+' pixel replay');
                        if(['trackedArtifactTransfer','sharedAxisCut','evidenceShutter','repeatCountMatrix'].includes(name)){
                          c.clearRect(72,y+54,936,306);render(c,b,.46);
                          const midpoint=c.getImageData(72,y+54,936,306).data;
                          if(checkpoint.every((pixel,idx)=>Math.abs(pixel-midpoint[idx])<=1))throw Error(name+' has no visible midpoint');
                        }
                      }
                      c.globalCompositeOperation='destination-over';
                      c.fillStyle=PAL.bg;c.fillRect(0,0,canvas.width,canvas.height);
                      return {names:cards.map(([name])=>name),image:canvas.toDataURL('image/png')};
                    }""", [engine, palette])
                    (output / f"{engine}-{palette}.png").write_bytes(base64.b64decode(gallery["image"].split(",")[1]))
                    report[engine]["components"] = gallery["names"]
            # ECHO library proofs (2D editorial widgets + Three.js props + showcase cue frames)
            echo_dir = ROOT / "echo-engine"
            echo_projects = sorted(f.parent.name for f in echo_dir.glob("*/story.js")
                                   if (f.parent / "script.json").is_file() and (f.parent / "data/lines.json").is_file())
            for project in echo_projects:
                await page.goto(f"{base}/echo-engine/{project}/index.html?capture=1")
                await page.wait_for_function("window.OP && (OP.ready || OP.bootError)")
                error = await page.evaluate("OP.bootError || null")
                assert not error, f"echo/{project}: {error}"
                await page.evaluate("""() => {
                  for(const s of OP.shots()) for(const k of [.1,.5,.9]) OP.draw(s.at+(s.end-s.at)*k);
                }""")

            await page.goto(f"{base}/echo-engine/library-showcase/index.html?capture=1")
            await page.wait_for_function("window.OP && OP.ready")
            echo_cue_proof = await page.evaluate("""() => {
              return OP.shots().map((shot) => {
                const dur = shot.end - shot.at;
                const times = [shot.at + dur * 0.12, shot.at + dur * 0.5, shot.end - 0.06];
                const frames = times.map((t) => OP.frame(t, 0.85));
                OP.draw(shot.end - 0.02);
                if (OP.frame(times[1], 0.85) !== frames[1]) throw Error('Unstable ECHO cue frame ' + shot.id);
                if (frames[0] === frames[2]) throw Error('No visible progression in ' + shot.id);
                return { id: shot.id, times, frames };
              });
            }""")
            for shot in echo_cue_proof:
                for index, frame in enumerate(shot.pop("frames")):
                    (output / f"echo-{shot['id']}-{index}.jpg").write_bytes(base64.b64decode(frame.split(",")[1]))

            echo_widgets = {}
            for light_mode, mode_name in [(False, "dark"), (True, "light")]:
                gallery = await page.evaluate("""async (lightMode) => {
                  const LIB = await import('/echo-engine/core/library.js');
                  const specs = [
                    ['fixedEvidence', (c, r, p) => LIB.fixedEvidence(c, r, { light: lightMode })],
                    ['impressionTiles', (c, r, p) => LIB.impressionTiles(c, r, { light: lightMode }, p)],
                    ['interpretationSplit', (c, r, p) => LIB.interpretationSplit(c, r, { light: lightMode }, p)],
                    ['assumptionSwap', (c, r, p) => LIB.assumptionSwap(c, r, { light: lightMode }, p)],
                    ['routedConnector', (c, r, p) => LIB.routedConnector(c, r, { light: lightMode }, p)],
                    ['evidenceLog', (c, r, p) => LIB.evidenceLog(c, r, { light: lightMode })],
                    ['attentionWeighting', (c, r, p) => LIB.attentionWeighting(c, r, { light: lightMode }, p)],
                    ['recallFilter', (c, r, p) => LIB.recallFilter(c, r, { light: lightMode }, p)],
                    ['elapsedTimeline', (c, r, p) => LIB.elapsedTimeline(c, r, { light: lightMode }, p)],
                    ['toneTagSwap', (c, r, p) => LIB.toneTagSwap(c, r, { light: lightMode }, p)],
                    ['binarySplitVerdict', (c, r, p) => LIB.binarySplitVerdict(c, r, { light: lightMode }, p)],
                    ['fractureNumber', (c, r, p) => LIB.fractureNumber(c, r, { light: lightMode }, p)],
                    ['redactionSweep', (c, r, p) => LIB.redactionSweep(c, r, { light: lightMode }, p)],
                    ['loopExit', (c, r, p) => LIB.loopExit(c, r, { light: lightMode }, p)],
                    ['auditTicket', (c, r, p) => LIB.auditTicket(c, r, { light: lightMode })],
                    ['wordTower', (c, r, p) => LIB.wordTower(c, r, { light: lightMode }, p)],
                    ['decisionQuadrant', (c, r, p) => LIB.decisionQuadrant(c, r, { light: lightMode }, p)],
                    ['splitFlapCounter', (c, r, p) => LIB.splitFlapCounter(c, r, { light: lightMode }, p)],
                    ['annotationRail', (c, r, p) => LIB.annotationRail(c, r, {})],
                    ['stampOverlay', (c, r, p) => LIB.stampOverlay(c, r, {}, p)],
                    ['mirrorStaircase', (c, r, p) => LIB.mirrorStaircase(c, r, {}, p)],
                    ['assemblyWorkbench', (c, r, p) => LIB.assemblyWorkbench(c, r, { light: lightMode, artifactId: 'BOX-01' }, p)],
                    ['origamiFoldSpecimen', (c, r, p) => LIB.origamiFoldSpecimen(c, r, { light: lightMode, artifactId: 'PAPER-01' }, p)],
                    ['pairedValuationCompare', (c, r, p) => LIB.pairedValuationCompare(c, r, { light: lightMode, left: { label: 'CTRL', value: '$24' }, right: { label: 'TEST', value: '$78' } }, p)],
                    ['missingJointCutaway', (c, r, p) => LIB.missingJointCutaway(c, r, { light: lightMode }, p, p)],
                    ['flatPackChassisProp', (c, r, p) => LIB.flatPackChassisProp(c, r, { light: lightMode }, p)],
                    ['storageBoxKinematicsProp', (c, r, p) => LIB.storageBoxKinematicsProp(c, r, { light: lightMode }, p)],
                    ['paperDeformationProp', (c, r, p) => LIB.paperDeformationProp(c, r, { light: lightMode }, p)],
                    ['hingeMechanismProp', (c, r, p) => LIB.hingeMechanismProp(c, r, { light: lightMode }, p)],
                    ['dovetailInterlockProp', (c, r, p) => LIB.dovetailInterlockProp(c, r, { light: lightMode }, p)],
                    ['receiptSlipProp', (c, r, p) => LIB.receiptSlipProp(c, r, { light: lightMode })],
                    ['priceTagProp', (c, r, p) => LIB.priceTagProp(c, r, { light: lightMode })],
                    ['documentDossierProp', (c, r, p) => LIB.documentDossierProp(c, r, { light: lightMode })],
                    ['evidenceTapeProp', (c, r, p) => LIB.evidenceTapeProp(c, r, { light: lightMode })],
                    ['flatpackWorkbenchStage', (c, r, p) => LIB.flatpackWorkbenchStage(c, r, {}, p)],
                    ['creaseMacroStage', (c, r, p) => LIB.creaseMacroStage(c, r, {}, p)],
                    ['missingStepComparative', (c, r, p) => LIB.missingStepComparative(c, r, {}, p)],
                    ['explodedAssemblyView', (c, r, p) => LIB.explodedAssemblyView(c, r, {}, p)],
                    ['orthographicDetailInsert', (c, r, p) => LIB.orthographicDetailInsert(c, r, {}, p)],
                    ['materialTransformationStrip', (c, r, p) => LIB.materialTransformationStrip(c, r, {}, p)],
                    ['internalCutawayXray', (c, r, p) => LIB.internalCutawayXray(c, r, {}, p)],
                    ['matchedSpecimenDelta', (c, r, p) => LIB.matchedSpecimenDelta(c, r, {}, p)],
                    ['matchedSpecimensCard', (c, r, p) => LIB.matchedSpecimensCard(c, r, {}, p)],
                    ['pairedValuationLedger', (c, r, p) => LIB.pairedValuationLedger(c, r, {}, p)],
                    ['baselineDeltaStrip', (c, r, p) => LIB.baselineDeltaStrip(c, r, {}, p)],
                    ['threeConditionMatrix', (c, r, p) => LIB.threeConditionMatrix(c, r, {}, p)],
                    ['rankedMarkerRail', (c, r, p) => LIB.rankedMarkerRail(c, r, {}, p)],
                    ['dualTrackChronoRuler', (c, r, p) => LIB.dualTrackChronoRuler(c, r, {}, p)],
                    ['purePlacementStudy', (c, r, p) => LIB.purePlacementStudy(c, r, {}, p)],
                    ['annotatedMacroSeam', (c, r, p) => LIB.annotatedMacroSeam(c, r, {}, p)],
                    ['researchSourceCrop', (c, r, p) => LIB.researchSourceCrop(c, r, {}, p)],
                    ['artifactIdTag', (c, r, p) => LIB.artifactIdTag(c, r, { note: 'Specimen verified.' })],
                    ['stampedBomLedger', (c, r, p) => LIB.stampedBomLedger(c, r, {}, p)],
                    ['layeredMechanismSchematic', (c, r, p) => LIB.layeredMechanismSchematic(c, r, {}, p)],
                    ['dualVariantComparison', (c, r, p) => LIB.dualVariantComparison(c, r, {}, p)],
                    ['slideRegistrationStudy', (c, r, p) => LIB.slideRegistrationStudy(c, r, {}, p)],
                    ['camLockDowelSnapStudy', (c, r, p) => LIB.camLockDowelSnapStudy(c, r, {}, p)],
                    ['hingeDisplacementStudy', (c, r, p) => LIB.hingeDisplacementStudy(c, r, {}, p)],
                    ['scoreCreaseFoldStudy', (c, r, p) => LIB.scoreCreaseFoldStudy(c, r, {}, p)],
                    ['staggeredParsingStudy', (c, r, p) => LIB.staggeredParsingStudy(c, r, {}, p)],
                    ['physicalStepCounterStudy', (c, r, p) => LIB.physicalStepCounterStudy(c, r, {}, p)],
                    ['incompleteStopGapStudy', (c, r, p) => LIB.incompleteStopGapStudy(c, r, {}, p)],
                    ['silhouetteSurplusStudy', (c, r, p) => LIB.silhouetteSurplusStudy(c, r, {}, p)],
                    ['holdDetailIsolationStudy', (c, r, p) => LIB.holdDetailIsolationStudy(c, r, {}, p)],
                    ['orthogonalClearanceBypass', (c, r, p) => LIB.orthogonalClearanceBypass(c, r, {}, p)],
                    ['branchMergeBifurcation', (c, r, p) => LIB.branchMergeBifurcation(c, r, {}, p)],
                    ['parallelAlignmentRails', (c, r, p) => LIB.parallelAlignmentRails(c, r, {}, p)],
                    ['persistentSilhouetteTransfer', (c, r, p) => LIB.persistentSilhouetteTransfer(c, r, {}, p)],
                    ['endpointContactAcknowledge', (c, r, p) => LIB.endpointContactAcknowledge(c, r, {}, p)],
                    ['minimalDirectHairlineLink', (c, r, p) => LIB.minimalDirectHairlineLink(c, r, {}, p)],
                    ['crossDomainHandoff', (c, r, p) => LIB.crossDomainHandoff(c, r, {}, p)],
                    ['cognitiveHardCut', (c, r, p) => LIB.cognitiveHardCut(c, r, {}, p)],
                    ['shapeMatchCut', (c, r, p) => LIB.shapeMatchCut(c, r, {}, p)],
                    ['cutOnAction', (c, r, p) => LIB.cutOnAction(c, r, {}, p)],
                    ['macroInsertCut', (c, r, p) => LIB.macroInsertCut(c, r, {}, p)],
                    ['directionCarryCut', (c, r, p) => LIB.directionCarryCut(c, r, {}, p)],
                    ['mechanicalEvidenceShutter', (c, r, p) => LIB.mechanicalEvidenceShutter(c, r, {}, p)],
                    ['planarCoaxialPush', (c, r, p) => LIB.planarCoaxialPush(c, r, {}, p)],
                    ['shortMaskedOverlap', (c, r, p) => LIB.shortMaskedOverlap(c, r, {}, p)],
                    ['asymmetricTwoLineCaptionBeat', (c, r, p) => LIB.asymmetricTwoLineCaptionBeat(c, r, { light: lightMode }, p)],
                    ['microSpacingHeroCaption', (c, r, p) => LIB.microSpacingHeroCaption(c, r, { light: lightMode }, p)],
                    ['cutVsBaselineMaskCompare', (c, r, p) => LIB.cutVsBaselineMaskCompare(c, r, { light: lightMode }, p)],
                    ['scaleSnapCaptionBeat', (c, r, p) => LIB.scaleSnapCaptionBeat(c, r, { light: lightMode }, p)],
                    ['signalMarkerCaptionBeat', (c, r, p) => LIB.signalMarkerCaptionBeat(c, r, { light: lightMode }, p)],
                    ['paperInversionCaptionBeat', (c, r, p) => LIB.paperInversionCaptionBeat(c, r, { light: lightMode }, p)],
                    ['twoThoughtRevealCaption', (c, r, p) => LIB.twoThoughtRevealCaption(c, r, { light: lightMode }, p)],
                    ['baselineNudgeRuleCaption', (c, r, p) => LIB.baselineNudgeRuleCaption(c, r, { light: lightMode }, p)],
                    ['typeToObjectMatchCut', (c, r, p) => LIB.typeToObjectMatchCut(c, r, {}, p)],
                    ['boxStudyVideoProof', (c, r, p) => LIB.boxStudyVideoProof(c, r, {}, p)],
                    ['origamiFoldVideoProof', (c, r, p) => LIB.origamiFoldVideoProof(c, r, {}, p)],
                    ['unfinishedJointVideoProof', (c, r, p) => LIB.unfinishedJointVideoProof(c, r, {}, p)],
                    ['heidelbergPressVideoProof', (c, r, p) => LIB.heidelbergPressVideoProof(c, r, {}, p)],
                  ];
                  const canvas = document.createElement('canvas');
                  const c = canvas.getContext('2d', { willReadFrequently: true });
                  canvas.width = 1080;
                  canvas.height = specs.length * 360;
                  c.fillStyle = lightMode ? LIB.PAL.paper : LIB.PAL.ink;
                  c.fillRect(0, 0, canvas.width, canvas.height);
                  const sb = { x: 72, y: 48, w: 936, h: 292 };
                  for (let i = 0; i < specs.length; i++) {
                    const [name, fn] = specs[i];
                    const y = i * 360;
                    const scratch = document.createElement('canvas');
                    scratch.width = 1080;
                    scratch.height = 360;
                    const sc = scratch.getContext('2d', { willReadFrequently: true });
                    fn(sc, sb, 1);
                    const cp = sc.getImageData(sb.x, sb.y, sb.w, sb.h).data;
                    sc.clearRect(sb.x, sb.y, sb.w, sb.h); fn(sc, sb, 0.35);
                    const mid = sc.getImageData(sb.x, sb.y, sb.w, sb.h).data;
                    sc.clearRect(sb.x, sb.y, sb.w, sb.h); fn(sc, sb, 1);
                    const rp = sc.getImageData(sb.x, sb.y, sb.w, sb.h).data;
                    if (!cp.every((px, idx) => Math.abs(px - rp[idx]) <= 1)) throw Error('ECHO ' + name + ' replay mismatch');
                    if (['routedConnector', 'attentionWeighting', 'splitFlapCounter', 'loopExit',
                         'slideRegistrationStudy', 'crossDomainHandoff', 'mechanicalEvidenceShutter',
                         'signalMarkerCaptionBeat', 'boxStudyVideoProof'].includes(name)) {
                      if (cp.every((px, idx) => Math.abs(px - mid[idx]) <= 1)) throw Error('ECHO ' + name + ' missing midpoint change');
                    }
                    c.fillStyle = lightMode ? LIB.PAL.paperText : LIB.PAL.ivory;
                    c.font = '500 20px ' + LIB.FONT.mono;
                    c.fillText(name, 72, y + 32);
                    const b = { x: 72, y: y + 48, w: 936, h: 292 };
                    c.clearRect(b.x, b.y, b.w, b.h);
                    fn(c, b, 1);
                  }
                  c.globalCompositeOperation = 'destination-over';
                  c.fillStyle = lightMode ? LIB.PAL.paper : LIB.PAL.ink;
                  c.fillRect(0, 0, canvas.width, canvas.height);
                  return { names: specs.map(([n]) => n), image: canvas.toDataURL('image/png') };
                }""", light_mode)
                (output / f"echo-{mode_name}.png").write_bytes(base64.b64decode(gallery["image"].split(",")[1]))
                echo_widgets = gallery["names"]

            echo_props = await page.evaluate("""async () => {
              const LIB = await import('/echo-engine/core/library.js');
              const props = [
                ['phoneProp', () => LIB.createPhoneProp({ status: 'unread' })],
                ['brainProp', () => LIB.createBrainProp({ cueState: 'recur' })],
                ['clockProp', () => LIB.createClockProp({ minutes: 47 })],
                ['paperKitProp', () => LIB.createPaperKitProp()],
                ['stampProp', () => LIB.createStampProp({ progress: 1 })],
                ['magnifierProp', () => LIB.createMagnifierProp({ x: 0.2, y: 0.1 })],
                ['notificationLightProp', () => LIB.createNotificationLightProp({ active: true })],
              ];
              return props.map(([name, mk]) => {
                const canvas = document.createElement('canvas');
                canvas.width = canvas.height = 320;
                const ctx = canvas.getContext('2d');
                mk()(ctx, {x: 0, y: 0, w: 320, h: 320});
                const pixels = ctx.getImageData(0, 0, 320, 320).data;
                if (!pixels.some((v, i) => i % 4 === 3 && v > 0)) throw Error('Empty 2D prop: ' + name);
                return name;
              });
            }""")
            report["echo"] = {
                "projects": echo_projects,
                "cue_frames": echo_cue_proof,
                "components": echo_props + echo_widgets,
            }

            assert not errors, errors
            await browser.close()
        assert len(report["minimalism"]["components"]) == 28
        assert len(report["neubrutalism"]["components"]) == 27
        assert len(report["echo"]["components"]) == 99
        assert len(set.intersection(*(set(entry["components"]) for entry in [report["minimalism"], report["neubrutalism"]]))) == 18
        (output / "report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
        print("PASS: 28 Minimalism, 27 Neubrutalism, and 99 ECHO fixtures, light/dark themes, and showcase cue frames")
    finally:
        server.shutdown()


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--out", type=Path, help="Directory for generated library proof artifacts")
    args = cli.parse_args()
    asyncio.run(main(args.out))
