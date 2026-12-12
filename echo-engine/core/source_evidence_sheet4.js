// ECHO Engine — Stitch Sheet 04: Source Evidence & Context (Canvas 2D)
import { PAL, FONT } from './theme.js';
import { clamp01, easeMaskReveal } from './motion.js';

function fittedText(ctx, text, x, y, maxW, font, color, align = 'left') {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if (maxW > 0) ctx.fillText(String(text), x, y, maxW);
  else ctx.fillText(String(text), x, y);
  ctx.restore();
}

function hardShadowBox(ctx, x, y, w, h, fill, shadowColor = '#1C1C1A', offset = 4, border = null) {
  ctx.save();
  if (shadowColor && offset > 0) {
    ctx.fillStyle = shadowColor;
    ctx.fillRect(x + offset, y + offset, w, h);
  }
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
  }
  ctx.restore();
}

/**
 * Sheet 04 Component 01 — Annotated Macro Seam View (reticle + horizontal leader + callout card + footer)
 */
export function annotatedMacroSeam(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('annotatedMacroSeam');
  ctx.recordEchoPanel?.(rect);
  const p = easeMaskReveal(clamp01(progress));

  ctx.save();
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, '#E4E2DC', '#1C1C1A', 5);

  const img = data.img;
  if (img && img.width > 0) {
    ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h);
  } else {
    // High-contrast monochrome macro hinge-seam vector fallback
    ctx.fillStyle = '#2B2B27';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.fillStyle = '#52514A';
    ctx.fillRect(rect.x + 12, rect.y + 12, rect.w * 0.36, rect.h - 24);
    ctx.fillRect(rect.x + rect.w * 0.41, rect.y + 12, rect.w * 0.56, rect.h - 24);
    ctx.fillStyle = '#111110';
    ctx.fillRect(rect.x + rect.w * 0.38, rect.y + 12, rect.w * 0.025, rect.h - 24);
  }

  // Top coordinate & frame chips
  ctx.fillStyle = 'rgba(0,0,0,0.90)';
  ctx.fillRect(rect.x + 14, rect.y + 14, 210, 24);
  fittedText(ctx, data.coords || 'COORDS [X:104.2 / Y:88.0]', rect.x + 22, rect.y + 30, 194, `500 12px ${FONT.mono}`, '#FFFFFF');

  ctx.fillStyle = PAL.signal;
  ctx.fillRect(rect.x + rect.w - 134, rect.y + 14, 120, 24);
  fittedText(ctx, data.frameTag || 'FRAME: 0142', rect.x + rect.w - 74, rect.y + 30, 108, `500 12px ${FONT.mono}`, '#1B1C18', 'center');

  // Target reticle + horizontal leader + callout card
  const tx = rect.x + rect.w * (data.targetX ?? 0.39);
  const ty = rect.y + rect.h * (data.targetY ?? 0.52);
  ctx.fillStyle = PAL.signal;
  ctx.fillRect(tx - 8, ty - 8, 16, 16);
  ctx.fillStyle = '#000000';
  ctx.fillRect(tx - 3, ty - 3, 6, 6);

  const lineLen = Math.max(24, (rect.w * 0.16) * p);
  ctx.fillStyle = PAL.signal;
  ctx.fillRect(tx + 8, ty - 1, lineLen, 2.5);

  if (p > 0.25) {
    const cx = tx + 8 + lineLen;
    const cw = Math.min(290, rect.x + rect.w - cx - 16);
    const ch = 68;
    hardShadowBox(ctx, cx, ty - ch * 0.5, cw, ch, '#000000', PAL.signal, 3);
    fittedText(ctx, data.calloutTitle || '▲ MICRO-TOLERANCE GAP', cx + 10, ty - 14, cw - 20, `500 12px ${FONT.mono}`, PAL.signal);
    fittedText(ctx, data.calloutMetric || 'WIDTH: 0.40MM [±0.02MM]', cx + 10, ty + 6, cw - 20, `500 12px ${FONT.mono}`, '#EAE8E1');
    fittedText(ctx, data.calloutStatus || 'TENSILE TEAR DETECTED', cx + 10, ty + 24, cw - 20, `500 12px ${FONT.mono}`, '#FFB59B');
  }

  // Bottom strip
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.fillRect(rect.x + 14, rect.y + rect.h - 36, rect.w - 28, 24);
  fittedText(ctx, data.leftStatus || 'FIELD-EVAL: VALIDATED', rect.x + 24, rect.y + rect.h - 19, rect.w * 0.45, `500 12px ${FONT.mono}`, '#FFFFFF');
  fittedText(ctx, data.rightStatus || 'SUB-PIXEL COMPLIANT', rect.x + rect.w - 24, rect.y + rect.h - 19, rect.w * 0.45, `500 12px ${FONT.mono}`, PAL.signal, 'right');
  ctx.restore();
}

