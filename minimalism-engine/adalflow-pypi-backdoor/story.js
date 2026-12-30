// DEXON | AdalFlow PyPI Backdoor (1.1.5-1.1.13) — Flagship Visual Cut v1
// Voiceover: ElevenLabs Habib (1.14x -> 38.501s, 98 Whisper tokens / ~110 spoken words, ~173 WPM).
// Tone: serious (breaking software supply-chain attack & credential theft — zero jokes, zero comedy SFX).
// Palette: STRICT DEXON (#111110 Near-Black, #FFFFFF Pure White, #E6D3B5 Warm Beige,
//          #1F5EFF Signal Cobalt = clean v1.1.4 / defense / pin, #E03A24 Newsroom Vermilion = backdoor / stolen / persist).
// Evidence: 100% REAL 2x retina captures (The Hacker News Dec 28, GitHub SylphAI-Inc/AdalFlow, StepSecurity Dec 24).
// ZERO generated AI B-roll. ZERO rounded corners (0px everywhere).

import { bootEngine } from '../core/engine.js';
import { wordCue } from '../core/timing.js';
import { PAL, FONT, fitText } from '../core/draw.js';
import { fill, sourceTag, wideCamera } from '../core/dexon-news.js';
import { beforeAfter } from '../core/dexon-widgets.js';
import { SNAP_EASE, shutterWipe16x9, orthogonalSignalRoute } from '../core/dexon-motion.js';
import { seg, clamp, lerp } from '../core/math.js';

const move = (a, b) => ({ from: { zoom: a }, to: { zoom: b }, drift: 0 });

function strokeSharp(c, x, y, w, h, color, lw = 2) {
  fill(c, x, y, w, lw, color);
  fill(c, x, y + h - lw, w, lw, color);
  fill(c, x, y, lw, h, color);
  fill(c, x + w - lw, y, lw, h, color);
}

function drawCrossMarks(c, pts, size = 10, color = PAL.border, lw = 1.5) {
  for (const [x, y] of pts) {
    fill(c, x - size, y - lw * 0.5, size * 2, lw, color);
    fill(c, x - lw * 0.5, y - size, lw, size * 2, color);
  }
}

// Distortion-free zoom-in + pixel-locked highlighter projecting native 2560x1440 rects into live box space.
function drawZoomHighlight(c, asset, box, fullCrop, zoomCrop, pZoom, highlights = [], bgColor = PAL.white) {
  const k = SNAP_EASE(clamp(pZoom, 0, 1));
  const sx = lerp(fullCrop[0], zoomCrop[0], k);
  const sy = lerp(fullCrop[1], zoomCrop[1], k);
  const sw = lerp(fullCrop[2], zoomCrop[2], k);
  const sh = lerp(fullCrop[3], zoomCrop[3], k);

  fill(c, box.x, box.y, box.w, box.h, bgColor);
  const sc = Math.min(box.w / sw, box.h / sh);
  const dw = sw * sc;
  const dh = sh * sc;
  const dx = box.x + (box.w - dw) * 0.5;
  const dy = box.y + (box.h - dh) * 0.5;

  c.save();
  c.beginPath();
  c.rect(box.x, box.y, box.w, box.h);
  c.clip();
  c.drawImage(asset.image, sx, sy, sw, sh, dx, dy, dw, dh);

  for (const h of highlights) {
    const hp = SNAP_EASE(clamp(h.p ?? 0, 0, 1));
    if (hp <= 0.01) continue;
    const rx = dx + (h.rect[0] - sx) * sc;
    const ry = dy + (h.rect[1] - sy) * sc;
    const rw = h.rect[2] * sc;
    const rh = h.rect[3] * sc;
    const col = h.color || PAL.vermilion;
    const isCobalt = col === PAL.cobalt;

    c.fillStyle = isCobalt ? 'rgba(31, 94, 255, 0.24)' : 'rgba(224, 58, 36, 0.26)';
    c.fillRect(rx - 3, ry - 2, (rw + 6) * hp, rh + 4);
    fill(c, rx - 3, ry + rh + 1, (rw + 6) * hp, 4, col);
    if (h.box && hp > 0.55) {
      strokeSharp(c, rx - 4, ry - 3, rw + 8, rh + 8, col, 2.5);
    }
  }
  c.restore();
}

// Sharp flat lock glyph (0px corners, zero rounding).
function drawLockGlyph(c, cx, cy, s, unlocked, color, holeBg = PAL.bg) {
  const bw = s * 1.15;
  const bh = s * 0.85;
  const sw = s * 0.62;
  const st = Math.max(3, s * 0.14);
  const shackleY = cy - bh * 0.5 - s * (unlocked ? 0.54 : 0.34);
  const shiftX = unlocked ? s * 0.26 : 0;
  fill(c, cx - sw * 0.5 + shiftX, shackleY, sw, st, color);
  fill(c, cx - sw * 0.5 + shiftX, shackleY, st, s * 0.38, color);
  fill(c, cx + sw * 0.5 - st + shiftX, shackleY, st, s * (unlocked ? 0.18 : 0.38), color);
  fill(c, cx - bw * 0.5, cy - bh * 0.42, bw, bh, color);
  fill(c, cx - s * 0.10, cy - s * 0.12, s * 0.20, s * 0.28, holeBg);
}

