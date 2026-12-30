// =============================================================================
// RE01/Selwick — The Dry Footprint Part 2 (Rigid Revision): Sets & Props
// Canonical flush bone-dry print shape shared across Hook (S01), Flashback (S07),
// and Ending (S10b), plus visibly wet plank/puddle sheen & yellow coat cuff clue.
// =============================================================================
import { box, cylinder, torus, pack, draw, prod, I, ry, rx } from '../runtime.js';

// Shared canonical heel-less rounded-rectangle sole geometry (flush 0.004m thick!)
// Matches the exact footprint dimensions of the red-hot iron boot-plate (0.16 x 0.32m).
function emitFlushDryPrint(x, y, z, yaw = 0) {
  // Base thin matte chalk-pale core (flush against wet wood/cobble, zero blocky step!)
  // Uses layered flush micro-thin chamfered edge to suggest a clean pressed sole mark.
  const fy = y + 0.003;
  box(x, fy, z, 0.145, 0.004, 0.30, 'DDD5C6', 0.24);
  box(x, fy + 0.0006, z, 0.162, 0.0025, 0.27, 'ECE5D8', 0.26);
  // Subtle pale dry outer heat-ring halo against dark wet surface
  box(x, fy - 0.0008, z, 0.184, 0.0018, 0.33, '7E7A72', 0.06);
  void yaw;
}

