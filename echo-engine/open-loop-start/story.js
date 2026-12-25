// ECHO — The Open-Loop Start (You Don't Have a Discipline Problem)
// Applied everyday psychology (Spot + Build) + Ralston / Ronny / Kallaway / @bitterbuilds blueprint.
// Voiceover: ElevenLabs Nishi (1.06x speed -> 39.581s, 88 aligned words).
// Kinetic share: 18.93s / 39.581s = 47.8% (target: 40-50%).
// Polarity: Ink -> Paper -> Ink -> Paper -> Ink -> Paper.
// Zero cooldown reuse vs illusion-of-transparency & rejection-sensitivity.

import { bootEngine } from '../core/engine.js';
import { PAL, FONT } from '../core/theme.js';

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
  c.strokeStyle = dark ? 'rgba(241,239,232,0.055)' : 'rgba(17,17,16,0.06)';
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

// Shared recurring visual motif: 270° broken ring (refuses to snap shut)
function drawOpenRing(c, cx, cy, r, lw, color, bgRingColor, rotRad, gapRad = Math.PI * 0.42, glow = 0) {
  c.save();
  c.translate(cx, cy);
  c.strokeStyle = bgRingColor;
  c.lineWidth = lw;
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.stroke();

  c.rotate(rotRad);
  c.strokeStyle = color;
  c.lineWidth = lw;
  c.lineCap = 'butt';
  c.beginPath();
  c.arc(0, 0, r, gapRad * 0.5, Math.PI * 2 - gapRad * 0.5);
  c.stroke();

  // Sharp glowing gap endpoint caps
  const a1 = gapRad * 0.5;
  const a2 = Math.PI * 2 - gapRad * 0.5;
  const capR = lw * (0.48 + 0.16 * glow);
  c.fillStyle = color;
  for (const a of [a1, a2]) {
    c.beginPath();
    c.arc(Math.cos(a) * r, Math.sin(a) * r, capR, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

// Bespoke S02: 10-Order Café Kitchen Ticket Rail -> PAID stamp drops all 10 into WIPED slots
const ORDERS = [
  ['#01', 'ESPRESSO', 'DBL'],
  ['#02', 'OAT LATTE', 'HOT'],
  ['#03', 'CROISSANT', 'WRM'],
  ['#04', 'MATCHA', 'ICE'],
  ['#05', 'SOUP', 'BOWL'],
  ['#06', 'TOAST', 'RYE'],
  ['#07', 'SALAD', 'GRN'],
  ['#08', 'PASTA', 'RED'],
  ['#09', 'JUICE', 'ORG'],
  ['#10', 'TART', 'FIG'],
];

function drawWaiterRail(c, t, tStart, tOrders, tBill, tPaid) {
  const railX = 140;
  const railW = 1640;
  const railY = 250;

  // Top metallic/ink kitchen rail bar
  c.fillStyle = PAL.ink;
  c.fillRect(railX, railY, railW, 40);
  c.fillStyle = PAL.signal;
  const heldFrac = t < tBill
    ? easeOut(t, tStart + 0.3, Math.max(0.8, tOrders - tStart + 0.8))
    : 1 - easeOut(t, tBill, 0.45);
  c.fillRect(railX, railY + 34, railW * clamp(heldFrac), 6);

  // Status counter pill above rail right
  const count = t < tBill
    ? Math.min(10, Math.max(1, Math.round(heldFrac * 10)))
    : Math.max(0, Math.round((1 - easeOut(t, tBill + 0.05, 0.42)) * 10));
  c.fillStyle = count > 0 ? PAL.ink : PAL.burnt;
  c.fillRect(1420, 180, 360, 48);
  c.fillStyle = PAL.paper;
  c.font = `700 22px ${FONT.mono}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(t >= tBill ? `ACTIVE IN MIND: ${String(count).padStart(2, '0')} / 10` : `HELD UNPAID: ${String(count).padStart(2, '0')} / 10`, 1600, 204);

  c.fillStyle = PAL.mutedLight;
  c.font = `700 22px ${FONT.mono}`;
  c.textAlign = 'left';
  c.fillText('CAFE MEMORY RAIL  //  VIENNA, 1927', railX, 204);

  // 10 ticket slots clipped above counter y=682 so dropped stubs vanish cleanly behind the bar
  const slotGap = 16;
  const tw = (railW - slotGap * 9) / 10;
  const th = 330;
  const ty0 = railY + 52;
  c.save();
  c.beginPath();
  c.rect(railX - 20, ty0 - 90, railW + 40, 682 - (ty0 - 90));
  c.clip();

  for (let i = 0; i < 10; i++) {
    const x = railX + i * (tw + slotGap);
    const clipIn = easeOut(t, tStart + 0.28 + i * 0.26, 0.30);
    const dropOut = t >= tBill - 0.05 ? ease(t, tBill - 0.05 + i * 0.032, 0.34) : 0;

    // Ghost slot outline behind ticket
    c.strokeStyle = 'rgba(17,17,16,0.16)';
    c.lineWidth = 3;
    c.setLineDash([8, 8]);
    c.strokeRect(x, ty0, tw, th);
    c.setLineDash([]);

    if (dropOut > 0.65) {
      c.fillStyle = 'rgba(17,17,16,0.28)';
      c.font = `700 18px ${FONT.mono}`;
      c.textAlign = 'center';
      c.fillText('WIPED', x + tw / 2, ty0 + th / 2);
    }

    if (clipIn > 0.02 && dropOut < 0.99) {
      const y = ty0 - (1 - clipIn) * 60 + dropOut * 420;
      c.save();
      c.globalAlpha = clipIn * (1 - dropOut);
      // Hard offset shadow
      c.fillStyle = PAL.ink;
      c.fillRect(x + 6, y + 6, tw, th);
      // Paper stub body
      c.fillStyle = PAL.ivory;
      c.fillRect(x, y, tw, th);
      c.strokeStyle = PAL.ink;
      c.lineWidth = 3;
      c.strokeRect(x, y, tw, th);
      // Top clip stripe
      c.fillStyle = t >= tBill ? PAL.clinicalBlue : PAL.signal;
      c.fillRect(x, y, tw, 14);
      // Stub index
      c.fillStyle = PAL.ink;
      c.font = `900 34px ${FONT.display}`;
      c.textAlign = 'left';
      c.textBaseline = 'alphabetic';
      c.fillText(ORDERS[i][0], x + 16, y + 62);
      // Item name
      c.fillStyle = PAL.paperText;
      c.font = `800 22px ${FONT.display}`;
      c.fillText(ORDERS[i][1], x + 16, y + 126, tw - 30);
      // Subtle ticket lines
      c.fillStyle = '#D5D0C3';
      c.fillRect(x + 16, y + 154, tw - 32, 4);
      c.fillRect(x + 16, y + 174, (tw - 32) * 0.72, 4);
      c.fillRect(x + 16, y + 194, (tw - 32) * 0.85, 4);
      // Mod chip
      c.fillStyle = PAL.ink;
      c.fillRect(x + 16, y + 234, tw - 32, 34);
      c.fillStyle = PAL.paper;
      c.font = `700 17px ${FONT.mono}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(ORDERS[i][2], x + tw / 2, y + 251);
      // Footer tag
      c.fillStyle = t >= tBill ? PAL.clinicalBlue : PAL.burnt;
      c.font = `700 16px ${FONT.mono}`;
      c.fillText(t >= tBill ? 'PAID' : 'OPEN', x + tw / 2, y + 300);
      c.restore();
    }
  }
  c.restore();

  // Bottom bar drawn AFTER tickets so dropped stubs vanish cleanly behind the counter
  const by = 682;
  c.fillStyle = PAL.ink;
  c.fillRect(railX, by, railW, 130);
  if (t < tBill - 0.1) {
    c.fillStyle = PAL.signal;
    c.font = `700 22px ${FONT.mono}`;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText('ZERO PAPER. ZERO NOTES.', railX + 44, by + 44);
    c.fillStyle = PAL.paper;
    c.font = `900 46px ${FONT.display}`;
    c.fillText('UNPAID ORDERS STAY PINNED IN WORKING MEMORY.', railX + 44, by + 90);
  } else {
    const sp = easeOut(t, tBill - 0.1, 0.30);
    // Bold stamp slam
    c.save();
    c.fillStyle = PAL.clinicalBlue;
    c.fillRect(railX + 44, by + 26, 260 * sp, 78);
    c.fillStyle = PAL.ink;
    c.font = `900 50px ${FONT.display}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (sp > 0.4) c.fillText('BILL PAID ✓', railX + 174, by + 66);
    c.restore();

    c.fillStyle = PAL.paper;
    c.font = `900 48px ${FONT.display}`;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.fillText('MEMORY CLEARED THE SECOND IT CLOSES.', railX + 340, by + 66);
  }
}

// Bespoke S03: Side-by-Side RAM Slot Monitor (Closed = Wiped vs Half-Open = Pinned Loop)
function drawMemorySlots(c, t, tStart, tClosed, tWiped, tHalfOpen, tAlone) {
  const closedP = ease(t, tClosed - 0.25, 0.85);
  const wipedP = easeOut(t, tWiped - 0.2, 0.45);
  const openP = easeOut(t, tHalfOpen - 0.2, 0.55);
  const pulse = 0.5 + 0.5 * Math.sin(t * 11);

  // LEFT SLOT: CLOSED TASK -> WIPED
  const lx = 140;
  const rx = 985;
  const w = 795;
  const y = 185;
  const h = 640;

  c.fillStyle = PAL.matte;
  c.fillRect(lx, y, w, h);
  c.strokeStyle = wipedP > 0.1 ? PAL.ruleDark : PAL.clinicalBlue;
  c.lineWidth = 4;
  c.strokeRect(lx, y, w, h);
  c.fillStyle = wipedP > 0.1 ? PAL.ruleDark : PAL.clinicalBlue;
  c.fillRect(lx, y, w, 12);

  c.fillStyle = PAL.mutedDark;
  c.font = `700 22px ${FONT.mono}`;
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.fillText('SLOT A  //  CLOSED TASK', lx + 48, y + 72);

  c.fillStyle = wipedP > 0.2 ? PAL.mutedDark : PAL.paper;
  c.font = `900 92px ${FONT.display}`;
  c.fillText(wipedP > 0.35 ? 'WIPED.' : '100% DONE', lx + 48, y + 178);

  // Progress bar that drains to 0 once closed
  const barX = lx + 48;
  const barW = w - 96;
  const barY = y + 250;
  c.fillStyle = '#252522';
  c.fillRect(barX, barY, barW, 56);
  const fillA = t < tClosed ? 1.0 : Math.max(0.0, 1.0 - closedP);
  c.fillStyle = PAL.clinicalBlue;
  c.globalAlpha = 1 - wipedP * 0.65;
  c.fillRect(barX, barY, barW * fillA, 56);
  c.globalAlpha = 1;

  // Flat dead line after wiped
  c.fillStyle = '#171715';
  c.fillRect(barX, y + 360, barW, 132);
  c.strokeStyle = PAL.clinicalBlue;
  c.lineWidth = 3;
  c.globalAlpha = 1 - wipedP * 0.6;
  c.beginPath();
  c.moveTo(barX + 20, y + 426);
  c.lineTo(barX + barW - 20, y + 426);
  c.stroke();
  c.globalAlpha = 1;

  c.fillStyle = PAL.mutedDark;
  c.font = `700 24px ${FONT.mono}`;
  c.fillText(wipedP > 0.3 ? 'RAM LOAD:  0 KB  —  TAB CLOSED' : 'STATUS:    FINISHING...', barX, y + 566);

  // RIGHT SLOT: HALF-OPEN TASK -> WON'T LEAVE YOU ALONE
  c.fillStyle = '#181412';
  c.fillRect(rx, y, w, h);
  c.strokeStyle = PAL.signal;
  c.lineWidth = 4 + 2 * pulse * openP;
  c.strokeRect(rx, y, w, h);
  c.fillStyle = PAL.signal;
  c.fillRect(rx, y, w, 12);

  c.fillStyle = PAL.signal;
  c.font = `700 22px ${FONT.mono}`;
  c.fillText('SLOT B  //  HALF-OPEN TASK', rx + 48, y + 72);

  c.fillStyle = PAL.paper;
  c.font = `900 92px ${FONT.display}`;
  c.fillText('STUCK AT 62%', rx + 48, y + 178);

  // Progress bar frozen at 62% with glowing gap cursor
  const rBarX = rx + 48;
  c.fillStyle = '#252522';
  c.fillRect(rBarX, barY, barW, 56);
  c.fillStyle = PAL.signal;
  c.fillRect(rBarX, barY, barW * 0.62, 56);
  // Missing 38% dashed gap + blinking head
  c.strokeStyle = PAL.signal;
  c.lineWidth = 3;
  c.setLineDash([10, 10]);
  c.strokeRect(rBarX + barW * 0.62 + 8, barY + 4, barW * 0.38 - 12, 48);
  c.setLineDash([]);
  const shakeX = openP * Math.sin(t * 28) * 5;
  c.fillStyle = PAL.paper;
  c.fillRect(rBarX + barW * 0.62 + shakeX, barY - 10, 8, 76);

  // Live active mental-ping waveform
  c.fillStyle = '#120F0E';
  c.fillRect(rBarX, y + 360, barW, 132);
  c.strokeStyle = PAL.signal;
  c.lineWidth = 4;
  c.beginPath();
  for (let i = 0; i <= 80; i++) {
    const f = i / 80;
    const x = rBarX + f * barW;
    const amp = 14 + 36 * openP + (t >= tAlone - 0.5 ? 12 : 0);
    const dy = (Math.sin(f * 26 + t * 12) * 0.65 + Math.sin(f * 64 - t * 18) * 0.35) * amp;
    if (i === 0) c.moveTo(x, y + 426 + dy);
    else c.lineTo(x, y + 426 + dy);
  }
  c.stroke();

  c.fillStyle = PAL.signal;
  c.font = `700 24px ${FONT.mono}`;
  const dot = Math.sin(t * 10) > 0 ? '●' : '○';
  c.fillText(`${dot}  RAM LOAD: PINNED  —  STILL OPEN`, rBarX, y + 566);
}

// Bespoke S05: Dark Minimal Draft Sheet — types 2 bad lines, freezes mid-sentence
function drawDraftMidSentence(c, t, tStart, tTwo, tLines, tWalk, tMid) {
  const sx = 160;
  const sy = 185;
  const sw = 1600;
  const sh = 650;

  // Hard offset card
  c.fillStyle = PAL.paper;
  c.fillRect(sx + 8, sy + 8, sw, sh);
  c.fillStyle = PAL.matte;
  c.fillRect(sx, sy, sw, sh);
  c.strokeStyle = PAL.paper;
  c.lineWidth = 4;
  c.strokeRect(sx, sy, sw, sh);

  // Editor header bar
  c.fillStyle = PAL.ink;
  c.fillRect(sx, sy, sw, 72);
  c.fillStyle = PAL.signal;
  c.fillRect(sx + 32, sy + 26, 20, 20);
  c.fillStyle = PAL.paper;
  c.font = `700 24px ${FONT.mono}`;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillText('DRAFT_01.md   //   UNFINISHED', sx + 72, sy + 36);
  c.fillStyle = t >= tWalk ? PAL.signal : PAL.mutedDark;
  c.textAlign = 'right';
  c.fillText(t >= tWalk ? 'LOOP LEFT OPEN  ●' : 'TYPING...', sx + sw - 38, sy + 36);

  // Two intentionally raw imperfect typed lines
  const l1 = 'The idea starts with a weird problem I noticed,';
  const l2 = 'and nobody talks about it until they—';
  const p1 = clamp((t - (tStart + 0.08)) / Math.max(0.35, (tLines - tStart - 0.10)));
  const p2 = clamp((t - (tLines - 0.05)) / Math.max(0.35, (tMid - tLines)));
  const s1 = l1.slice(0, Math.floor(p1 * l1.length));
  const s2 = l2.slice(0, Math.floor(p2 * l2.length));

  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';

  // Line numbers
  c.fillStyle = 'rgba(241,239,232,0.28)';
  c.font = `700 32px ${FONT.mono}`;
  c.fillText('01', sx + 56, sy + 230);
  c.fillText('02', sx + 56, sy + 340);

  // Typed copy
  c.fillStyle = PAL.paper;
  c.font = `500 50px ${FONT.reading}`;
  c.fillText(s1, sx + 136, sy + 232);
  c.fillStyle = t >= tWalk ? PAL.signal : PAL.paper;
  c.fillText(s2, sx + 136, sy + 342);

  // Blinking Signal Orange block cursor left right after em-dash (stays solid once frozen)
  const cursorOn = t >= tWalk || Math.sin(t * 7.5) > -0.15;
  if (cursorOn) {
    c.font = `500 50px ${FONT.reading}`;
    const cw = p2 > 0.02 ? c.measureText(s2).width : c.measureText(s1).width;
    const cy = p2 > 0.02 ? sy + 292 : sy + 182;
    c.fillStyle = PAL.signal;
    c.fillRect(sx + 144 + cw, cy, 24, 58);
  }

  // Empty ghost lines below emphasizing unfinished draft
  c.fillStyle = 'rgba(241,239,232,0.08)';
  c.fillRect(sx + 136, sy + 422, 920, 8);
  c.fillRect(sx + 136, sy + 462, 640, 8);

  // Bookmark stamp locking in on "Walk away mid-sentence."
  if (t >= tWalk - 0.15) {
    const bp = easeOut(t, tWalk - 0.15, 0.34);
    const bx = sx + 136;
    const by = sy + 520;
    c.fillStyle = PAL.signal;
    c.fillRect(bx, by, 540 * bp, 76);
    c.fillStyle = PAL.ink;
    c.font = `900 34px ${FONT.display}`;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    if (bp > 0.35) c.fillText('STOP HERE  →  RESUME TOMORROW', bx + 32, by + 39);
  }
}

bootEngine(({ timing: { wordCue }, helpers: { stageRectToOutput } }) => {
  const cue = (w, line) => wordCue(w, line);

  const s02 = 5.30;
  const s03 = 13.95;
  const s04 = 21.95;
  const s05 = 30.72;
  const s06 = 34.72;

  const tDisc = cue('discipline', 0);      // 1.02
  const tOpenLoop = cue('open-loop', 0);   // 3.16
  const tTen = cue('ten', 1);              // 7.86
  const tOrders = cue('orders', 1);        // 8.26
  const tBill = cue('bill', 1);            // 12.20
  const tPaid = cue('paid?', 1);           // 12.48
  const tUnfin = cue('unfinished', 2);     // 15.58
  const tClosed = cue('Closed', 2);        // 17.52
  const tWiped = cue('wiped.', 2);         // 18.36
  const tHalfOpen = cue('Half-open', 2);   // 18.70
  const tAlone = cue('alone.', 2);         // 21.10
  const tStop = cue('stop', 3);            // 22.42
  const tMotivated = cue('motivated?', 3); // 24.22
  const tAsk = cue('Ask,', 3);             // 25.41
  const tSmallest = cue('smallest', 3);    // 26.94
  const tUgly = cue('ugly', 3);            // 27.62
  const tHalfFin = cue('half-finished?', 3); // 29.32
  const tTwo = cue('two', 4);              // 31.06
  const tLines = cue('lines.', 4);         // 31.72
  const tWalk = cue('Walk', 4);            // 32.76
  const tMid = cue('mid-sentence.', 4);    // 33.22
  const tOpen5 = cue('open', 5);           // 35.82
  const tTonight = cue('tonight,', 5);     // 36.18
  const tDrag = cue('drag', 5);            // 38.00
  const tTomorrow = cue('tomorrow.', 5);   // 38.90

  return {
    // Loud, crisp, un-ducked Type-2 SFX cues (gain 0.72-0.94 to clear foley.js 0.35x!)
    cues: [
      { t: tDisc, type: 'strike_slash', gain: 0.84 },
      { t: tOpenLoop, type: 'switch_toggle', gain: 0.88 },
      { t: 3.86, type: 'thump_editorial', gain: 0.86 },
      { t: s02, type: 'whoosh_tight', gain: 0.76 },
      { t: tTen, type: 'tick_clock', gain: 0.72 },
      { t: tOrders, type: 'paper_slide', gain: 0.78 },
      { t: tBill, type: 'slam_stamp', gain: 0.90 },
      { t: tPaid, type: 'sub_drop', gain: 0.86 },
      { t: s03, type: 'whoosh_tight', gain: 0.76 },
      { t: tUnfin, type: 'heartbeat_sub', gain: 0.86 },
      { t: tClosed, type: 'metal_latch', gain: 0.78 },
      { t: tWiped, type: 'paper_slide', gain: 0.74 },
      { t: tHalfOpen, type: 'data_ping', gain: 0.80 },
      { t: s04, type: 'whoosh_tight', gain: 0.76 },
      { t: tStop + 0.1, type: 'strike_slash', gain: 0.84 },
      { t: tAsk, type: 'glass_chime', gain: 0.82 },
      { t: tSmallest, type: 'ink_mark', gain: 0.76 },
      { t: tHalfFin, type: 'bell_soft', gain: 0.80 },
      { t: s05, type: 'whoosh_tight', gain: 0.74 },
      { t: tTwo, type: 'key_tick', gain: 0.76 },
      { t: tLines - 0.1, type: 'type_mech', gain: 0.78 },
      { t: tWalk, type: 'switch_toggle', gain: 0.84 },
      { t: tMid, type: 'metal_latch', gain: 0.82 },
      { t: s06, type: 'whoosh_tight', gain: 0.76 },
      { t: tTonight, type: 'sub_drop', gain: 0.86 },
      { t: tDrag, type: 'hit_verdict', gain: 0.92 },
      { t: tTomorrow, type: 'resolve_tone', gain: 0.78 },
    ],
    qualityCues: [
      { id: 'disc_strike', shot: 'S01', at: tDisc - 0.05, by: tDisc + 0.55, bounds: stageRectToOutput(180, 260, 1560, 480) },
      { id: 'open_loop_ring', shot: 'S01', at: tOpenLoop - 0.1, by: 4.15, bounds: stageRectToOutput(180, 220, 1560, 620) },
      { id: 'waiter_rail', shot: 'S02', at: s02 + 0.35, by: tOrders + 0.9, bounds: stageRectToOutput(140, 240, 1640, 420) },
      { id: 'bill_paid_drop', shot: 'S02', at: tBill - 0.1, by: tPaid + 0.45, bounds: stageRectToOutput(140, 240, 1640, 580) },
      { id: 'slot_wiped', shot: 'S03', at: tClosed - 0.1, by: tWiped + 0.35, bounds: stageRectToOutput(140, 185, 795, 640) },
      { id: 'slot_open_pulse', shot: 'S03', at: tHalfOpen - 0.1, by: tAlone + 0.15, bounds: stageRectToOutput(985, 185, 795, 640) },
      { id: 'stop_asking', shot: 'S04', at: tStop, by: tMotivated + 0.25, bounds: stageRectToOutput(160, 240, 1600, 320) },
      { id: 'ask_smallest', shot: 'S04', at: tAsk, by: tHalfFin + 0.35, bounds: stageRectToOutput(160, 220, 1600, 620) },
      { id: 'draft_lines', shot: 'S05', at: tTwo - 0.05, by: tLines + 0.35, bounds: stageRectToOutput(160, 185, 1600, 650) },
      { id: 'draft_stop', shot: 'S05', at: tWalk - 0.1, by: tMid + 0.35, bounds: stageRectToOutput(160, 640, 1000, 180) },
      { id: 'loop_tonight', shot: 'S06', at: tOpen5 - 0.1, by: tTonight + 0.35, bounds: stageRectToOutput(160, 200, 1600, 640) },
      { id: 'drag_tomorrow', shot: 'S06', at: tDrag - 0.1, by: tTomorrow + 0.2, bounds: stageRectToOutput(160, 200, 1600, 640) },
    ],
    shots: [
      {
        id: 'S01',
        at: 0,
        layout: 'establishing',
        bg: PAL.ink,
        captionOwner: 'motion',
        motionText: "You don't have a discipline problem. You have an open-loop problem.",
        cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawGrid(c, true);
          if (t < 2.32) {
            const pIn = easeOut(t, 0.04, 0.42);
            const pStrike = easeOut(t, tDisc - 0.06, 0.36);

            c.textAlign = 'left';
            c.textBaseline = 'alphabetic';
            c.fillStyle = PAL.mutedDark;
            c.font = `700 44px ${FONT.mono}`;
            c.fillText("YOU DON'T HAVE A", 180, 340 + (1 - pIn) * 28);

            c.fillStyle = pStrike > 0.3 ? 'rgba(241,239,232,0.48)' : PAL.paper;
            c.font = `900 184px ${FONT.display}`;
            c.fillText('DISCIPLINE', 180, 520 + (1 - pIn) * 24);

            // Sharp Cortisol Crimson strike bar slicing across DISCIPLINE
            if (pStrike > 0.01) {
              c.fillStyle = PAL.cortisolCrimson;
              c.fillRect(166, 448, 760 * pStrike, 22);
            }

            c.fillStyle = PAL.paper;
            c.font = `800 84px ${FONT.display}`;
            c.fillText('PROBLEM.', 180, 636 + (1 - pIn) * 22);
          } else {
            const pIn = easeOut(t, 2.34, 0.45);
            const glow = 0.5 + 0.5 * Math.sin(t * 10);

            // Left kinetic lockup
            c.textAlign = 'left';
            c.textBaseline = 'alphabetic';
            c.fillStyle = PAL.mutedDark;
            c.font = `700 42px ${FONT.mono}`;
            c.fillText('YOU HAVE AN', 180, 348 + (1 - pIn) * 24);

            c.fillStyle = PAL.signal;
            c.font = `900 192px ${FONT.display}`;
            c.fillText('OPEN-LOOP', 180, 536 + (1 - pIn) * 26);

            c.fillStyle = PAL.paper;
            c.font = `800 92px ${FONT.display}`;
            c.fillText('PROBLEM.', 180, 650 + (1 - pIn) * 20);

            // Right live rotating 270° broken ring motif
            drawOpenRing(
              c,
              1460,
              500,
              215,
              32,
              PAL.signal,
              'rgba(241,239,232,0.10)',
              (t - 2.32) * 1.45 - 0.5,
              Math.PI * 0.44,
              glow
            );
            c.fillStyle = PAL.signal;
            c.font = `700 24px ${FONT.mono}`;
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText('GAP OPEN', 1460, 500);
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
        cam: { from: { zoom: 1.0, x: -10 }, to: { zoom: 1.035, x: 10 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawGrid(c, false);
          drawHeader(c, '01 / REAL-WORLD TEST  —  UNPAID ORDERS VS. CLEARED BILL', false, PAL.burnt);
          drawWaiterRail(c, t, s02, tOrders, tBill, tPaid);
        },
      },
      {
        id: 'S03',
        at: s03,
        layout: 'split',
        bg: PAL.ink,
        trans: 'pushLeft',
        transDur: 0.24,
        cam: { from: { zoom: 1.0, y: 10 }, to: { zoom: 1.04, y: -10 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawGrid(c, true);
          drawHeader(c, '02 / THE MECHANISM  —  YOUR BRAIN HATES UNFINISHED BUSINESS', true, PAL.signal);
          drawMemorySlots(c, t, s03, tClosed, tWiped, tHalfOpen, tAlone);
        },
      },
      {
        id: 'S04',
        at: s04,
        layout: 'mirror',
        bg: PAL.paper,
        trans: 'shutter',
        transDur: 0.22,
        captionOwner: 'motion',
        motionText: "So stop asking, how do I get motivated? Ask, what's the smallest ugly piece I can leave half-finished?",
        cam: { from: { zoom: 1.0 }, to: { zoom: 1.035 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawGrid(c, false);
          if (t < tAsk - 0.12) {
            const pIn = easeOut(t, s04 + 0.05, 0.42);
            const pStrike = easeOut(t, tStop + 0.08, 0.40);

            c.textAlign = 'left';
            c.textBaseline = 'alphabetic';
            c.fillStyle = PAL.mutedLight;
            c.font = `700 38px ${FONT.mono}`;
            c.fillText('SO STOP ASKING:', 180, 340 + (1 - pIn) * 20);

            c.fillStyle = pStrike > 0.3 ? 'rgba(22,22,20,0.42)' : PAL.ink;
            c.font = `900 118px ${FONT.display}`;
            c.fillText('“HOW DO I GET', 180, 488 + (1 - pIn) * 24);
            c.fillText('MOTIVATED?”', 180, 622 + (1 - pIn) * 24);

            if (pStrike > 0.02) {
              c.fillStyle = PAL.cortisolCrimson;
              c.fillRect(166, 444, 720 * pStrike, 16);
              c.fillRect(166, 578, 610 * pStrike, 16);
            }
          } else {
            const pAsk = easeOut(t, tAsk - 0.10, 0.40);
            const pWipe = easeOut(t, tSmallest - 0.12, 0.65);
            const pHalf = easeOut(t, tHalfFin - 0.25, 0.45);

            c.textAlign = 'left';
            c.textBaseline = 'alphabetic';
            c.fillStyle = PAL.burnt;
            c.font = `700 38px ${FONT.mono}`;
            c.fillText('ASK INSTEAD:', 180, 290 + (1 - pAsk) * 20);

            // Clean Signal Orange wiper block / underline reveal
            c.fillStyle = PAL.ink;
            c.font = `900 132px ${FONT.display}`;
            c.fillText('THE SMALLEST', 180, 446 + (1 - pWipe) * 24);
            c.fillText('UGLY PIECE', 180, 588 + (1 - pWipe) * 24);

            // Crisp hard underline sweeping under UGLY PIECE
            c.fillStyle = PAL.signal;
            c.fillRect(180, 610, 790 * pWipe, 16);

            if (pHalf > 0.02) {
              c.fillStyle = PAL.burnt;
              c.font = `800 84px ${FONT.display}`;
              c.fillText('YOU CAN LEAVE HALF-FINISHED.', 180, 740 + (1 - pHalf) * 24);
            }
          }
        },
      },
      {
        id: 'S05',
        at: s05,
        layout: 'close-up',
        bg: PAL.ink,
        trans: 'pushLeft',
        transDur: 0.22,
        cam: { from: { zoom: 1.0 }, to: { zoom: 1.04 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawGrid(c, true);
          drawHeader(c, '03 / THE OVERRIDE  —  BUILD MOMENTUM WITHOUT PERFECTION', true, PAL.signal);
          drawDraftMidSentence(c, t, s05, tTwo, tLines, tWalk, tMid);
        },
      },
      {
        id: 'S06',
        at: s06,
        layout: 'establishing',
        bg: PAL.paper,
        trans: 'pushRight',
        transDur: 0.22,
        captionOwner: 'motion',
        motionText: 'Leave one loop open tonight, and watch your brain drag you back tomorrow.',
        cam: { from: { zoom: 1.0 }, to: { zoom: 1.03 } },
        draw({ stage: { overlayCtx: c }, t }) {
          drawGrid(c, false);
          const pIn = easeOut(t, s06 + 0.05, 0.42);
          const pDrag = easeOut(t, tDrag - 0.18, 0.55);
          const glow = 0.5 + 0.5 * Math.sin(t * 9);

          // Left motif: 23:15 TONIGHT + 270° broken ring (echoes S01!)
          c.fillStyle = PAL.mutedLight;
          c.font = `700 28px ${FONT.mono}`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('23:15  TONIGHT', 410, 240);

          drawOpenRing(c, 410, 480, 160, 24, PAL.signal, 'rgba(17,17,16,0.12)', (t - s06) * 0.9 - 0.3, Math.PI * 0.44, glow);
          c.fillStyle = PAL.ink;
          c.font = `900 44px ${FONT.display}`;
          c.fillText('1 LOOP', 410, 466);
          c.fillStyle = PAL.burnt;
          c.font = `700 24px ${FONT.mono}`;
          c.fillText('OPEN', 410, 514);

          // Magnetic tension pull arrow stretching to TOMORROW
          if (pDrag > 0.02) {
            const x0 = 610;
            const x1 = x0 + 500 * pDrag;
            c.strokeStyle = PAL.ink;
            c.lineWidth = 8;
            c.beginPath();
            c.moveTo(x0, 480);
            c.lineTo(x1, 480);
            c.stroke();
            c.fillStyle = PAL.signal;
            c.beginPath();
            c.moveTo(x1 + 26, 480);
            c.lineTo(x1 - 12, 456);
            c.lineTo(x1 - 12, 504);
            c.closePath();
            c.fill();
            c.fillStyle = PAL.burnt;
            c.font = `700 22px ${FONT.mono}`;
            c.fillText('DRAGS YOU BACK', (x0 + x1) / 2, 440);
          }

          // Right target: 08:30 TOMORROW
          if (pDrag > 0.25) {
            c.save();
            c.globalAlpha = clamp((pDrag - 0.25) / 0.65);
            c.fillStyle = PAL.ink;
            c.fillRect(1170, 320, 570, 320);
            c.fillStyle = PAL.signal;
            c.fillRect(1170, 320, 570, 12);
            c.fillStyle = PAL.signal;
            c.font = `700 26px ${FONT.mono}`;
            c.textAlign = 'left';
            c.fillText('08:30  TOMORROW', 1220, 396);
            c.fillStyle = PAL.paper;
            c.font = `900 84px ${FONT.display}`;
            c.fillText('RESTART:', 1220, 496);
            c.fillStyle = PAL.signal;
            c.fillText('INSTANT.', 1220, 580);
            c.restore();
          }

          // Bottom clean headline anchor carrying exact spoken frame
          c.textAlign = 'left';
          c.textBaseline = 'alphabetic';
          c.fillStyle = PAL.ink;
          c.font = `900 92px ${FONT.display}`;
          c.fillText(
            t < tDrag - 0.15 ? 'LEAVE ONE LOOP OPEN TONIGHT.' : 'WATCH YOUR BRAIN DRAG YOU BACK.',
            180,
            820 + (1 - pIn) * 20
          );
          c.fillStyle = PAL.signal;
          c.fillRect(180, 848, 1240 * (t < tDrag - 0.15 ? pIn : 1), 12);
        },
      },
    ],
  };
});
