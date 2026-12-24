// ECHO — Illusion of Transparency (Nobody Heard Your Voice Shake)
// Applied everyday psychology (Spot + Build). Zero dating/relationship framing.
// Voiceover: ElevenLabs Nishi (1.06x speed -> 34.895s, 77 words, 132.4 WPM).
// Kinetic share: 15.27s / 34.895s = 43.8% (top-2 sweet spot: 40-50%).
// Polarity: Ink -> Paper -> Ink -> Paper -> Ink -> Paper -> Ink -> Paper.

import { bootEngine } from '../core/engine.js';
import { PAL, FONT } from '../core/theme.js';
import {
  kineticVelocityPop,
  kineticContrastSlam,
  kineticStrikeReplace,
  kineticStampReframe,
  kineticOpposingLockup,
} from '../core/library.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (t, at, dur) => {
  const u = clamp((t - at) / Math.max(0.001, dur));
  return u * u * (3 - 2 * u);
};
const easeOut = (t, at, dur) => {
  const u = clamp((t - at) / Math.max(0.001, dur));
  return 1 - Math.pow(1 - u, 3);
};

function drawGrid(c, dark) {
  c.strokeStyle = dark ? 'rgba(241,239,232,0.06)' : 'rgba(17,17,16,0.065)';
  c.lineWidth = 2;
  for (let x = 120; x < 1920; x += 160) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1080); c.stroke();
  }
  for (let y = 120; y < 1080; y += 160) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(1920, y); c.stroke();
  }
}

function drawHeader(c, text, dark, accent = PAL.signal) {
  c.save();
  c.fillStyle = accent;
  c.fillRect(140, 96, 10, 34);
  c.fillStyle = dark ? PAL.mutedDark : PAL.mutedLight;
  c.font = `700 24px ${FONT.mono}`;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText(text, 166, 114);
  c.restore();
}