/**
 * Sheet 04 Component 02 — Research Source Crop + Delta Overlay + Attribution Strip
 */
export function researchSourceCrop(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('researchSourceCrop');
  ctx.recordEchoPanel?.(rect);
  const p = easeMaskReveal(clamp01(progress));

  ctx.save();
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, '#EAE8E1', '#1C1C1A', 4);
  const crop = { x: rect.x + 12, y: rect.y + 12, w: rect.w - 24, h: rect.h - 56 };
  ctx.fillStyle = '#F0EEE7';
  ctx.fillRect(crop.x, crop.y, crop.w, crop.h);

  if (data.img && data.img.width > 0) {
    ctx.drawImage(data.img, crop.x, crop.y, crop.w, crop.h);
  } else {
    // 1970s ledger vector crop fallback
    ctx.strokeStyle = 'rgba(27,28,24,0.35)';
    ctx.lineWidth = 1;
    for (let r = 1; r <= 5; r++) {
      const ry = crop.y + (crop.h * r) / 6;
      ctx.beginPath(); ctx.moveTo(crop.x + 14, ry); ctx.lineTo(crop.x + crop.w - 14, ry); ctx.stroke();
    }
    for (let c = 1; c <= 4; c++) {
      const cx = crop.x + (crop.w * c) / 5;
      ctx.beginPath(); ctx.moveTo(cx, crop.y + 10); ctx.lineTo(cx, crop.y + crop.h - 10); ctx.stroke();
    }
  }

  if (p > 0.1) {
    hardShadowBox(ctx, crop.x + 36, crop.y + 32, Math.min(260, crop.w * 0.56), 30, '#000000', PAL.signal, 3);
    ctx.fillStyle = PAL.signal;
    ctx.fillRect(crop.x + 48, crop.y + 42, 10, 10);
    fittedText(ctx, data.badge || 'OFFSET DELTA: +1.28PX', crop.x + 68, crop.y + 52, 210, `500 13px ${FONT.mono}`, '#FFFFFF');
  }

  const attrY = rect.y + rect.h - 16;
  ctx.fillStyle = '#DCDAD3';
  ctx.fillRect(rect.x + 12, attrY - 18, 44, 22);
  fittedText(ctx, 'SRC', rect.x + 34, attrY - 2, 36, `500 12px ${FONT.mono}`, '#464742', 'center');
  fittedText(ctx, data.citation || 'MIT Kinetic Studies Lab, Doc Series G-4 (1978)', rect.x + 68, attrY - 2, rect.w - 240, `500 14px ${FONT.reading}`, '#1B1C18');
  fittedText(ctx, data.ocrTag || '[CERTIFIED OCR]', rect.x + rect.w - 12, attrY - 2, 160, `500 12px ${FONT.mono}`, PAL.burnt, 'right');
  ctx.restore();
}

/**
 * Sheet 04 Component 03 — Artifact ID Tag & Raw Jagged Paper Edge Strip
 */