export function buildSets() {
  // 1. Boarding-house narrow hallway & staircase (S01a–c, S02a–b)
  box(0, -0.06, -1.6, 4.4, 0.12, 8.8, '2D201A');
  for (let i = -5; i <= 5; i++) {
    // Rich dark wet wood planks with low roughness contrast
    box(i * 0.36, 0.004, -1.6, 0.34, 0.010, 8.4, i % 2 ? '3A2920' : '2E2018');
  }
  // Visibly wet dark puddle sheen patches right beside the steaming dry threshold print!
  cylinder(-0.18, 0.0105, 1.38, 0.34, 0.002, 24, '1A2732', 0.08);
  cylinder(0.24, 0.0105, 0.92, 0.38, 0.002, 24, '1C2B38', 0.08);
  cylinder(-0.08, 0.0105, 0.42, 0.44, 0.002, 24, '18242E', 0.08);
  cylinder(0.20, 0.0105, 1.62, 0.26, 0.002, 20, '203140', 0.08);

  // Entry wall (hollow 4-segment doorway at z = 1.9)
  box(-1.38, 1.8, 1.9, 1.62, 3.6, 0.18, '233238');
  box(1.38, 1.8, 1.9, 1.62, 3.6, 0.18, '233238');
  box(0, 2.95, 1.9, 1.24, 1.32, 0.18, '233238');
  box(-0.60, 1.12, 1.88, 0.09, 2.28, 0.24, '3A2418');
  box(0.60, 1.12, 1.88, 0.09, 2.28, 0.24, '3A2418');
  box(0, 2.28, 1.88, 1.32, 0.12, 0.26, '3A2418');

  // Side walls + wainscoting
  for (const s of [-1, 1]) {
    box(s * 1.95, 2.2, -1.6, 0.2, 4.4, 8.6, '202F36');
    box(s * 1.83, 0.55, -1.6, 0.06, 1.1, 8.4, '3E281C');
    box(s * 1.81, 1.12, -1.6, 0.09, 0.06, 8.4, '543826');
  }
  // Closed bedroom door marked "2" on left wall at z = -1.35
  box(-1.82, 1.12, -1.35, 0.08, 2.18, 0.96, '4A3020');
  box(-1.77, 1.12, -0.84, 0.08, 2.26, 0.09, '321F14');
  box(-1.77, 1.12, -1.86, 0.08, 2.26, 0.09, '321F14');
  box(-1.77, 2.26, -1.35, 0.08, 0.10, 1.12, '321F14');
  box(-1.76, 1.62, -1.35, 0.03, 0.24, 0.20, 'C89A48', 0.12);
  cylinder(-1.74, 1.02, -0.96, 0.038, 0.06, 16, 'D4A653', 0.15);

  // Narrow ascending wooden staircase from z = -0.1 to z = -3.7 (wet dark treads)
  for (let i = 0; i < 12; i++) {
    const sy = 0.18 + i * 0.19;
    const sz = -0.25 - i * 0.30;
    box(0, sy / 2, sz, 1.56, sy, 0.30, i % 2 ? '3D2B22' : '31221B');
    box(0, sy + 0.008, sz + 0.13, 1.60, 0.024, 0.05, '543B2E');
    // Thin wet sheen band across stair tread
    if (i < 5) box(0, sy + 0.011, sz - 0.02, 1.48, 0.002, 0.18, '1D2C39', 0.06);
  }
  // Right-side handrail + balusters
  for (let i = 0; i < 6; i++) {
    const sy = 0.18 + i * 0.38;
    const sz = -0.25 - i * 0.60;
    cylinder(0.76, sy + 0.45, sz, 0.025, 0.90, 12, '382418');
  }
  box(0.76, 2.02, -1.9, 0.07, 0.06, 3.8, '49301F');
  box(0, 3.0, -4.9, 4.4, 6.0, 0.2, '1B282E');
  box(0, 4.2, -1.6, 4.4, 0.2, 8.8, '172026');
  box(0, -0.05, 3.3, 4.2, 0.1, 2.6, '1A232B');

  // Flush canonical bone-dry footprints climbing wet floor -> stairs!
  const prints = [
    [-0.10, 0.010, 1.38], [0.16, 0.010, 0.84], [-0.12, 0.010, 0.28],
    [0.14, 0.20, -0.25], [-0.14, 0.39, -0.55], [0.14, 0.58, -0.85],
    [-0.14, 0.77, -1.15], [0.14, 0.96, -1.45], [-0.14, 1.15, -1.75],
    [0.14, 1.34, -2.05], [-0.14, 1.53, -2.35], [0.14, 1.72, -2.65],
  ];
  for (const [px, py, pz] of prints) emitFlushDryPrint(px, py, pz);

  // Overhead warm hallway bulb fixture
  cylinder(0, 3.65, -2.8, 0.02, 0.85, 12, '1A1E22');
  cylinder(0, 3.16, -2.8, 0.08, 0.14, 16, 'FFD48A', 0.95);
  const hallwaySet = pack();

  // Opening Clue Prop: Vivid frayed yellow oilskin coat hem + straight cuff vanishing past door (S01c!)
  box(0, 0.42, 0, 0.36, 0.62, 0.16, 'E8B429', 0.22);
  box(0.18, 0.36, -0.06, 0.16, 0.36, 0.16, 'F2C13A', 0.22); // straight sleeve cuff
  box(0.18, 0.19, -0.06, 0.17, 0.04, 0.17, '8F6412');       // cuff band
  box(-0.08, 0.42, -0.085, 0.035, 0.58, 0.02, '9E7012');    // placket seam
  for (let i = -3; i <= 2; i++) {
    box(i * 0.055, 0.07, 0.02, 0.036, 0.09 + (Math.abs(i) % 2) * 0.04, 0.04, 'C9941A', 0.14);
  }
  const coatEdgeMesh = pack();

  // 2. Attic Landing & Padlocked Door (S03a–b)
  box(0, -0.05, 0.2, 3.8, 0.1, 3.6, '442E22');
  for (let i = -4; i <= 4; i++) box(i * 0.38, 0.005, 0.2, 0.36, 0.012, 3.4, i % 2 ? '523828' : '3E2A1E');
  box(-1.26, 1.65, -0.9, 1.48, 3.3, 0.18, '233238');
  box(1.26, 1.65, -0.9, 1.48, 3.3, 0.18, '233238');
  box(0, 2.76, -0.9, 1.16, 1.08, 0.18, '233238');
  box(-0.56, 1.11, -0.84, 0.10, 2.26, 0.22, '3D271B');
  box(0.56, 1.11, -0.84, 0.10, 2.26, 0.22, '3D271B');
  box(0, 2.25, -0.84, 1.24, 0.11, 0.24, '3D271B');
  // Ember-orange stove light slit plane inside cracked attic doorway
  box(0, 1.1, -1.65, 2.6, 2.8, 0.1, '5E240E', 0.85);
  box(0.32, 1.1, -1.18, 0.55, 2.2, 0.04, 'FF8736', 0.92);
  box(-0.52, 1.18, -0.71, 0.10, 0.24, 0.04, '3B4248');
  cylinder(-0.48, 1.18, -0.68, 0.022, 0.06, 16, '525B61');
  box(-1.85, 1.65, 0.2, 0.16, 3.3, 3.6, '1E2B31');
  box(1.85, 1.65, 0.2, 0.16, 3.3, 3.6, '1E2B31');
  box(0, 3.25, 0.2, 3.8, 0.18, 3.6, '172025');
  const atticLandingSet = pack();

  // Attic wooden door leaf (pivoted cleanly from left hinge [-0.50, 0, -0.84]!)
  box(0.50, 1.10, 0, 1.0, 2.18, 0.08, '583928');
  for (const x of [0.18, 0.50, 0.82]) box(x, 1.10, 0.045, 0.03, 2.12, 0.02, '3B2418');
  for (const y of [0.45, 1.72]) box(0.50, y, 0.048, 0.92, 0.08, 0.025, '3A2419');
  box(0.10, 1.18, 0.06, 0.16, 0.06, 0.03, '3B4248');
  box(0.82, 1.10, 0.055, 0.10, 0.08, 0.04, 'B88E40', 0.12); // brass push plate / handle
  const atticDoorLeaf = pack();

  // Smooth high-segment Brass Padlock
  box(0, -0.075, 0, 0.125, 0.13, 0.055, 'C9983A', 0.10);
  box(0, -0.085, 0.029, 0.022, 0.042, 0.008, '1A1610');
  cylinder(0, -0.075, 0.029, 0.014, 0.01, 16, '1A1610');
  torus(0.012, 0.01, 0, 0.046, 0.012, 24, 12, 'D9B05B', 0.12, 'z');
  const padlockMesh = pack();

  // 3. Edda's Attic Workroom (S04a–b, S05a–d, S06a–b)
  box(0, -0.06, 0, 5.6, 0.12, 5.4, '4F3526');
  for (let i = -7; i <= 7; i++) box(i * 0.36, 0.005, 0, 0.34, 0.012, 5.2, i % 2 ? '5E402E' : '462E20');
  box(0, 1.6, -2.55, 5.6, 3.2, 0.18, '263038');
  box(-1.55, 1.68, -2.42, 0.96, 1.02, 0.09, '4E779A', 0.68); // cool cyan rain dormer
  box(-1.55, 1.68, -2.37, 0.05, 1.06, 0.05, '1D262B');
  box(-1.55, 1.68, -2.37, 1.0, 0.05, 0.05, '1D262B');
  box(-1.55, 1.16, -2.34, 1.08, 0.07, 0.14, '3E281B');
  for (let z = -2.0; z <= 2.0; z += 1.0) {
    box(-1.7, 2.75, z, 2.4, 0.18, 0.14, '3D2719');
    box(1.7, 2.75, z, 2.4, 0.18, 0.14, '3D2719');
  }
  box(0, 3.35, 0, 5.6, 0.16, 5.4, '1D1F24');
  box(-2.75, 1.65, 0, 0.18, 3.3, 5.4, '222930');
  box(2.75, 1.65, 0, 0.18, 3.3, 5.4, '222930');
  box(-1.68, 1.65, 2.45, 2.18, 3.3, 0.18, '242D35');
  box(1.68, 1.65, 2.45, 2.18, 3.3, 0.18, '242D35');
  box(0, 2.78, 2.45, 1.24, 1.04, 0.18, '242D35');
  box(-0.58, 1.12, 2.42, 0.09, 2.28, 0.24, '3F291C');
  box(0.58, 1.12, 2.42, 0.09, 2.28, 0.24, '3F291C');
  box(0, 2.28, 2.42, 1.28, 0.12, 0.26, '3F291C');
  // Wet puddles beneath Edda's soaked boots in doorway
  cylinder(-0.18, 0.014, 1.98, 0.28, 0.006, 24, '1A2B38', 0.08);
  cylinder(0.20, 0.014, 2.04, 0.24, 0.006, 24, '162532', 0.08);

  // Cast-iron Attic Coal Stove
  const sx = -0.38, sz = -1.25;
  box(sx, 0.02, sz, 1.24, 0.04, 1.10, '2A2E33');
  for (const lx of [-0.34, 0.34]) {
    for (const lz of [-0.28, 0.28]) cylinder(sx + lx, 0.14, sz + lz, 0.042, 0.24, 14, '1B1E22');
  }
  cylinder(sx, 0.56, sz, 0.44, 0.62, 28, '22252A');
  cylinder(sx, 0.89, sz, 0.48, 0.06, 28, '2E3238');
  torus(sx, 0.89, sz, 0.47, 0.025, 28, 10, '1A1D21', 0, 'y');
  box(sx, 0.54, sz + 0.43, 0.34, 0.20, 0.04, 'FF5E1E', 0.96);
  for (const gx of [-0.10, 0, 0.10]) box(sx + gx, 0.54, sz + 0.455, 0.025, 0.22, 0.02, '181A1D');
  cylinder(sx, 0.935, sz, 0.35, 0.04, 24, 'FF4D1A', 0.95);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const r = (i % 3 === 0 ? 0.12 : 0.22);
    box(sx + Math.cos(a) * r, 0.965, sz + Math.sin(a) * r, 0.08, 0.045, 0.07, i % 2 ? 'FF6A1F' : '2A1A14', i % 2 ? 0.92 : 0.25);
  }
  cylinder(sx - 0.18, 2.08, sz - 0.16, 0.085, 2.4, 20, '262A2F');
  torus(sx - 0.18, 1.48, sz - 0.16, 0.092, 0.015, 20, 8, '1A1D21', 0, 'y');
  box(sx + 0.36, 0.94, sz + 0.14, 0.024, 0.024, 0.54, '2C3136');
  box(sx + 0.42, 0.94, sz + 0.14, 0.024, 0.024, 0.54, '2C3136');
  cylinder(sx + 0.39, 0.945, sz - 0.11, 0.038, 0.03, 14, '505861');

  // Scarred Wooden Attic Table
  const tx = 0.98, tz = -1.12;
  for (const lx of [-0.52, 0.52]) {
    for (const lz of [-0.36, 0.36]) box(tx + lx, 0.37, tz + lz, 0.08, 0.74, 0.08, '493020');
  }
  box(tx, 0.76, tz, 1.24, 0.06, 0.90, '68452F');
  box(tx - 0.04, 0.798, tz + 0.02, 0.54, 0.012, 0.68, 'EFE4C8', 0.25);
  box(tx + 0.36, 0.818, tz + 0.14, 0.12, 0.04, 0.08, 'A82424');
  cylinder(tx + 0.36, 0.875, tz + 0.14, 0.026, 0.10, 14, '6D201B');
  box(tx - 0.44, 0.806, tz - 0.24, 0.22, 0.024, 0.24, 'DFAA28', 0.16);
  const atticSet = pack();

  // 4. Flat Rectangular Heel-Less Red-Hot Iron Boot-Plates (S04b & S07)
  box(0, 0, 0, 0.162, 0.028, 0.31, '2C201C');
  box(0, 0.010, 0, 0.148, 0.018, 0.29, 'FF4F14', 0.98);
  box(0, 0.018, 0, 0.112, 0.010, 0.23, 'FFAA3B', 0.99);
  box(0, 0.026, -0.015, 0.080, 0.020, 0.036, '33241F');
  const hotPlateMesh = pack();

  // Heavy Iron Tongs
  box(-0.028, 0, -0.26, 0.022, 0.022, 0.54, '2A2E33');
  box(0.028, 0, -0.26, 0.022, 0.022, 0.54, '2A2E33');
  cylinder(0, 0, -0.52, 0.036, 0.03, 14, '4A525A');
  const tongsMesh = pack();

  // 5. Handheld Brass Oil Lamp
  cylinder(0, 0.03, 0, 0.09, 0.06, 20, 'C9983A', 0.14);
  cylinder(0, 0.13, 0, 0.064, 0.14, 18, 'FFE19E', 0.92);
  cylinder(0, 0.21, 0, 0.082, 0.03, 18, 'B8852E', 0.14);
  cylinder(0, 0.25, 0, 0.036, 0.055, 16, '966B24');
  torus(0, 0.285, 0, 0.055, 0.010, 20, 8, 'D8AD54', 0.16, 'z');
  const lampMesh = pack();

  // 6. Malik's Watchman Brass Lantern
  box(0, 0, 0, 0.17, 0.22, 0.17, 'FFCE75', 0.96);
  box(0, 0.13, 0, 0.23, 0.04, 0.23, '243038');
  box(0, -0.13, 0, 0.22, 0.04, 0.22, '243038');
  for (const cx of [-0.085, 0.085]) {
    for (const cz of [-0.085, 0.085]) box(cx, 0, cz, 0.022, 0.24, 0.022, '26323B');
  }
  torus(0, 0.185, 0, 0.065, 0.012, 20, 8, 'C9983A', 0.15, 'z');
  const malikLanternMesh = pack();

  // 7. Frayed Vivid Yellow Oilskin Coat (draped over Edda's rigid outstretched arms in S06b!)
  box(0, 0, 0, 0.56, 0.42, 0.22, 'E2AD29', 0.18);
  box(0, 0.19, 0.08, 0.58, 0.09, 0.18, 'F0BF3C', 0.20);
  box(0, 0, 0.115, 0.04, 0.40, 0.02, 'A87918');
  for (let i = -3; i <= 3; i++) {
    box(i * 0.075, -0.25, 0.02, 0.045, 0.10 + (Math.abs(i) % 2) * 0.04, 0.04, 'C8931E', 0.12);
  }
  const coatDrapedMesh = pack();

  // Rigid yellow oilskin coat torso shell (sized precisely to Kiran GLB scale 0.89!)
  box(0, 1.15, 0, 0.53, 0.56, 0.31, 'E2AD29', 0.16);
  box(0, 0.86, 0, 0.57, 0.13, 0.34, 'D49D20', 0.14);
  box(0, 1.15, -0.16, 0.042, 0.54, 0.02, '9E7012');
  box(0, 1.44, 0.08, 0.36, 0.14, 0.22, 'E9B834', 0.18);
  const coatWornMesh = pack();

  // Single-block rigid yellow arm sleeve overlay (no joints, no seams!)
  box(0, -0.24, 0, 0.25, 0.50, 0.25, 'E2AD29', 0.16);
  box(0, -0.46, 0, 0.256, 0.045, 0.256, '9E7012', 0.10);
  const coatSleeveMesh = pack();

  // 8. Standalone canonical flush bone-dry footprint (S07 flashback & S10b final shot!)
  emitFlushDryPrint(0, 0, 0);
  const dryPrintMesh = pack();

  // 9. Folded white ferry pass ticket with bold crimson harbor stamp
  box(0, 0.012, 0, 0.22, 0.018, 0.135, 'F6F2E4', 0.28);
  box(0.058, 0.022, 0, 0.056, 0.008, 0.056, 'C03228', 0.22);
  box(-0.048, 0.022, -0.024, 0.085, 0.005, 0.014, '2C221A');
  box(-0.048, 0.022, 0.014, 0.068, 0.005, 0.014, '2C221A');
  const ferryPassMesh = pack();

  // 10. Wooden Fish Sheds crate
  box(0, 0.38, 0, 0.72, 0.76, 0.64, '5B3D29');
  for (const y of [0.15, 0.38, 0.62]) box(0, y, -0.33, 0.74, 0.04, 0.03, '3E281B');
  for (const y of [0.15, 0.38, 0.62]) box(0, y, 0.33, 0.74, 0.04, 0.03, '3E281B');
  const crateMesh = pack();

  // 11. Slip End Timber Pier (visibly wet dark planks!) & Harbor Water + Cistern Hill Beacon
  box(0, -0.62, -10, 64, 0.08, 52, '13212E', 0.08);
  box(0, -0.08, 2.8, 3.6, 0.16, 10.0, '24292E');
  box(0, -0.02, -2.02, 3.64, 0.12, 0.12, '181C20'); // dark timber pier end lip separating deck from water!
  for (let z = -1.96; z <= 7.4; z += 0.38) {
    box(0, 0.004, z, 3.48, 0.018, 0.32, Math.round(z * 10) % 2 ? '323940' : '252B31');
  }
  // Wet puddle pools near pier end around final steaming footprint!
  cylinder(-0.18, 0.014, -1.35, 0.42, 0.002, 24, '182633', 0.07);
  cylinder(0.54, 0.014, -1.52, 0.48, 0.002, 24, '1A2937', 0.07);
  for (const px of [-1.62, 1.62]) {
    for (const pz of [-2.0, 0.6, 3.2, 5.8]) {
      cylinder(px, 0.12, pz, 0.17, 1.55, 16, '282420');
      cylinder(px, 0.90, pz, 0.19, 0.06, 16, '3F464D');
    }
  }
  cylinder(1.48, 1.45, -1.5, 0.055, 2.9, 14, '22282E');
  cylinder(1.48, 2.95, -1.5, 0.14, 0.28, 12, 'FFD182', 0.94);
  box(0, 3.2, 22, 28, 8.2, 8, '101924');
  box(-6, 5.6, 20.5, 6.2, 5.4, 4.5, '16212E');
  box(5, 4.8, 20.5, 5.5, 4.6, 4.5, '15202D');
  box(0.4, 6.8, 19.8, 4.4, 4.2, 4.2, '182433');
  cylinder(0.4, 7.6, 17.5, 0.28, 0.42, 14, 'FFBA52', 0.98);
  const pierSet = pack();

  // Departing wooden coastal boat stern
  box(0, -0.35, 0, 2.2, 0.42, 3.4, '4E3323');
  for (const s of [-1, 1]) box(s * 1.04, 0.14, 0, 0.16, 0.66, 3.4, '5B3C29');
  box(0, 0.18, 1.62, 2.18, 0.72, 0.16, '442B1D');
  cylinder(-0.85, 0.72, 1.62, 0.04, 0.54, 10, '352318');
  cylinder(0.85, 0.72, 1.62, 0.04, 0.54, 10, '352318');
  box(0, 0.98, 1.62, 1.92, 0.06, 0.08, '7D553A');
  cylinder(-0.85, 1.12, 1.62, 0.07, 0.18, 12, 'FFD182', 0.96);
  const boatMesh = pack();

  return {
    hallwaySet,
    coatEdgeMesh,
    atticLandingSet,
    atticDoorLeaf,
    padlockMesh,
    atticSet,
    hotPlateMesh,
    tongsMesh,
    lampMesh,
    malikLanternMesh,
    coatDrapedMesh,
    coatWornMesh,
    coatSleeveMesh,
    dryPrintMesh,
    ferryPassMesh,
    crateMesh,
    pierSet,
    boatMesh,
    drawDoor(pivot, angle) {
      draw(atticDoorLeaf, ry(angle), pivot, 0);
    },
    drawHotPlate(pos, yaw = 0, brightness = 1.0) {
      draw(hotPlateMesh, ry(yaw), pos, 0.9, [brightness, brightness, brightness]);
    },
    drawTongs(pos, yaw = 0, pitch = 0) {
      const m = pitch && yaw ? prod(ry(yaw), rx(pitch)) : (pitch ? rx(pitch) : ry(yaw));
      draw(tongsMesh, m, pos, 0.05);
    },
    I,
  };
}