// Bespoke S02 Mechanism: Meeting Audio Replay Console (loops 0.4s pause while 10 min elapses)
function drawReplayConsole(c, t, startT, durT) {
  const u = clamp((t - startT) / Math.max(0.01, durT));
  const replayCount = Math.min(14, 1 + Math.floor(u * 13.5));
  const loopPhase = (t * 2.15) % 1;

  // Main brushed paper console frame
  c.fillStyle = PAL.ivory;
  c.fillRect(140, 175, 1640, 520);
  c.strokeStyle = PAL.ink;
  c.lineWidth = 5;
  c.strokeRect(140, 175, 1640, 520);

  // Elapsed meeting ruler (00:00 -> 10:00 MIN)
  c.fillStyle = PAL.ink;
  c.fillRect(140, 175, 1640, 68);
  c.fillStyle = PAL.paper;
  c.font = `700 22px ${FONT.mono}`;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText('MEETING RECORDING  //  ELAPSED: 10:00 MIN', 176, 209);
  c.fillStyle = PAL.signal;
  c.textAlign = 'right';
  c.fillText(`MENTAL REPLAY #${String(replayCount).padStart(2, '0')}`, 1744, 209);

  // Waveform track
  const wx = 190;
  const wy = 415;
  const ww = 1540;
  const pauseStart = 0.44;
  const pauseEnd = 0.56;
  const bars = 68;
  const gap = ww / bars;
  for (let i = 0; i < bars; i++) {
    const f = i / bars;
    const inPause = f >= pauseStart && f <= pauseEnd;
    const seed = Math.sin(i * 12.7 + 1.3) * 0.5 + 0.5;
    const amp = inPause
      ? 14 + 12 * Math.sin(t * 22 + i * 2) * loopPhase
      : 42 + 95 * seed * (0.7 + 0.3 * Math.sin(i * 0.6 + t * 1.4));
    const bx = wx + i * gap;
    c.fillStyle = inPause ? PAL.cortisolCrimson : (f < pauseStart ? PAL.ink : '#B8B3A7');
    c.fillRect(bx, wy - amp / 2, gap * 0.62, amp);
  }

  // Highlighted looping bracket around the 0.4s micro-pause
  const lx = wx + ww * pauseStart - 12;
  const lw = ww * (pauseEnd - pauseStart) + 24;
  c.strokeStyle = PAL.cortisolCrimson;
  c.lineWidth = 5;
  c.strokeRect(lx, wy - 128, lw, 256);

  // Sweeping red playhead bouncing strictly inside the paused bracket
  const phX = lx + lw * loopPhase;
  c.fillStyle = PAL.cortisolCrimson;
  c.fillRect(phX - 2.5, wy - 140, 5, 280);

  // Bracket tag
  c.fillStyle = PAL.cortisolCrimson;
  c.fillRect(lx, wy - 166, 254, 38);
  c.fillStyle = PAL.onCortisolCrimson;
  c.font = `700 19px ${FONT.mono}`;
  c.textAlign = 'center';
  c.fillText('0.4s VOICE SHAKE LOOP', lx + 127, wy - 147);

  // Time markers
  c.fillStyle = PAL.mutedLight;
  c.font = `600 20px ${FONT.mono}`;
  c.textAlign = 'left';
  c.fillText('00:00  START', wx, 646);
  c.textAlign = 'center';
  c.fillStyle = PAL.cortisolCrimson;
  c.fillText('02:14  REPLAYING NOW', lx + lw / 2, 646);
  c.textAlign = 'right';
  c.fillStyle = PAL.mutedLight;
  c.fillText('10:00  ROOM MOVED ON', wx + ww, 646);

  // Bottom comparison strip: Your mind vs Room attention
  c.fillStyle = PAL.ink;
  c.fillRect(140, 730, 800, 152);
  c.fillStyle = PAL.signal;
  c.font = `700 20px ${FONT.mono}`;
  c.textAlign = 'left';
  c.fillText('YOUR MEMORY LOAD', 180, 772);
  c.fillStyle = PAL.matte;
  c.fillRect(180, 802, 720, 42);
  c.fillStyle = PAL.signal;
  c.fillRect(180, 802, 720 * (0.48 + 0.46 * u), 42);

  c.fillStyle = PAL.ivory;
  c.fillRect(980, 730, 800, 152);
  c.strokeStyle = PAL.ink;
  c.lineWidth = 4;
  c.strokeRect(980, 730, 800, 152);
  c.fillStyle = PAL.mutedLight;
  c.fillText('ROOM ATTENTION TO THAT PAUSE', 1020, 772);
  c.fillStyle = '#DBD6CA';
  c.fillRect(1020, 802, 720, 42);
  c.fillStyle = PAL.clinicalBlue;
  c.fillRect(1020, 802, 720 * Math.max(0.05, 0.22 - 0.16 * u), 42);
}