export function artifactIdTag(ctx, rect, data = {}) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('artifactIdTag');
  ctx.recordEchoPanel?.(rect);
  ctx.save();
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h - 8, '#FFFFFF', PAL.signal, 4);
  ctx.fillStyle = '#000000';
  ctx.fillRect(rect.x + 14, rect.y + 12, 196, 26);
  ctx.fillStyle = PAL.signal;
  ctx.fillRect(rect.x + 24, rect.y + 20, 10, 10);
  fittedText(ctx, data.id || '[SPEC-04-ID-882]', rect.x + 42, rect.y + 30, 160, `500 13px ${FONT.mono}`, '#FFFFFF');
  fittedText(ctx, `LATERAL PIN: ${data.pin || 'AXIS-V4'}`, rect.x + rect.w - 14, rect.y + 30, 220, `500 13px ${FONT.mono}`, '#1B1C18', 'right');
  if (data.note) {
    fittedText(ctx, data.note, rect.x + 14, rect.y + rect.h - 20, rect.w - 28, `500 15px ${FONT.reading}`, '#1B1C18');
  }
  // Jagged hatched lower edge
  ctx.fillStyle = '#E4E2DC';
  ctx.fillRect(rect.x, rect.y + rect.h - 8, rect.w, 8);
  ctx.fillStyle = 'rgba(28,28,26,0.40)';
  for (let hx = rect.x; hx < rect.x + rect.w; hx += 10) {
    ctx.fillRect(hx, rect.y + rect.h - 8, 4, 8);
  }
  ctx.restore();
}

/**
 * Sheet 04 Component 04 — Bill of Materials Ledger + Rotated Brutalist Verification Stamp
 */