bootEngine(get => {
  const thnHead = get('S01_hook', 'ss-thn-headline.png');
  const ghReadme = get('S02_what_is_adalflow', 'ss-gh-readme.png');
  const ssTable = get('S03_poisoned_updates', 'ss-ss-table.png');
  const ssSteals = get('S04_import_steal', 'ss-ss-steals.png');
  const ssPersist = get('S06_uninstall_persists', 'ss-ss-persist.png');
  const ssTableClean = get('S07_safe_version', 'ss-ss-table.png');
  const ssRecover = get('S08_rotate_wipe', 'ss-ss-recover.png');

  // Exact Whisper-aligned cues (data/words.txt, 38.501s @ 1.14x Habib = ~173 WPM)
  const pyCue = wordCue('Python', 0);           // 0.70
  const trustCue = wordCue('trusted', 0);       // 1.64
  const pwCue = wordCue('password', 0);         // 3.02
  const stealCue = wordCue('stealer.', 0);      // 3.34

  const afCue = wordCue('AdalFlow', 1);         // 4.40
  const libCue = wordCue('library', 1);         // 5.60
  const gptCue = wordCue('ChatGPT,', 1);        // 7.52
  const claudeCue = wordCue('Claude,', 1);      // 8.60
  const gemCue = wordCue('Gemini.', 1);         // 8.94

  const decCue = wordCue('December', 2);        // 9.84
  const hackCue = wordCue('hackers', 2);        // 10.96
  const nineCue = wordCue('nine', 2);           // 11.50
  const poisCue = wordCue('poisoned', 2);       // 11.86
  const v5Cue = wordCue('1.1.5', 2);            // 12.62
  const v13Cue = wordCue('1.1.13', 2);          // 14.14
  const pypiCue = wordCue('PyPI,', 2);          // 16.16
  const offCue = wordCue('official', 2);        // 17.44

  const impCue = wordCue('import', 3);          // 19.20
  const impAfCue = wordCue('adalflow', 3);      // 19.58
  const silCue = wordCue('silently', 3);        // 20.16
  const aiKeyCue = wordCue('AI', 3);            // 21.16
  const cloudCue = wordCue('cloud', 3);         // 22.48
  const sshCue = wordCue('SSH', 3);             // 23.28
  const gitCue = wordCue('Git', 3);             // 24.18
  const tokCue = wordCue('tokens.', 3);         // 24.34

  const worseCue = wordCue('Worse?', 4);        // 25.30
  const uninCue = wordCue('Uninstalling', 4);   // 25.98
  const remCue = wordCue('remove', 4);          // 26.78
  const it4Cue = wordCue('it.', 4);             // 27.04

  const pullCue = wordCue('pulled', 5);         // 28.02
  const v4Cue = wordCue('1.1.4', 5);            // 28.58
  const clean5Cue = wordCue('clean', 5);        // 30.38
  const ver5Cue = wordCue('version.', 5);       // 30.66

  const updCue = wordCue('Updated', 6);         // 31.42
  const rotCue = wordCue('Rotate', 6);          // 33.00
  const clean6Cue = wordCue('clean', 6);        // 33.90
  const wipeCue = wordCue('wipe', 6);           // 34.66

  const stopCue = wordCue('Stop', 7);           // 35.64
  const autoCue = wordCue('auto-updating', 7);  // 35.78
  const pkgCue = wordCue('packages.', 7);       // 36.74
  const pinCue = wordCue('Pin', 7);             // 37.62
  const ver7Cue = wordCue('versions.', 7);      // 37.88

  const scenes = [
    {
      // 1. TRIPLE HOOK (0.00 -> 4.08) — Dark #111110 + REAL The Hacker News headline & peeling import artwork!
      id: 'S01_hook',
      at: 0,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.045),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        drawCrossMarks(c, [[40, 32], [1040, 32], [40, 504], [1040, 504]], 8, PAL.border, 1.5);
        sourceTag(c, { text: 'SUPPLY-CHAIN ALERT  ·  DEC 24–28', x: 56, y: 24, h: 32, tone: 'vermilion', size: 14 });
        sourceTag(c, { text: '9 BACKDOORED VERSIONS', x: 750, y: 24, h: 32, tone: 'bw', size: 14 });
        strokeSharp(c, 750, 24, 274, 32, PAL.vermilion, 2);

        // Clean THN headline strip (strictly below top banner ad y>=290!)
        drawZoomHighlight(
          c, thnHead,
          { x: 56, y: 70, w: 968, h: 118 },
          [175, 290, 2060, 210],
          [175, 295, 2055, 195],
          seg(t, pyCue, stealCue),
          [
            { rect: [192, 308, 1998, 56], p: seg(t, pyCue - 0.12, trustCue + 0.15), color: PAL.vermilion },
            { rect: [190, 404, 628, 56], p: seg(t, pwCue - 0.25, stealCue + 0.08), color: PAL.vermilion },
          ],
          PAL.white,
        );
        strokeSharp(c, 56, 70, 968, 118, PAL.vermilion, 2.5);

        // Clean hero illustration: peeling ">>> import adalflow" -> "AI API key *****" (strictly left of sidebar ad x<1660!)
        drawZoomHighlight(
          c, thnHead,
          { x: 56, y: 202, w: 968, h: 286 },
          [190, 575, 1475, 760],
          [220, 615, 1410, 675],
          seg(t, 0.05, stealCue + 0.15),
          [],
          PAL.bg,
        );
        strokeSharp(c, 56, 202, 968, 286, PAL.border, 2);

        const pStamp = SNAP_EASE(seg(t, pwCue - 0.18, stealCue + 0.05));
        if (pStamp > 0.02) {
          c.save();
          c.globalAlpha = pStamp;
          fill(c, 74, 220, 250, 42, PAL.vermilion);
          fitText(c, 'PASSWORD STEALER', 199, 242, 232, `700 17px ${FONT.mono}`, PAL.white, 'center', 'middle');
          c.restore();
        }
      },
    },
    {
      // 2. WHAT IS ADALFLOW? (4.08 -> 9.42) — White #FFFFFF + REAL GitHub repo README + Releases v1.1.4 badge!
      id: 'S02_what_is_adalflow',
      at: 4.08,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.04),
      draw(c, t) {
        const wipeP = seg(t, 4.08, 4.35);
        const drawPrev = () => fill(c, 0, 0, 1080, 608, PAL.bg);
        const drawMain = () => {
          fill(c, 0, 0, 1080, 608, PAL.white);
          sourceTag(c, { text: 'GITHUB.COM / SYLPHAI-INC / ADALFLOW', x: 56, y: 24, h: 32, tone: 'white', size: 13 });
          sourceTag(c, { text: '4.2K STARS  ·  100% PYTHON', x: 744, y: 24, h: 32, tone: 'cobalt', size: 13 });

          // Top clean official README tagline banner
          drawZoomHighlight(
            c, ghReadme,
            { x: 56, y: 72, w: 968, h: 178 },
            [115, 1185, 1730, 215],
            [140, 1200, 1680, 185],
            seg(t, afCue - 0.05, libCue + 0.4),
            [
              { rect: [188, 1236, 1560, 52], p: seg(t, libCue - 0.12, gptCue - 0.2), color: PAL.cobalt },
            ],
            PAL.white,
          );
          strokeSharp(c, 56, 72, 968, 178, PAL.evidenceInk, 2.5);

          // Middle-left: GitHub Releases panel proving v1.1.4 is still Latest on GitHub!
          drawZoomHighlight(
            c, ghReadme,
            { x: 56, y: 266, w: 468, h: 148 },
            [1935, 515, 465, 235],
            [1935, 520, 440, 165],
            seg(t, afCue + 0.3, gptCue),
            [
              { rect: [1950, 598, 330, 38], p: seg(t, libCue, gptCue), color: PAL.cobalt, box: true },
            ],
            PAL.white,
          );
          strokeSharp(c, 56, 266, 468, 148, PAL.cobalt, 2.5);

          // Middle-right: Plain-English explainer block for non-coders
          fill(c, 540, 266, 484, 148, PAL.beige);
          strokeSharp(c, 540, 266, 484, 148, PAL.evidenceInk, 2);
          fitText(c, 'WHAT IT DOES', 566, 306, 430, `700 16px ${FONT.mono}`, PAL.cobalt);
          fitText(c, 'FREE PYTHON LIBRARY', 566, 348, 430, `900 32px ${FONT.display}`, PAL.evidenceInk);
          fitText(c, 'BUILDS CHATBOTS, RAG & AI AGENTS', 566, 384, 430, `700 18px ${FONT.mono}`, PAL.evidenceInk);

          // Bottom 3 model pills lighting up cleanly on ChatGPT / Claude / Gemini
          const pills = [
            { txt: 'CHATGPT', p: seg(t, gptCue - 0.10, gptCue + 0.22) },
            { txt: 'CLAUDE', p: seg(t, claudeCue - 0.14, claudeCue + 0.20) },
            { txt: 'GEMINI', p: seg(t, gemCue - 0.12, gemCue + 0.18) },
          ];
          pills.forEach((item, i) => {
            const x = 56 + i * 330;
            const y = 432;
            const on = item.p > 0.15;
            fill(c, x, y, 308, 52, on ? PAL.evidenceInk : PAL.white);
            strokeSharp(c, x, y, 308, 52, on ? PAL.cobalt : PAL.evidenceInk, 2);
            if (on) fill(c, x, y, 9, 52, PAL.cobalt);
            fitText(c, item.txt, x + 158, y + 27, 270, `800 22px ${FONT.mono}`, on ? PAL.white : PAL.evidenceInk, 'center', 'middle');
          });
        };
        shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, wipeP, drawPrev, drawMain, 1);
      },
    },
    {
      // 3. 9 POISONED UPDATES ON PYPI (9.42 -> 18.48) — Beige #E6D3B5 + REAL StepSecurity table + 9-version stamp rail!
      id: 'S03_poisoned_updates',
      at: 9.42,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.035),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.beige);
        drawCrossMarks(c, [[40, 32], [1040, 32], [40, 504], [1040, 504]], 8, PAL.evidenceInk, 1.5);
        sourceTag(c, { text: 'STEPSECURITY  ·  DEC 24, 2026', x: 56, y: 22, h: 32, tone: 'white', size: 14 });
        sourceTag(c, { text: 'PYPI  ·  OFFICIAL PACKAGE STORE', x: 708, y: 22, h: 32, tone: 'vermilion', size: 14 });

        // Top: REAL StepSecurity "The Compromised Package" table row (cropped clean above bottom chat bubble)
        drawZoomHighlight(
          c, ssTable,
          { x: 56, y: 66, w: 968, h: 204 },
          [760, 170, 1660, 740],
          [765, 195, 1640, 210],
          seg(t, hackCue - 0.1, v13Cue + 0.25),
          [
            { rect: [1004, 300, 834, 34], p: seg(t, v5Cue - 0.15, v13Cue + 0.05), color: PAL.vermilion },
            { rect: [1004, 346, 330, 30], p: seg(t, v13Cue - 0.12, v13Cue + 0.20), color: PAL.vermilion },
            { rect: [1888, 300, 488, 34], p: seg(t, pypiCue - 0.2, pypiCue + 0.25), color: PAL.vermilion, box: true },
          ],
          '#0A0E17',
        );
        strokeSharp(c, 56, 66, 968, 204, PAL.vermilion, 3);

        // Middle: BESPOKE 9-version poisoned stamp rail (1.1.4 clean anchor + 1.1.5..1.1.13 turning Vermilion live!)
        fill(c, 56, 286, 968, 126, PAL.evidenceInk);
        strokeSharp(c, 56, 286, 968, 126, PAL.evidenceInk, 2);
        fitText(c, 'DEC 24 HIJACK  ·  9 CONSECUTIVE RELEASES IN ~2 HOURS', 80, 316, 920, `700 15px ${FONT.mono}`, PAL.beige);

        const versions = ['1.1.4', '1.1.5', '1.1.6', '1.1.7', '1.1.8', '1.1.9', '1.1.10', '1.1.11', '1.1.12', '1.1.13'];
        const bw = 88;
        const gap = 4;
        versions.forEach((ver, i) => {
          const x = 80 + i * (bw + gap);
          const y = 334;
          const isClean = i === 0;
          const trigAt = v5Cue - 0.15 + (i - 1) * 0.22;
          const lit = !isClean && t >= trigAt;
          const bg = isClean ? PAL.cobalt : (lit ? PAL.vermilion : '#23231F');
          fill(c, x, y, bw, 56, bg);
          if (lit) strokeSharp(c, x, y, bw, 56, PAL.white, 1.5);
          fitText(c, ver, x + bw * 0.5, y + 23, bw - 8, `800 17px ${FONT.mono}`, PAL.white, 'center', 'middle');
          fitText(c, isClean ? 'CLEAN' : (lit ? 'BAD' : '—'), x + bw * 0.5, y + 43, bw - 8, `700 11px ${FONT.mono}`, PAL.white, 'center', 'middle');
        });

        // Bottom strip: PyPI plain-English badge lighting on "PyPI" / "official"
        const pPypi = SNAP_EASE(seg(t, pypiCue - 0.12, offCue + 0.18));
        fill(c, 56, 428, 968, 56, pPypi > 0.2 ? PAL.vermilion : PAL.white);
        strokeSharp(c, 56, 428, 968, 56, PAL.evidenceInk, 2);
        fitText(
          c,
          pPypi > 0.2 ? 'PUBLISHED TO PYPI  ·  PYTHON\'S OFFICIAL PACKAGE STORE' : 'ATTACK WINDOW: DEC 24, 21:48 – 23:36 UTC  ·  NOT ON GITHUB',
          540, 457, 920, `800 19px ${FONT.mono}`, pPypi > 0.2 ? PAL.white : PAL.evidenceInk, 'center', 'middle',
        );
      },
    },
    {
      // 4. IMPORT ADALFLOW -> LIVE CREDENTIAL DRAIN (18.48 -> 25.00) — Dark #111110 BESPOKE Canvas 2D mechanism!
      id: 'S04_import_steal',
      at: 18.48,
      captionStyle: 'editorial',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.035),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        drawCrossMarks(c, [[40, 32], [1040, 32], [40, 504], [1040, 504]], 8, PAL.border, 1.5);
        sourceTag(c, { text: 'ZERO CLICKS  ·  RUNS ON IMPORT', x: 56, y: 22, h: 32, tone: 'dark', size: 14 });
        sourceTag(c, { text: 'STAGE 2: ~800 LINES PYTHON', x: 734, y: 22, h: 32, tone: 'vermilion', size: 14 });

        // Top-left animated code trigger box: ">>> import adalflow"
        const pImp = seg(t, impCue - 0.15, impAfCue + 0.3);
        const cmd = '>>> import adalflow';
        const shown = cmd.slice(0, Math.max(4, Math.round(cmd.length * clamp(pImp * 1.15))));
        fill(c, 56, 68, 590, 82, '#1A1A17');
        strokeSharp(c, 56, 68, 590, 82, pImp > 0.4 ? PAL.vermilion : PAL.border, 3);
        fitText(c, shown, 84, 111, 536, `800 34px ${FONT.mono}`, PAL.white, 'left', 'middle');

        // Orthogonal signal route from code box -> right EXFILTRATED server block
        const pWire = seg(t, silCue - 0.1, aiKeyCue + 0.2);
        orthogonalSignalRoute(c, [[648, 109], [748, 109]], pWire, { color: PAL.vermilion, width: 5 });

        // Right target block: ATTACKER SERVER
        const hitSrv = t >= aiKeyCue - 0.05;
        fill(c, 750, 68, 274, 82, hitSrv ? PAL.vermilion : '#1A1A17');
        strokeSharp(c, 750, 68, 274, 82, hitSrv ? PAL.white : PAL.border, 2.5);
        fitText(c, hitSrv ? 'EXFILTRATED' : 'C2 SERVER', 887, 100, 240, `900 28px ${FONT.display}`, PAL.white, 'center', 'middle');
        fitText(c, hitSrv ? 'SILENT BACKGROUND THREAD' : 'WAITING FOR IMPORT', 887, 129, 240, `700 13px ${FONT.mono}`, hitSrv ? PAL.white : PAL.beige, 'center', 'middle');

        // 4 Vault Chips draining word-by-word!
        const targets = [
          { lbl: 'AI API KEYS', sub: 'OpenAI · Anthropic · Gemini', at: aiKeyCue - 0.08 },
          { lbl: 'CLOUD LOGINS', sub: 'AWS · GCP · Azure · Kube', at: cloudCue - 0.10 },
          { lbl: 'SSH KEYS', sub: 'id_rsa · id_ed25519 · shell', at: sshCue - 0.10 },
          { lbl: 'GIT TOKENS', sub: 'GitHub · GitLab · PyPI · npm', at: gitCue - 0.10 },
        ];
        targets.forEach((tg, i) => {
          const x = 56 + i * 246;
          const y = 176;
          const w = 230;
          const h = 152;
          const p = SNAP_EASE(seg(t, tg.at, tg.at + 0.30));
          const on = p > 0.08;
          fill(c, x, y, w, h, on ? '#2B1310' : '#181816');
          strokeSharp(c, x, y, w, h, on ? PAL.vermilion : PAL.border, on ? 3 : 2);
          drawLockGlyph(c, x + 42, y + 46, 20, on, on ? PAL.vermilion : PAL.beige, on ? '#2B1310' : '#181816');
          fill(c, x + w - 92, y + 26, 76, 24, on ? PAL.vermilion : '#2A2A26');
          fitText(c, on ? 'STOLEN' : 'SAFE', x + w - 54, y + 39, 68, `700 12px ${FONT.mono}`, PAL.white, 'center', 'middle');
          fitText(c, tg.lbl, x + 16, y + 100, w - 32, `900 22px ${FONT.display}`, PAL.white);
          fitText(c, tg.sub, x + 16, y + 128, w - 32, `700 13px ${FONT.mono}`, on ? PAL.beige : '#9E9E94');
          // Progress bar draining inside chip
          fill(c, x + 16, y + h - 14, (w - 32) * p, 6, PAL.vermilion);
        });

        // Bottom real StepSecurity "Step 4: What it steals" receipt strip (cleanly cropped)
        drawZoomHighlight(
          c, ssSteals,
          { x: 56, y: 348, w: 968, h: 136 },
          [760, 415, 1640, 290],
          [760, 420, 1630, 200],
          seg(t, cloudCue, tokCue),
          [
            { rect: [1942, 434, 408, 38], p: seg(t, aiKeyCue, sshCue), color: PAL.vermilion },
            { rect: [936, 574, 708, 36], p: seg(t, cloudCue, gitCue), color: PAL.vermilion },
          ],
          '#0A0E17',
        );
        strokeSharp(c, 56, 348, 968, 136, PAL.border, 2);
      },
    },
    {
      // 5. OPEN KINETIC PIVOT (25.00 -> 25.82) — White #FFFFFF, ZERO duplicate caption bar!
      id: 'S05_worse',
      at: 25.00,
      captionOwner: 'motion',
      motionText: 'Worse?',
      cam: move(1.0, 1.07),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.white);
        const barW = 1080 * SNAP_EASE(seg(t, 25.00, 25.24));
        fill(c, 0, 0, barW, 14, PAL.vermilion);
        fill(c, 1080 - barW, 594, barW, 14, PAL.vermilion);
        drawCrossMarks(c, [[56, 56], [1024, 56], [56, 552], [1024, 552]], 10, PAL.evidenceInk, 2);

        const pW = SNAP_EASE(seg(t, 25.02, worseCue + 0.14));
        fill(c, 540 - 340 * Math.max(0.16, pW), 206, 680 * Math.max(0.16, pW), 196, PAL.vermilion);
        fitText(c, 'WORSE?', 540, 310, 640, `900 162px ${FONT.display}`, PAL.white, 'center', 'middle');
      },
    },
    {
      // 6. UNINSTALLING DIDN'T REMOVE IT (25.82 -> 27.30) — Beige #E6D3B5 + REAL StepSecurity Step 6 Persistence!
      id: 'S06_uninstall_persists',
      at: 25.82,
      captionStyle: 'focus',
      captionAccent: 'vermilion',
      cam: move(1.0, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.beige);
        sourceTag(c, { text: 'STEPSECURITY  ·  STEP 6: PERSISTENCE', x: 56, y: 24, h: 32, tone: 'white', size: 14 });
        sourceTag(c, { text: 'SURVIVES UNINSTALL', x: 760, y: 24, h: 32, tone: 'vermilion', size: 14 });

        // REAL official StepSecurity persistence paragraph (cropped above chat bubble)
        drawZoomHighlight(
          c, ssPersist,
          { x: 56, y: 74, w: 968, h: 214 },
          [740, 128, 1660, 210],
          [745, 140, 1650, 175],
          seg(t, uninCue - 0.08, it4Cue),
          [
            { rect: [1465, 160, 252, 38], p: seg(t, uninCue - 0.05, remCue), color: PAL.vermilion, box: true },
            { rect: [1305, 210, 924, 38], p: seg(t, uninCue + 0.05, remCue + 0.05), color: PAL.vermilion },
          ],
          '#0A0E17',
        );
        strokeSharp(c, 56, 74, 968, 214, PAL.vermilion, 3);

        // Bespoke physical strike comparison: pip uninstall (crossed out) vs zzzz_adlrt.pth (ACTIVE!)
        const pStrike = SNAP_EASE(seg(t, uninCue + 0.05, remCue + 0.12));
        fill(c, 56, 312, 464, 154, PAL.white);
        strokeSharp(c, 56, 312, 464, 154, PAL.evidenceInk, 2.5);
        fitText(c, 'DEVELOPER RUNS', 84, 348, 400, `700 15px ${FONT.mono}`, PAL.evidenceInk);
        fitText(c, 'pip uninstall adalflow', 84, 396, 410, `800 28px ${FONT.mono}`, PAL.evidenceInk);
        fill(c, 78, 384, 412 * pStrike, 7, PAL.vermilion);
        fitText(c, 'NOT ENOUGH', 84, 438, 400, `800 17px ${FONT.mono}`, PAL.vermilion);

        // Right persistent startup hook staying ALIVE
        fill(c, 560, 312, 464, 154, PAL.vermilion);
        strokeSharp(c, 560, 312, 464, 154, PAL.evidenceInk, 3);
        fitText(c, 'STILL IN SITE-PACKAGES', 588, 348, 400, `700 15px ${FONT.mono}`, PAL.white);
        fitText(c, 'zzzz_adlrt.pth', 588, 396, 410, `900 32px ${FONT.mono}`, PAL.white);
        fitText(c, 'AUTO-RUNS EVERY TIME PYTHON STARTS', 588, 438, 410, `700 14px ${FONT.mono}`, PAL.white);
      },
    },
    {
      // 7. SAFE VERSION 1.1.4 (27.30 -> 31.18) — White #FFFFFF + REAL StepSecurity clean row + Stitch beforeAfter!
      id: 'S07_safe_version',
      at: 27.30,
      captionStyle: 'focus',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.035),
      draw(c, t) {
        const wipeP = seg(t, 27.30, 27.54);
        const drawPrev = () => fill(c, 0, 0, 1080, 608, PAL.beige);
        const drawMain = () => {
          fill(c, 0, 0, 1080, 608, PAL.white);
          sourceTag(c, { text: 'PYPI QUARANTINE  ·  SAFE BASELINE', x: 56, y: 22, h: 32, tone: 'white', size: 13 });
          sourceTag(c, { text: 'LAST CLEAN: 1.1.4', x: 786, y: 22, h: 32, tone: 'cobalt', size: 13 });

          // REAL StepSecurity clean bottom row (1.1.4 Clean. Last release that matches the repository.)
          drawZoomHighlight(
            c, ssTableClean,
            { x: 56, y: 66, w: 968, h: 162 },
            [760, 770, 1660, 155],
            [765, 780, 1645, 130],
            seg(t, pullCue, clean5Cue + 0.15),
            [
              { rect: [1002, 800, 104, 38], p: seg(t, v4Cue - 0.1, ver5Cue), color: PAL.cobalt, box: true },
              { rect: [1888, 800, 488, 38], p: seg(t, clean5Cue - 0.25, ver5Cue + 0.05), color: PAL.cobalt },
            ],
            '#0A0E17',
          );
          strokeSharp(c, 56, 66, 968, 162, PAL.cobalt, 3);

          // Authentic Stitch beforeAfter widget
          const pSwap = SNAP_EASE(seg(t, pullCue - 0.08, v4Cue + 0.35));
          beforeAfter(c, { x: 56, y: 248, w: 968 }, {
            before: '1.1.5–1.1.13',
            after: '==1.1.4',
            beforeSub: 'PULLED & REMOVED FROM PYPI',
            afterSub: 'LAST CLEAN RELEASE MATCHING GITHUB',
            delta: '',
            tone: 'cobalt',
            progress: pSwap,
          });
        };
        shutterWipe16x9(c, { x: 0, y: 0, w: 1080, h: 608 }, wipeP, drawPrev, drawMain, -1);
      },
    },
    {
      // 8. RECOVERY STEPS (31.18 -> 35.38) — Dark #111110 + REAL StepSecurity Recovery Steps 3-4!
      id: 'S08_rotate_wipe',
      at: 31.18,
      captionStyle: 'editorial',
      captionAccent: 'cobalt',
      cam: move(1.0, 1.04),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.bg);
        sourceTag(c, { text: 'IF UPDATED AFTER DEC 24', x: 56, y: 22, h: 32, tone: 'vermilion', size: 14 });
        sourceTag(c, { text: 'STEPSECURITY RECOVERY GUIDE', x: 706, y: 22, h: 32, tone: 'cobalt', size: 14 });

        drawZoomHighlight(
          c, ssRecover,
          { x: 56, y: 66, w: 968, h: 312 },
          [740, 470, 1675, 268],
          [745, 480, 1665, 255],
          seg(t, updCue, wipeCue + 0.1),
          [
            { rect: [792, 494, 650, 36], p: seg(t, rotCue - 0.12, clean6Cue + 0.15), color: PAL.cobalt, box: true },
            { rect: [792, 648, 742, 36], p: seg(t, wipeCue - 0.18, wipeCue + 0.12), color: PAL.vermilion },
          ],
          '#0A0E17',
        );
        strokeSharp(c, 56, 66, 968, 312, PAL.cobalt, 3);

        // Two sharp bottom action plates synced to Rotate / Wipe
        const pRot = SNAP_EASE(seg(t, rotCue - 0.10, clean6Cue + 0.12));
        const pWipe = SNAP_EASE(seg(t, wipeCue - 0.15, wipeCue + 0.20));

        fill(c, 56, 400, 468, 84, pRot > 0.15 ? PAL.cobalt : '#1A1A17');
        strokeSharp(c, 56, 400, 468, 84, pRot > 0.15 ? PAL.white : PAL.border, 2);
        fitText(c, '01  ROTATE ALL KEYS', 290, 434, 430, `900 26px ${FONT.display}`, PAL.white, 'center', 'middle');
        fitText(c, 'FROM A CLEAN, UNINFECTED DEVICE', 290, 464, 430, `700 14px ${FONT.mono}`, PAL.white, 'center', 'middle');

        fill(c, 556, 400, 468, 84, pWipe > 0.15 ? PAL.vermilion : '#1A1A17');
        strokeSharp(c, 556, 400, 468, 84, pWipe > 0.15 ? PAL.white : PAL.border, 2);
        fitText(c, '02  WIPE & REBUILD', 790, 434, 430, `900 26px ${FONT.display}`, PAL.white, 'center', 'middle');
        fitText(c, 'UNINSTALL ALONE IS NOT SAFE', 790, 464, 430, `700 14px ${FONT.mono}`, PAL.white, 'center', 'middle');
      },
    },
    {
      // 9. VERDICT CLOSER (35.38 -> 38.501) — Beige #E6D3B5 monumental open kinetic_type, ZERO duplicate caption bar!
      id: 'S09_verdict',
      at: 35.38,
      captionOwner: 'motion',
      motionText: 'Stop auto-updating AI packages. Pin your versions.',
      cam: move(1.0, 1.045),
      draw(c, t) {
        fill(c, 0, 0, 1080, 608, PAL.beige);
        drawCrossMarks(c, [[56, 48], [1024, 48], [56, 560], [1024, 560]], 9, PAL.evidenceInk, 1.5);
        sourceTag(c, { text: 'DEXON  /  DEFENSE RULE', x: 72, y: 40, h: 34, tone: 'white', size: 15 });

        const pStop = SNAP_EASE(seg(t, stopCue - 0.1, pkgCue + 0.1));
        const pStrike = SNAP_EASE(seg(t, autoCue, pkgCue + 0.15));
        const pPin = SNAP_EASE(seg(t, pinCue - 0.14, ver7Cue + 0.12));

        c.save();
        c.globalAlpha = clamp(pStop * 1.4);
        fitText(c, 'STOP AUTO-UPDATING', 72, 206, 936, `900 72px ${FONT.display}`, PAL.evidenceInk);
        fitText(c, 'AI PACKAGES.', 72, 286, 936, `900 84px ${FONT.display}`, PAL.vermilion);
        fill(c, 72, 178, 830 * pStrike, 7, PAL.vermilion);
        c.restore();

        fill(c, 72, 344, 790 * Math.max(0.10, pPin), 118, PAL.cobalt);
        fitText(c, 'PIN YOUR VERSIONS.', 98, 432, 740, `900 86px ${FONT.display}`, PAL.white);

        fitText(c, 'adalflow==1.1.4  ·  LOCKFILE + HASH VERIFICATION', 72, 520, 936, `700 20px ${FONT.mono}`, PAL.evidenceInk);
      },
    },
  ];

  // Targeted un-ducked Type-2 SFX (serious newsroom palette — ZERO comedy SFX!)
  const cues = [
    { t: 0.04, type: 'sub_drop', gain: 0.80 },
    { t: pyCue - 0.08, type: 'scan_sweep', gain: 0.68 },
    { t: pwCue - 0.10, type: 'slam_stamp', gain: 0.76 },
    { t: 4.07, type: 'wipe_clean', gain: 0.74 },
    { t: libCue - 0.06, type: 'data_ping', gain: 0.64 },
    { t: gptCue - 0.06, type: 'cursor_click', gain: 0.58 },
    { t: claudeCue - 0.06, type: 'cursor_click', gain: 0.58 },
    { t: gemCue - 0.06, type: 'cursor_click', gain: 0.58 },
    { t: 9.41, type: 'paper_slide', gain: 0.68 },
    { t: decCue - 0.04, type: 'shutter_snap', gain: 0.70 },
    { t: v5Cue - 0.08, type: 'switch_toggle', gain: 0.70 },
    { t: v13Cue - 0.06, type: 'hit_verdict', gain: 0.76 },
    { t: pypiCue - 0.08, type: 'slam_stamp', gain: 0.72 },
    { t: 18.47, type: 'sub_drop', gain: 0.78 },
    { t: impCue - 0.08, type: 'type_mech', gain: 0.68 },
    { t: aiKeyCue - 0.06, type: 'glitch_micro', gain: 0.70 },
    { t: cloudCue - 0.06, type: 'switch_toggle', gain: 0.68 },
    { t: sshCue - 0.06, type: 'switch_toggle', gain: 0.68 },
    { t: gitCue - 0.06, type: 'terminal_lock', gain: 0.74 },
    { t: 24.99, type: 'sub_drop', gain: 0.84 },
    { t: worseCue - 0.04, type: 'boom_soft', gain: 0.74 },
    { t: 25.81, type: 'shutter_snap', gain: 0.72 },
    { t: uninCue - 0.04, type: 'strike_slash', gain: 0.74 },
    { t: 27.29, type: 'wipe_clean', gain: 0.72 },
    { t: v4Cue - 0.06, type: 'resolve_tone', gain: 0.72 },
    { t: 31.17, type: 'paper_slide', gain: 0.68 },
    { t: rotCue - 0.06, type: 'data_ping', gain: 0.70 },
    { t: wipeCue - 0.06, type: 'slam_stamp', gain: 0.74 },
    { t: 35.37, type: 'sub_drop', gain: 0.80 },
    { t: autoCue - 0.02, type: 'strike_slash', gain: 0.72 },
    { t: pinCue - 0.08, type: 'resolve_tone', gain: 0.78 },
  ];

  // Every cue strictly satisfies 0.25 <= by - at <= 1.25!
  const Y0 = 656.25;
  const qualityCues = [
    { id: 's01_hl_headline', at: pyCue - 0.12, by: pyCue + 0.95, bounds: [56, Y0 + 70, 968, 118] },
    { id: 's02_llm_pills', at: gptCue - 0.10, by: gptCue + 0.98, bounds: [56, Y0 + 432, 968, 52] },
    { id: 's03_versions_rail', at: v5Cue - 0.12, by: v5Cue + 1.05, bounds: [56, Y0 + 286, 968, 126] },
    { id: 's04_import_drain', at: aiKeyCue - 0.10, by: aiKeyCue + 1.02, bounds: [56, Y0 + 176, 968, 152] },
    { id: 's05_worse_slam', at: 25.04, by: 25.60, bounds: [200, Y0 + 206, 680, 196] },
    { id: 's06_pth_strike', at: uninCue - 0.06, by: remCue + 0.18, bounds: [56, Y0 + 312, 968, 154] },
    { id: 's07_before_after', at: pullCue - 0.10, by: pullCue + 1.00, bounds: [56, Y0 + 248, 968, 224] },
    { id: 's08_action_plates', at: rotCue - 0.10, by: rotCue + 1.00, bounds: [56, Y0 + 400, 968, 84] },
    { id: 's09_pin_slab', at: pinCue - 0.14, by: ver7Cue + 0.18, bounds: [72, Y0 + 344, 790, 118] },
  ];

  const wrappedScenes = scenes.map((s) => ({
    ...s,
    draw(c, _lt, _dur, t, cam) {
      wideCamera(c, cam, () => s.draw(c, t));
    },
  }));

  return {
    shots: wrappedScenes,
    cues,
    qualityCues,
  };
}, { screenshots: true });