// Bespoke S03 Mechanism: Cornell Field Study Observation Ring
function drawCornellStudy(c, t, startT) {
  const p = easeOut(t, startT, 0.85);
  const scanAng = ((t - startT) * 1.1) % (Math.PI * 2);

  // Left citation dossier
  c.fillStyle = PAL.matte;
  c.fillRect(140, 185, 520, 670);
  c.strokeStyle = PAL.ruleDark;
  c.lineWidth = 4;
  c.strokeRect(140, 185, 520, 670);

  c.fillStyle = PAL.clinicalBlue;
  c.fillRect(140, 185, 520, 10);

  c.fillStyle = PAL.mutedDark;
  c.font = `700 22px ${FONT.mono}`;
  c.textAlign = 'left';
  c.fillText('FIELD EXPERIMENT  //  1998', 184, 248);

  c.fillStyle = PAL.paper;
  c.font = `900 72px ${FONT.display}`;
  c.fillText('CORNELL', 184, 344);
  c.fillText('UNIVERSITY', 184, 418);

  c.fillStyle = PAL.ruleDark;
  c.fillRect(184, 460, 432, 3);

  c.fillStyle = PAL.mutedDark;
  c.font = `600 24px ${FONT.mono}`;
  c.fillText('AUTHORS', 184, 514);
  c.fillStyle = PAL.paper;
  c.font = `600 32px ${FONT.reading}`;
  c.fillText('Gilovich, Savitsky', 184, 560);
  c.fillText('& Medvec', 184, 602);

  c.fillStyle = PAL.mutedDark;
  c.font = `600 24px ${FONT.mono}`;
  c.fillText('METHOD', 184, 682);
  c.fillStyle = PAL.paper;
  c.font = `600 30px ${FONT.reading}`;
  c.fillText('Speakers rated visible nerves', 184, 728);
  c.fillText('vs. stranger observers.', 184, 768);

  // Right radial observation ring
  const cx = 1265;
  const cy = 520;
  const outerR = 290;

  // Background radar ring
  c.strokeStyle = 'rgba(241,239,232,0.14)';
  c.lineWidth = 3;
  for (const r of [115, 200, outerR]) {
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
  }

  // Sweeping observation arc
  c.save();
  c.translate(cx, cy);
  c.rotate(scanAng);
  c.beginPath();
  c.moveTo(0, 0);
  c.arc(0, 0, outerR, -0.35, 0.35);
  c.closePath();
  c.fillStyle = 'rgba(74, 143, 231, 0.16)';
  c.fill();
  c.strokeStyle = PAL.clinicalBlue;
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(outerR, 0); c.stroke();
  c.restore();

  // Central speaker node (pulsing nervous internal core)
  const pulse = 1 + 0.12 * Math.sin(t * 9);
  c.beginPath();
  c.arc(cx, cy, 78 * pulse, 0, Math.PI * 2);
  c.fillStyle = 'rgba(240, 120, 74, 0.18)';
  c.fill();

  c.beginPath();
  c.arc(cx, cy, 58, 0, Math.PI * 2);
  c.fillStyle = PAL.signal;
  c.fill();
  c.fillStyle = PAL.ink;
  c.font = `900 24px ${FONT.mono}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('SPEAKER', cx, cy - 10);
  c.font = `700 18px ${FONT.mono}`;
  c.fillText('NERVOUS', cx, cy + 16);

  // 6 stranger observer nodes around the ring
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    const appear = clamp(p * 1.4 - i * 0.1);
    const ox = cx + Math.cos(a) * outerR;
    const oy = cy + Math.sin(a) * outerR;
    const angDiff = Math.abs(Math.atan2(Math.sin(a - scanAng), Math.cos(a - scanAng)));
    const lit = angDiff < 0.42;

    c.save();
    c.globalAlpha = appear;
    c.strokeStyle = lit ? PAL.clinicalBlue : 'rgba(241,239,232,0.18)';
    c.setLineDash([7, 7]);
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * 82, cy + Math.sin(a) * 82);
    c.lineTo(ox - Math.cos(a) * 44, oy - Math.sin(a) * 44);
    c.stroke();
    c.setLineDash([]);

    c.fillStyle = lit ? PAL.clinicalBlue : PAL.matte;
    c.strokeStyle = lit ? PAL.paper : PAL.mutedDark;
    c.lineWidth = 3;
    c.beginPath(); c.arc(ox, oy, 40, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = lit ? PAL.ink : PAL.paper;
    c.font = `700 16px ${FONT.mono}`;
    c.fillText(`OBS ${i + 1}`, ox, oy + 1);
    c.restore();
  }
}

// Bespoke S04 Comparison: Internal Alarm vs Observer Readout (qualitative honest telemetry)
function drawDualReadout(c, t, startT, panicT) {
  const spikeP = easeOut(t, startT, 0.9);
  const panicBoost = easeOut(t, panicT - 0.2, 0.45);

  // Left card: INTERNAL ALARM (Speaker feels it loud)
  c.fillStyle = PAL.ink;
  c.fillRect(140, 185, 780, 680);
  c.fillStyle = PAL.cortisolCrimson;
  c.fillRect(140, 185, 780, 12);

  c.fillStyle = PAL.signal;
  c.font = `700 24px ${FONT.mono}`;
  c.textAlign = 'left';
  c.fillText('CHANNEL A  //  SPEAKER INSIDE', 190, 248);

  c.fillStyle = PAL.paper;
  c.font = `900 84px ${FONT.display}`;
  c.fillText('INTERNAL PANIC', 190, 344);

  // Frantic oscilloscope inside dark screen
  c.fillStyle = '#181816';
  c.fillRect(190, 385, 680, 300);
  c.strokeStyle = PAL.signal;
  c.lineWidth = 5;
  c.beginPath();
  for (let i = 0; i <= 120; i++) {
    const f = i / 120;
    const x = 190 + f * 680;
    const amp = (45 + 78 * panicBoost) * spikeP;
    const dy = (Math.sin(f * 38 + t * 14) * 0.6 + Math.sin(f * 92 - t * 21) * 0.4) * amp;
    if (i === 0) c.moveTo(x, 535 + dy);
    else c.lineTo(x, 535 + dy);
  }
  c.stroke();

  c.fillStyle = PAL.cortisolCrimson;
  c.fillRect(190, 725, 680, 72);
  c.fillStyle = PAL.onCortisolCrimson;
  c.font = `900 38px ${FONT.display}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('PERCEIVED: "EVERYONE SEES IT"', 530, 762);

  // Center VS Divider
  c.fillStyle = PAL.ink;
  c.fillRect(948, 185, 24, 680);
  c.fillStyle = PAL.paper;
  c.font = `900 30px ${FONT.mono}`;
  c.textAlign = 'center';
  c.fillText('≠', 960, 525);

  // Right card: OBSERVER READOUT (Strangers barely notice)
  c.fillStyle = PAL.ivory;
  c.fillRect(1000, 185, 780, 680);
  c.strokeStyle = PAL.ink;
  c.lineWidth = 5;
  c.strokeRect(1000, 185, 780, 680);
  c.fillStyle = PAL.clinicalBlue;
  c.fillRect(1000, 185, 780, 12);

  c.fillStyle = PAL.mutedLight;
  c.font = `700 24px ${FONT.mono}`;
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.fillText('CHANNEL B  //  STRANGER OUTSIDE', 1050, 248);

  c.fillStyle = PAL.ink;
  c.font = `900 84px ${FONT.display}`;
  c.fillText('OBSERVER READ', 1050, 344);

  // Nearly flat calm blue line
  c.fillStyle = '#EAE6DB';
  c.fillRect(1050, 385, 680, 300);
  c.strokeStyle = PAL.clinicalBlue;
  c.lineWidth = 5;
  c.beginPath();
  for (let i = 0; i <= 120; i++) {
    const f = i / 120;
    const x = 1050 + f * 680;
    const bump = Math.exp(-Math.pow((f - 0.5) / 0.08, 2)) * 18;
    const dy = Math.sin(f * 14 + t * 2.5) * 4 - bump;
    if (i === 0) c.moveTo(x, 535 + dy);
    else c.lineTo(x, 535 + dy);
  }
  c.stroke();

  c.fillStyle = PAL.clinicalBlue;
  c.fillRect(1050, 725, 680, 72);
  c.fillStyle = PAL.onClinicalBlue;
  c.font = `900 38px ${FONT.display}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('ACTUAL: MOSTLY MISSED', 1390, 762);
}

// Bespoke S05B Mechanism: Frosted Glass Leak Filter (Loud inside -> dampened outside)
function drawGlassFilter(c, t, startT) {
  const pulseT = t - startT;
  const cxLeft = 560;
  const wallX = 960;
  const cy = 535;

  // Inner chamber (dark ink)
  c.fillStyle = PAL.ink;
  c.fillRect(140, 190, wallX - 140, 690);
  c.fillStyle = PAL.signal;
  c.font = `700 24px ${FONT.mono}`;
  c.textAlign = 'left';
  c.fillText('INSIDE YOUR HEAD', 185, 248);
  c.fillStyle = PAL.paper;
  c.font = `900 62px ${FONT.display}`;
  c.fillText('FEELS LOUD', 185, 318);

  // Concentric high-energy rings bouncing inside
  c.save();
  c.beginPath();
  c.rect(140, 190, wallX - 140, 690);
  c.clip();
  for (let i = 0; i < 5; i++) {
    const ph = ((pulseT * 1.15 + i * 0.2) % 1);
    const r = 42 + ph * 380;
    c.strokeStyle = PAL.signal;
    c.globalAlpha = (1 - ph) * 0.85;
    c.lineWidth = 8 - ph * 5;
    c.beginPath(); c.arc(cxLeft, cy + 25, r, 0, Math.PI * 2); c.stroke();
  }
  c.restore();

  c.fillStyle = PAL.signal;
  c.beginPath(); c.arc(cxLeft, cy + 25, 36, 0, Math.PI * 2); c.fill();
  c.fillStyle = PAL.ink;
  c.font = `900 22px ${FONT.mono}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('PULSE', cxLeft, cy + 26);

  // Outer chamber (paper)
  c.fillStyle = PAL.ivory;
  c.fillRect(wallX, 190, 1780 - wallX, 690);
  c.strokeStyle = PAL.ink;
  c.lineWidth = 5;
  c.strokeRect(wallX, 190, 1780 - wallX, 690);

  c.fillStyle = PAL.mutedLight;
  c.font = `700 24px ${FONT.mono}`;
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.fillText('OUTSIDE IN THE ROOM', wallX + 55, 248);
  c.fillStyle = PAL.ink;
  c.font = `900 62px ${FONT.display}`;
  c.fillText('BARELY LEAKS', wallX + 55, 318);

  // Faint damped dotted ripples escaping through the barrier
  c.save();
  c.beginPath();
  c.rect(wallX, 190, 1780 - wallX, 690);
  c.clip();
  c.setLineDash([12, 12]);
  for (let i = 0; i < 3; i++) {
    const ph = ((pulseT * 0.75 + i * 0.33) % 1);
    const r = 34 + ph * 250;
    c.strokeStyle = PAL.clinicalBlue;
    c.globalAlpha = (1 - ph) * 0.88;
    c.lineWidth = 5;
    c.beginPath(); c.arc(wallX + 20, cy + 25, r, -Math.PI * 0.45, Math.PI * 0.45); c.stroke();
  }
  c.setLineDash([]);
  c.restore();

  // Calm observer node on right side so chamber feels balanced
  const ox = 1520;
  c.strokeStyle = PAL.clinicalBlue;
  c.lineWidth = 3;
  c.beginPath(); c.arc(ox, cy + 25, 48, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#EAE6DB';
  c.fill();
  c.fillStyle = PAL.ink;
  c.font = `700 18px ${FONT.mono}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('ROOM', ox, cy + 26);

  // Thick dampening barrier wall
  c.fillStyle = PAL.clinicalBlue;
  c.fillRect(wallX - 18, 190, 36, 690);
  c.strokeStyle = PAL.ink;
  c.lineWidth = 4;
  c.strokeRect(wallX - 18, 190, 36, 690);
  c.save();
  c.translate(wallX, cy + 25);
  c.rotate(-Math.PI / 2);
  c.fillStyle = PAL.ink;
  c.font = `900 19px ${FONT.mono}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('TRANSPARENCY FILTER  //  HEAVILY DAMPED', 0, 1);
  c.restore();
}

bootEngine(({ timing: { L, wordCue }, helpers: { stageRectToOutput } }) => {
  const cue = (w, line) => wordCue(w, line);

  const s02 = 4.68;
  const s03 = 10.05;
  const s04 = 15.12;
  const s05a = 19.32;
  const s05b = 22.92;
  const s06a = 28.00;
  const s06b = 32.42;

  const tShook = cue('shook', 0);           // 0.60
  const tThought = cue('thought', 0);       // 2.82
  const tBroke = cue('broke.', 0);          // 3.94
  const tMeeting = cue('meeting,', 1);      // 5.90
  const tReplaying = cue('replaying', 1);   // 7.12
  const tPaused = cue('paused', 1);         // 8.52
  const tCornell = cue('Cornell', 2);       // 10.46
  const tObservers = cue('Observers', 3);   // 15.54
  const tPanic = cue('panic', 3);           // 17.44
  const tIllusion = cue('Illusion', 4);     // 21.06
  const tLoud = cue('loud', 4);             // 25.10
  const tExposed = cue('exposed.', 5);      // 28.78
  const tRunning = cue('running', 5);       // 30.12
  const tAlarm = cue('alarm.', 5);          // 31.66
  const tSpeak = cue('Speak', 5);           // 32.86
  const tSlower = cue('slower', 5);         // 33.06
  const tPulse = cue('pulse.', 5);          // 34.24

  const full = { x: 0, y: 0, w: 1920, h: 1080 };

  return {
    cues: [
      { t: tShook, type: 'heartbeat_sub', gain: 0.30 },
      { t: tBroke, type: 'thump_editorial', gain: 0.28 },
      { t: s02, type: 'whoosh_tight', gain: 0.20 },
      { t: tMeeting, type: 'tick_clock', gain: 0.16 },
      { t: tReplaying, type: 'tick_clock', gain: 0.16 },
      { t: tPaused, type: 'tick_clock', gain: 0.18 },
      { t: s03, type: 'whoosh_tight', gain: 0.20 },
      { t: tCornell, type: 'bell_soft', gain: 0.22 },
      { t: s04, type: 'whoosh_tight', gain: 0.20 },
      { t: tPanic, type: 'thump_editorial', gain: 0.24 },
      { t: s05a, type: 'whoosh_tight', gain: 0.18 },
      { t: tIllusion, type: 'glass_chime', gain: 0.26 },
      { t: s05b, type: 'whoosh_tight', gain: 0.18 },
      { t: tLoud, type: 'ink_mark', gain: 0.20 },
      { t: s06a, type: 'whoosh_tight', gain: 0.18 },
      { t: tExposed, type: 'strike_slash', gain: 0.24 },
      { t: tAlarm, type: 'metal_latch', gain: 0.24 },
      { t: tSpeak, type: 'switch_toggle', gain: 0.24 },
      { t: tPulse - 0.55, type: 'resolve_tone', gain: 0.24 },
    ],
    qualityCues: [
      { id: 'voice_shook', shot: 'S01', at: tShook - 0.1, by: tShook + 0.45, bounds: stageRectToOutput(180, 300, 1560, 480) },
      { id: 'room_broke', shot: 'S01', at: tThought - 0.1, by: tBroke + 0.35, bounds: stageRectToOutput(160, 260, 1600, 560) },
      { id: 'replay_console', shot: 'S02', at: s02 + 0.2, by: tPaused + 0.35, bounds: stageRectToOutput(140, 175, 1640, 710) },
      { id: 'cornell_ring', shot: 'S03', at: tCornell, by: tCornell + 1.2, bounds: stageRectToOutput(140, 185, 1640, 670) },
      { id: 'dual_readout', shot: 'S04', at: tObservers, by: tPanic + 0.5, bounds: stageRectToOutput(140, 185, 1640, 680) },
      { id: 'illusion_stamp', shot: 'S05A', at: tIllusion - 0.15, by: tIllusion + 0.55, bounds: stageRectToOutput(180, 220, 1560, 640) },
      { id: 'glass_filter', shot: 'S05B', at: s05b + 0.2, by: tLoud + 0.65, bounds: stageRectToOutput(140, 190, 1640, 690) },
      { id: 'leak_alarm', shot: 'S06A', at: tExposed - 0.1, by: tAlarm + 0.3, bounds: stageRectToOutput(180, 220, 1560, 640) },
      { id: 'pulse_override', shot: 'S06B', at: tSpeak - 0.05, by: tPulse + 0.2, bounds: stageRectToOutput(180, 220, 1560, 640) },
    ],
    shots: [
      {
        id: 'S01',
        at: 0,
        layout: 'establishing',
        bg: PAL.ink,
        captionOwner: 'motion',
        motionText: 'Your voice shook for one second. You thought the whole room broke.',
        cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
        draw({ stage: { overlayCtx: c }, t }) {
          if (t < tThought - 0.14) {
            const p = ease(t, 0.05, Math.max(0.45, tShook + 0.45));
            kineticVelocityPop(c, full, {
              before: 'YOUR VOICE',
              target: 'SHOOK',
              after: 'FOR ONE SECOND.',
              accentGroup: 'signalOrange',
            }, p);
          } else {
            const p = ease(t, tThought - 0.14, 0.45);
            kineticContrastSlam(c, full, {
              topWord: 'YOU THOUGHT THE WHOLE',
              bottomWord: 'ROOM BROKE.',
              accentGroup: 'clinicalBlue',
            }, p);
          }
        },
      },
      {
        id: 'S02',
        at: s02,
        layout: 'editorial',
        bg: PAL.paper,
        trans: 'shutter',
        transDur: 0.22,
        cam: { from: { zoom: 1.0, x: -12 }, to: { zoom: 1.045, x: 12 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawGrid(c, false);
          drawHeader(c, '01 / POST-MEETING LOOP  —  INTERNAL REPLAY VS. REALITY', false, PAL.burnt);
          drawReplayConsole(c, t, s02, 5.1);
        },
      },
      {
        id: 'S03',
        at: s03,
        layout: 'split',
        bg: PAL.ink,
        trans: 'pushLeft',
        transDur: 0.24,
        cam: { from: { zoom: 1.01, x: 10 }, to: { zoom: 1.05, x: -10 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawGrid(c, true);
          drawHeader(c, '02 / EMPIRICAL OBSERVATION TEST  —  CORNELL FIELD STUDY', true, PAL.clinicalBlue);
          drawCornellStudy(c, t, s03);
        },
      },
      {
        id: 'S04',
        at: s04,
        layout: 'map',
        bg: PAL.paper,
        trans: 'shutter',
        transDur: 0.20,
        cam: { from: { zoom: 1.0, y: 10 }, to: { zoom: 1.045, y: -10 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawGrid(c, false);
          drawHeader(c, '03 / SIGNAL GAP  —  FELT ALARM VS. VISIBLE NERVES', false, PAL.cortisolCrimson);
          drawDualReadout(c, t, s04, tPanic);
        },
      },
      {
        id: 'S05A',
        at: s05a,
        layout: 'mirror',
        bg: PAL.ink,
        trans: 'shutter',
        transDur: 0.20,
        captionOwner: 'motion',
        motionText: 'Psychologists call this the Illusion of Transparency.',
        cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
        draw({ stage: { overlayCtx: c }, t }) {
          const p = ease(t, s05a + 0.08, Math.max(0.65, tIllusion - s05a + 0.45));
          kineticStampReframe(c, full, {
            light: false,
            strikeLine: 'PSYCHOLOGISTS CALL THIS THE',
            stampWord: 'ILLUSION OF TRANSPARENCY.',
            accentGroup: 'neuralViolet',
          }, p);
        },
      },
      {
        id: 'S05B',
        at: s05b,
        layout: 'editorial',
        bg: PAL.paper,
        trans: 'pushLeft',
        transDur: 0.24,
        cam: { from: { zoom: 1.0, x: -12 }, to: { zoom: 1.045, x: 12 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawGrid(c, false);
          drawHeader(c, '04 / COGNITIVE ASSUMPTION  —  THE TRANSPARENCY FILTER', false, PAL.signal);
          drawGlassFilter(c, t, s05b);
        },
      },
      {
        id: 'S06A',
        at: s06a,
        layout: 'close-up',
        bg: PAL.ink,
        trans: 'shutter',
        transDur: 0.20,
        captionOwner: 'motion',
        motionText: "You weren't exposed. You were running an internal leak alarm.",
        cam: { from: { zoom: 1.0 }, to: { zoom: 1.045 } },
        draw({ stage: { overlayCtx: c }, t }) {
          if (t < tRunning - 0.12) {
            const p = ease(t, s06a + 0.06, Math.max(0.45, tExposed - s06a + 0.25));
            kineticStrikeReplace(c, full, {
              prefix: "YOU WEREN'T",
              strikeWord: 'EXPOSED.',
              suffix: '',
              replaceWord: 'FALSE ALARM.',
              accentGroup: 'cortisolCrimson',
            }, p);
          } else {
            const p = ease(t, tRunning - 0.12, 0.42);
            kineticOpposingLockup(c, full, {
              light: false,
              topLine: 'YOU WERE RUNNING AN',
              bottomLine: 'INTERNAL LEAK ALARM.',
              accentGroup: 'signalOrange',
              altAccent: PAL.clinicalBlue,
            }, p);
          }
        },
      },
      {
        id: 'S06B',
        at: s06b,
        layout: 'establishing',
        bg: PAL.paper,
        trans: 'pushRight',
        transDur: 0.22,
        captionOwner: 'motion',
        motionText: 'Speak slower than your pulse.',
        cam: { from: { zoom: 1.0 }, to: { zoom: 1.03 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawGrid(c, false);
          const p = easeOut(t, s06b + 0.06, 0.5);
          const slowP = ease(t, tSlower - 0.1, 1.15);

          c.fillStyle = PAL.ink;
          c.fillRect(180, 210, 440, 44);
          c.fillStyle = PAL.paper;
          c.font = `700 22px ${FONT.mono}`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('OVERRIDE  //  BUILD BETTER', 400, 232);

          // Main kinetic lockup carrying exact spoken words
          c.textAlign = 'left';
          c.textBaseline = 'alphabetic';
          c.fillStyle = PAL.ink;
          c.font = `900 132px ${FONT.display}`;
          c.fillText('SPEAK SLOWER', 180, 425 + (1 - p) * 32);

          c.fillStyle = PAL.clinicalBlue;
          c.fillRect(180, 462, 1080 * p, 12);

          c.fillStyle = PAL.ink;
          c.font = `900 118px ${FONT.display}`;
          c.fillText('THAN YOUR PULSE.', 180, 595 + (1 - easeOut(t, tSlower, 0.45)) * 28);

          // Decelerating metronome/pulse comparison rail
          const railX = 180;
          const railW = 1560;
          c.fillStyle = PAL.mutedLight;
          c.font = `700 22px ${FONT.mono}`;
          c.fillText('FAST PULSE (PANIC CADENCE)', railX, 710);
          c.fillStyle = '#DBD6CA';
          c.fillRect(railX, 730, railW, 18);
          for (let i = 0; i < 16; i++) {
            const x = railX + (i / 15) * railW;
            c.fillStyle = PAL.signal;
            c.fillRect(x - 3, 722, 6, 34);
          }

          c.fillStyle = PAL.clinicalBlue;
          c.fillText('SPEAKING PACE (DELIBERATE OVERRIDE)', railX, 815);
          c.fillStyle = '#DBD6CA';
          c.fillRect(railX, 835, railW, 24);
          c.fillStyle = PAL.clinicalBlue;
          c.fillRect(railX, 835, railW * (0.25 + 0.75 * slowP), 24);
          for (let i = 0; i < 5; i++) {
            const x = railX + (i / 4) * railW;
            c.fillStyle = PAL.ink;
            c.fillRect(x - 5, 822, 10, 50);
          }
        },
      },
    ],
  };
});