export function stampedBomLedger(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  ctx.recordEchoWidget?.('stampedBomLedger');
  ctx.recordEchoPanel?.(rect);
  const p = easeMaskReveal(clamp01(progress));
  const rows = data.rows || [
    ['01 // ACTUATOR BASE (TITANIUM)', 'QTY: 02 // $440.00', false],
    ['02 // HIGH-TORQUE ROTOR BUSHING', 'QTY: 08 // $118.50', false],
    ['03 // OPTICAL SHAFT ENCODER 4K', 'QTY: 01 // $890.00', false],
    ['04 // CONVERSION BRACKET', 'QTY: 01 // DEFECTIVE', true],
  ];

  ctx.save();
  hardShadowBox(ctx, rect.x, rect.y, rect.w, rect.h, '#FFFFFF', '#1C1C1A', 5);
  fittedText(ctx, data.title || 'BILL OF MATERIALS // SLATE #09', rect.x + 20, rect.y + 32, rect.w * 0.72, `900 26px ${FONT.display}`, '#000000');
  fittedText(ctx, data.serial || 'SERIAL: 994-004-KT-2024', rect.x + 20, rect.y + 52, rect.w * 0.65, `500 12px ${FONT.mono}`, '#464742');

  ctx.fillStyle = '#000000';
  ctx.fillRect(rect.x + rect.w - 130, rect.y + 18, 110, 22);
  fittedText(ctx, 'PHYSICAL LOG', rect.x + rect.w - 75, rect.y + 33, 100, `500 12px ${FONT.mono}`, '#FFFFFF', 'center');

  const rowStart = rect.y + 78;
  const rowGap = (rect.h - 122) / Math.max(1, rows.length);
  rows.forEach(([lbl, val, alert], i) => {
    const ry = rowStart + i * rowGap;
    fittedText(ctx, lbl, rect.x + 20, ry + 16, rect.w * 0.58, `500 13px ${FONT.mono}`, '#1B1C18');
    fittedText(ctx, val, rect.x + rect.w - 20, ry + 16, rect.w * 0.36, `500 13px ${FONT.mono}`, alert ? PAL.burnt : '#1B1C18', 'right');
    ctx.fillStyle = '#EAE8E1';
    ctx.fillRect(rect.x + 20, ry + rowGap - 4, rect.w - 40, 1);
  });

  fittedText(ctx, data.auditor || 'AUDITED BY: OPERATOR-08', rect.x + 20, rect.y + rect.h - 16, rect.w * 0.45, `500 12px ${FONT.mono}`, '#464742');
  fittedText(ctx, data.checksum || 'CHECKSUM: 0xEE7F4A', rect.x + rect.w - 20, rect.y + rect.h - 16, rect.w * 0.45, `500 12px ${FONT.mono}`, '#000000', 'right');

  // Rotated Brutalist Stamp Overlay (-8 deg)
  if (p > 0.15) {
    ctx.save();
    ctx.globalAlpha = clamp01((p - 0.15) / 0.25);
    ctx.translate(rect.x + rect.w * 0.62, rect.y + rect.h * 0.24);
    ctx.rotate((-8 * Math.PI) / 180);
    const sw = Math.min(340, rect.w * 0.56);
    const sh = 62;
    hardShadowBox(ctx, -sw * 0.5, -sh * 0.5, sw, sh, PAL.burnt, '#1C1C1A', 4);
    fittedText(ctx, data.stampTitle || 'VERIFIED // LAB 04', 0, -2, sw - 20, `900 24px ${FONT.display}`, '#FFFFFF', 'center');
    fittedText(ctx, data.stampSub || 'DEFECT RECORDED // SUBJ-9', 0, 20, sw - 20, `500 11px ${FONT.mono}`, '#FFDBCF', 'center');
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Sheet 04 Component 05 — Layered Mechanism Schematic with Margin Annotation Rail
 */
export function layeredMechanismSchematic(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  const p = clamp01(progress);
  const layers = data.layers || [
    { rail: 'L.01 STACK', meta: 'ROTATION: +45°', title: '01 // TOP BEZEL RING', tag: 'OFFSET: 14MM' },
    { rail: 'L.02 CORE', meta: 'TENSION: 42N', title: '02 // DUAL-STAGE FLYWHEEL', tag: 'DYNAMIC TORQUE' },
    { rail: 'L.03 BASE', meta: 'DAMPING: 0.85', title: '03 // CHASSIS SLEEVE', tag: 'GROUNDED' },
  ];
  const activeIdx = data.active ?? Math.min(layers.length - 1, Math.floor(p * layers.length));

  ctx.save();
  const railW = Math.min(130, rect.w * 0.22);
  const box = { x: rect.x + railW + 14, y: rect.y, w: rect.w - railW - 14, h: rect.h };
  ctx.recordEchoWidget?.('layeredMechanismSchematic');
  ctx.recordEchoPanel?.(box);
  hardShadowBox(ctx, box.x, box.y, box.w, box.h, '#EAE8E1', '#1C1C1A', 4);
  fittedText(ctx, data.title || 'LAYER DECONSTRUCTION', box.x + 16, box.y + 28, box.w - 130, `500 13px ${FONT.mono}`, '#000000');
  ctx.fillStyle = '#000000';
  ctx.fillRect(box.x + box.w - 110, box.y + 12, 94, 22);
  fittedText(ctx, `Z-INDEX [${layers.length}]`, box.x + box.w - 63, box.y + 27, 86, `500 12px ${FONT.mono}`, '#FFFFFF', 'center');

  const topY = box.y + 48;
  const gap = 12;
  const lh = (box.h - 90 - gap * (layers.length - 1)) / layers.length;
  layers.forEach((ly, i) => {
    const ry = topY + i * (lh + gap);
    const active = i === activeIdx;
    // Left unboxed margin annotation rail
    fittedText(ctx, ly.rail, rect.x + 4, ry + lh * 0.42, railW - 8, `500 13px ${FONT.mono}`, active ? '#000000' : PAL.burnt);
    fittedText(ctx, ly.meta, rect.x + 4, ry + lh * 0.72, railW - 8, `500 12px ${FONT.mono}`, '#464742');

    // Right stacked Z-index plate with progressive indentation
    const indent = i * 16;
    hardShadowBox(
      ctx,
      box.x + 16 + indent,
      ry,
      box.w - 32 - indent,
      lh,
      active ? '#000000' : (i === 0 ? '#FFFFFF' : '#F0EEE7'),
      active ? PAL.signal : '#1C1C1A',
      3
    );
    fittedText(ctx, ly.title, box.x + 28 + indent, ry + lh * 0.58, (box.w - 64 - indent) * 0.65, `500 13px ${FONT.mono}`, active ? PAL.signal : '#1B1C18');
    fittedText(ctx, ly.tag, box.x + box.w - 28, ry + lh * 0.58, (box.w - 64 - indent) * 0.35, `500 12px ${FONT.mono}`, active ? '#FFFFFF' : (i === 0 ? PAL.burnt : '#464742'), 'right');
  });

  fittedText(ctx, data.protocol || 'ASSEMBLY PROTOCOL: ISO-9002', box.x + 16, box.y + box.h - 14, box.w * 0.5, `500 12px ${FONT.mono}`, '#464742');
  fittedText(ctx, 'ALL ARTIFACTS PARALLEL', box.x + box.w - 16, box.y + box.h - 14, box.w * 0.45, `500 12px ${FONT.mono}`, '#000000', 'right');
  ctx.restore();
}

/**
 * Sheet 04 Component 06 — Dual Variant Comparison (Sample A Original vs Sample B Δ Shift Registration)
 */
export function dualVariantComparison(ctx, rect, data = {}, progress = 1) {
  if (!rect || rect.w <= 0 || rect.h <= 0) return;
  const p = easeMaskReveal(clamp01(progress));

  ctx.save();
  const gap = 16;
  const cw = (rect.w - gap) * 0.5;
  const left = { x: rect.x, y: rect.y, w: cw, h: rect.h };
  const right = { x: rect.x + cw + gap, y: rect.y, w: cw, h: rect.h };
  ctx.recordEchoWidget?.('dualVariantComparison');
  ctx.recordEchoPanel?.(left);
  ctx.recordEchoPanel?.(right);

  // Sample A
  hardShadowBox(ctx, left.x, left.y, left.w, left.h, '#F6F4EC', '#1C1C1A', 4);
  ctx.fillStyle = '#000000';
  ctx.fillRect(left.x, left.y, left.w, 28);
  fittedText(ctx, data.leftHead || 'SAMPLE A', left.x + 12, left.y + 19, left.w * 0.5, `500 12px ${FONT.mono}`, PAL.signal);
  fittedText(ctx, data.leftPass || 'PASS 01', left.x + left.w - 12, left.y + 19, left.w * 0.4, `500 12px ${FONT.mono}`, '#E4E2DC', 'right');

  const artA = { x: left.x, y: left.y + 28, w: left.w, h: left.h - 80 };
  ctx.fillStyle = '#EAE8E1';
  ctx.fillRect(artA.x, artA.y, artA.w, artA.h);
  if (data.imgA && data.imgA.width > 0) {
    ctx.drawImage(data.imgA, artA.x, artA.y, artA.w, artA.h);
  } else {
    ctx.strokeStyle = '#1B1C18';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(artA.x + artA.w * 0.5, artA.y + artA.h * 0.5, Math.min(artA.w, artA.h) * 0.30, 0, Math.PI * 2); ctx.stroke();
  }
  // Corner L registration marks
  ctx.strokeStyle = PAL.signal;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(artA.x + 12, artA.y + 24); ctx.lineTo(artA.x + 12, artA.y + 12); ctx.lineTo(artA.x + 24, artA.y + 12);
  ctx.moveTo(artA.x + artA.w - 24, artA.y + artA.h - 12); ctx.lineTo(artA.x + artA.w - 12, artA.y + artA.h - 12); ctx.lineTo(artA.x + artA.w - 12, artA.y + artA.h - 24);
  ctx.stroke();

  ctx.fillStyle = '#000000';
  ctx.fillRect(artA.x + 10, artA.y + artA.h - 26, 86, 20);
  fittedText(ctx, data.leftTime || 'T: 0.000S', artA.x + 53, artA.y + artA.h - 12, 78, `500 11px ${FONT.mono}`, '#FFFFFF', 'center');
  fittedText(ctx, data.leftTitle || 'ORIGINAL STATE', left.x + 12, left.y + left.h - 30, left.w - 24, `500 13px ${FONT.mono}`, '#000000');
  fittedText(ctx, data.leftMeta || 'ANGLE: 00.00°', left.x + 12, left.y + left.h - 12, left.w - 24, `500 12px ${FONT.mono}`, '#464742');

  // Sample B (Modified)
  hardShadowBox(ctx, right.x, right.y, right.w, right.h, '#F6F4EC', PAL.signal, 4);
  ctx.fillStyle = PAL.burnt;
  ctx.fillRect(right.x, right.y, right.w, 28);
  fittedText(ctx, data.rightHead || 'SAMPLE B', right.x + 12, right.y + 19, right.w * 0.5, `500 12px ${FONT.mono}`, '#FFFFFF');
  fittedText(ctx, data.rightPass || 'MODIFIED', right.x + right.w - 12, right.y + 19, right.w * 0.4, `500 12px ${FONT.mono}`, '#FFDBCF', 'right');

  const artB = { x: right.x, y: right.y + 28, w: right.w, h: right.h - 80 };
  ctx.fillStyle = '#EAE8E1';
  ctx.fillRect(artB.x, artB.y, artB.w, artB.h);
  if (data.imgB && data.imgB.width > 0) {
    ctx.drawImage(data.imgB, artB.x, artB.y, artB.w, artB.h);
  } else {
    ctx.save();
    ctx.translate(artB.x + artB.w * 0.5, artB.y + artB.h * 0.5);
    ctx.rotate((15.4 * p * Math.PI) / 180);
    ctx.strokeStyle = '#1B1C18';
    ctx.lineWidth = 2;
    const rr = Math.min(artB.w, artB.h) * 0.30;
    ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-rr, 0); ctx.lineTo(rr, 0); ctx.stroke();
    ctx.restore();
  }

  // Signal Orange dashed registration frame & delta chip
  ctx.strokeStyle = PAL.signal;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  ctx.strokeRect(artB.x + 12, artB.y + 12, artB.w - 24, artB.h - 24);
  ctx.setLineDash([]);
  if (p > 0.2) {
    ctx.fillStyle = PAL.signal;
    ctx.fillRect(artB.x + artB.w * 0.5 - 78, artB.y + artB.h * 0.5 - 12, 156, 24);
    fittedText(ctx, data.deltaTag || 'Δ +15.4° SHIFT', artB.x + artB.w * 0.5, artB.y + artB.h * 0.5 + 4, 144, `500 12px ${FONT.mono}`, '#1B1C18', 'center');
  }
  ctx.fillStyle = PAL.burnt;
  ctx.fillRect(artB.x + artB.w - 96, artB.y + artB.h - 26, 86, 20);
  fittedText(ctx, data.rightTime || 'T: 0.125S', artB.x + artB.w - 53, artB.y + artB.h - 12, 78, `500 11px ${FONT.mono}`, '#FFFFFF', 'center');

  fittedText(ctx, data.rightTitle || 'ECCENTRIC BEND', right.x + 12, right.y + right.h - 30, right.w - 24, `500 13px ${FONT.mono}`, PAL.burnt);
  fittedText(ctx, data.rightMeta || 'DEVIATION: 1.84MM', right.x + 12, right.y + right.h - 12, right.w - 24, `500 12px ${FONT.mono}`, '#464742');
  ctx.restore();
}
