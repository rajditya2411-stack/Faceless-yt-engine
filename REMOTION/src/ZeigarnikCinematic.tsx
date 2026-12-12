import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import wordsData from "./words.json";

type WordItem = { w: string; line: number; s: number; e: number };
const WORDS = wordsData as WordItem[];

const BG = "#090A0D";
const SURFACE = "#12141A";
const CORAL = "#F97316";
const CRIMSON = "#E11D48";
const TEAL = "#14B8A6";
const TEXT = "#F8FAFC";
const MUTED = "#94A3B8";

const ImpactFlash: React.FC<{ atFrame: number }> = ({ atFrame }) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [atFrame, atFrame + 1, atFrame + 5], [0.55, 0.25, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (op <= 0) return null;
  return <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: op, pointerEvents: "none" }} />;
};

const KaraokeCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Group words into 3-word chunks within the same line
  const chunks: WordItem[][] = [];
  let cur: WordItem[] = [];
  for (const w of WORDS) {
    if (cur.length === 0) {
      cur.push(w);
    } else if (cur[cur.length - 1].line === w.line && cur.length < 3) {
      cur.push(w);
    } else {
      chunks.push(cur);
      cur = [w];
    }
  }
  if (cur.length > 0) chunks.push(cur);

  const activeChunk = chunks.find((c) => t >= c[0].s - 0.05 && t <= c[c.length - 1].e + 0.18);
  if (!activeChunk) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 245,
        left: 72,
        right: 72,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(15, 17, 22, 0.88)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 18,
          padding: "16px 28px",
          display: "flex",
          gap: 14,
          flexWrap: "wrap",
          justifyContent: "center",
          boxShadow: "0 18px 40px rgba(0,0,0,0.55)",
        }}
      >
        {activeChunk.map((w, idx) => {
          const isSpoken = t >= w.s;
          const isCurrent = t >= w.s && t <= w.e + 0.08;
          return (
            <span
              key={idx}
              style={{
                fontFamily: "Inter, system-ui, sans-serif",
                fontSize: 42,
                fontWeight: 800,
                color: isCurrent ? CORAL : isSpoken ? TEXT : "#64748B",
                transform: isCurrent ? "scale(1.06)" : "scale(1)",
                transition: "transform 80ms ease-out",
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const ZeigarnikCinematic: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: BG, fontFamily: "Inter, system-ui, sans-serif" }}>
      <Audio src={staticFile("narration.wav")} />

      {/* Subtle cinematic grid + ambient rim light */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 35%, rgba(249,115,22,0.14) 0%, rgba(9,10,13,0) 62%), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 72px 72px, 72px 72px",
        }}
      />

      {/* SEQ 1: HOOK (0 - 133f) */}
      <Sequence from={0} durationInFrames={133}>
        {(() => {
          const f = frame;
          const cardIn = spring({ frame: f - 45, fps, config: { damping: 14, stiffness: 120 } });
          const camZoom = interpolate(f, [0, 133], [1, 1.07]);
          return (
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                padding: "0 80px",
                transform: `scale(${camZoom})`,
              }}
            >
              <div style={{ width: "100%", marginBottom: 420 }}>
                <div style={{ fontSize: 30, fontWeight: 700, color: MUTED, letterSpacing: "0.14em", marginBottom: 18 }}>
                  01 // MEMORY PARADOX
                </div>
                <div style={{ fontSize: 64, fontWeight: 800, color: "#64748B", lineHeight: 1.12, opacity: interpolate(f, [10, 40], [1, 0.45], { extrapolateRight: "clamp" }) }}>
                  You forgot lunch.
                </div>
                <div style={{ fontSize: 78, fontWeight: 900, color: TEXT, lineHeight: 1.08, marginTop: 18 }}>
                  You remember the <span style={{ color: CORAL }}>unsent text.</span>
                </div>
              </div>

              {/* 3D Tilted Draft Bubble */}
              <div
                style={{
                  position: "absolute",
                  top: 860,
                  width: 840,
                  backgroundColor: SURFACE,
                  border: `2px solid ${CORAL}`,
                  borderRadius: 24,
                  padding: 36,
                  transform: `perspective(1000px) rotateX(${interpolate(cardIn, [0, 1], [16, 4])}deg) translateY(${interpolate(cardIn, [0, 1], [80, 0])}px)`,
                  opacity: cardIn,
                  boxShadow: "0 30px 70px rgba(249,115,22,0.18)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: CORAL, fontWeight: 700, letterSpacing: "0.12em" }}>
                  <span>DRAFT // UNSENT</span>
                  <span>00:03</span>
                </div>
                <div style={{ fontSize: 40, color: TEXT, fontWeight: 600, marginTop: 26 }}>
                  "Hey, about last night..."
                  <span style={{ display: "inline-block", width: 4, height: 42, backgroundColor: CORAL, marginLeft: 8, opacity: Math.floor(f / 8) % 2 }} />
                </div>
              </div>
            </AbsoluteFill>
          );
        })()}
      </Sequence>

      {/* SEQ 2: REVEAL (133 - 211f) */}
      <Sequence from={133} durationInFrames={78}>
        {(() => {
          const f = frame - 133;
          const slam = spring({ frame: f - 36, fps, config: { damping: 12, stiffness: 160 } });
          return (
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 76px" }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 32, fontWeight: 700, color: MUTED, letterSpacing: "0.22em", marginBottom: 24 }}>
                  1927 · BERLIN PSYCHOLOGY
                </div>
                <div
                  style={{
                    fontSize: 108,
                    fontWeight: 900,
                    color: TEXT,
                    lineHeight: 0.98,
                    letterSpacing: "-0.02em",
                    transform: `scale(${interpolate(slam, [0, 1], [1.22, 1])})`,
                    opacity: slam,
                  }}
                >
                  THE <span style={{ color: CORAL }}>ZEIGARNIK</span> EFFECT
                </div>
              </div>
            </AbsoluteFill>
          );
        })()}
      </Sequence>

      {/* SEQ 3: BERLIN CAFE TICKET (211 - 511f) */}
      <Sequence from={211} durationInFrames={300}>
        {(() => {
          const f = frame - 211;
          const ticketIn = spring({ frame: f, fps, config: { damping: 15, stiffness: 110 } });
          const pulseP = interpolate(f, [200, 260], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const items = ["2x KAFFEE MELANGE", "1x WIENER SCHNITZEL", "2x APFELSTRUDEL", "1x MINERALWASSER"];
          return (
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 76px", transform: `scale(${interpolate(f, [0, 300], [1, 1.05])})` }}>
              <div
                style={{
                  width: 880,
                  backgroundColor: "#F5F2E9",
                  color: "#161614",
                  borderRadius: 20,
                  padding: 40,
                  marginBottom: 280,
                  transform: `translateY(${interpolate(ticketIn, [0, 1], [60, 0])}px)`,
                  boxShadow: "0 28px 60px rgba(0,0,0,0.5)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "3px solid #161614", paddingBottom: 18, fontWeight: 800, fontSize: 24 }}>
                  <span>BERLIN CAFE · 1927</span>
                  <span style={{ color: CORAL }}>UNPAID TAB</span>
                </div>
                <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 16 }}>
                  {items.map((it, i) => (
                    <div key={i} style={{ fontSize: 34, fontWeight: 800, padding: "14px 18px", backgroundColor: "#E9E4D8", borderRadius: 10 }}>
                      {it}
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 26, backgroundColor: pulseP > 0.5 ? CORAL : "#161614", color: "#FFFFFF", padding: "18px 24px", borderRadius: 12, fontSize: 26, fontWeight: 800, textAlign: "center" }}>
                  WORKING MEMORY: 4 / 4 LOCKED (NO NOTES)
                </div>
              </div>
            </AbsoluteFill>
          );
        })()}
      </Sequence>

      {/* SEQ 4: BILL PAID & WIPE (511 - 598f) */}
      <Sequence from={511} durationInFrames={87}>
        {(() => {
          const f = frame - 511;
          const stamp = spring({ frame: f - 20, fps, config: { damping: 10, stiffness: 200 } });
          const wipe = interpolate(f, [42, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const shakeX = f >= 20 && f <= 26 ? Math.sin(f * 3.5) * 10 : 0;
          return (
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 76px", transform: `translateX(${shakeX}px)` }}>
              <div style={{ width: 880, backgroundColor: "#F5F2E9", color: "#161614", borderRadius: 20, padding: 40, marginBottom: 280, position: "relative" }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: CRIMSON }}>CHECK #1927-B · SETTLED</div>
                <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 16 }}>
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} style={{ fontSize: 32, fontWeight: 800, padding: "14px 18px", backgroundColor: "#E9E4D8", borderRadius: 10, color: wipe > 0.5 ? "#94A3B8" : "#161614" }}>
                      {wipe > 0.5 ? "[ CLEARED FROM MEMORY ]" : "ORDER ITEM LOCKED"}
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 26, backgroundColor: CRIMSON, color: "#FFFFFF", padding: "18px 24px", borderRadius: 12, fontSize: 28, fontWeight: 800, textAlign: "center" }}>
                  MEMORY BUFFER: {wipe > 0.5 ? "0 / 4 WIPED" : "CLOSING..."}
                </div>
                {/* PAID Stamp */}
                <div
                  style={{
                    position: "absolute",
                    top: 130,
                    right: 50,
                    border: `8px solid ${CRIMSON}`,
                    color: CRIMSON,
                    backgroundColor: "#F5F2E9",
                    padding: "12px 36px",
                    fontSize: 72,
                    fontWeight: 900,
                    borderRadius: 12,
                    transform: `rotate(-12deg) scale(${interpolate(stamp, [0, 1], [1.9, 1])})`,
                    opacity: stamp,
                  }}
                >
                  PAID
                </div>
              </div>
            </AbsoluteFill>
          );
        })()}
      </Sequence>

      {/* SEQ 5: 1927 LAB PROOF 2X RECALL (598 - 761f) */}
      <Sequence from={598} durationInFrames={163}>
        {(() => {
          const f = frame - 598;
          const barGrow = spring({ frame: f - 95, fps, config: { damping: 14, stiffness: 100 } });
          const pct = Math.round(100 + 100 * barGrow);
          return (
            <AbsoluteFill style={{ justifyContent: "center", padding: "0 86px" }}>
              <div style={{ marginBottom: 240 }}>
                <div style={{ fontSize: 28, fontWeight: 700, color: CORAL, letterSpacing: "0.14em", marginBottom: 22 }}>
                  1927 LAB EXPERIMENT
                </div>
                <div style={{ fontSize: 68, fontWeight: 900, color: TEXT, marginBottom: 56 }}>
                  Recall Multiplier
                </div>

                {/* Finished */}
                <div style={{ fontSize: 30, fontWeight: 700, color: MUTED, marginBottom: 14 }}>FINISHED TASKS · 1.0x</div>
                <div style={{ width: 420, height: 76, backgroundColor: "#1E293B", borderRadius: 14, marginBottom: 48 }} />

                {/* Unfinished */}
                <div style={{ fontSize: 34, fontWeight: 800, color: TEXT, marginBottom: 14 }}>
                  UNFINISHED TASKS · <span style={{ color: CORAL }}>{pct}% RECALL</span>
                </div>
                <div
                  style={{
                    width: 420 + 440 * barGrow,
                    height: 92,
                    backgroundColor: CORAL,
                    borderRadius: 14,
                    boxShadow: "0 18px 50px rgba(249,115,22,0.35)",
                  }}
                />
              </div>
            </AbsoluteFill>
          );
        })()}
      </Sequence>

      {/* SEQ 6: OPEN LOOP TABS (761 - 899f) */}
      <Sequence from={761} durationInFrames={138}>
        {(() => {
          const f = frame - 761;
          const pulse = 1 + 0.025 * Math.sin(f * 0.28);
          return (
            <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 76px" }}>
              <div style={{ width: "100%", marginBottom: 260, display: "flex", flexDirection: "column", gap: 26 }}>
                <div style={{ padding: "28px 34px", backgroundColor: "#14171F", borderRadius: 18, opacity: 0.4, fontSize: 32, fontWeight: 700, color: MUTED }}>
                  01 · LUNCH ORDER [CLOSED]
                </div>
                <div style={{ padding: "28px 34px", backgroundColor: "#14171F", borderRadius: 18, opacity: 0.4, fontSize: 32, fontWeight: 700, color: MUTED }}>
                  02 · PAID BILL [CLOSED]
                </div>
                <div
                  style={{
                    padding: "36px 38px",
                    backgroundColor: SURFACE,
                    border: `3px solid ${CORAL}`,
                    borderRadius: 22,
                    transform: `scale(${pulse})`,
                    boxShadow: "0 24px 60px rgba(249,115,22,0.28)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: CORAL, letterSpacing: "0.14em" }}>PINNED TO WORKING MEMORY</div>
                    <div style={{ fontSize: 40, fontWeight: 900, color: TEXT, marginTop: 8 }}>03 · OPEN LOOP</div>
                  </div>
                  <div style={{ backgroundColor: CORAL, color: "#090A0D", padding: "12px 22px", borderRadius: 12, fontSize: 24, fontWeight: 900 }}>
                    ACTIVE
                  </div>
                </div>
              </div>
            </AbsoluteFill>
          );
        })()}
      </Sequence>

      {/* SEQ 7: MIRROR PAYOFF (899 - 1022f) */}
      <Sequence from={899} durationInFrames={123}>
        {(() => {
          const f = frame - 899;
          const pop = spring({ frame: f - 75, fps, config: { damping: 12, stiffness: 160 } });
          return (
            <AbsoluteFill style={{ justifyContent: "center", padding: "0 86px" }}>
              <div style={{ marginBottom: 220 }}>
                <div style={{ fontSize: 54, fontWeight: 700, color: MUTED, lineHeight: 1.2 }}>
                  Your brain isn't overthinking.
                </div>
                <div style={{ fontSize: 64, fontWeight: 800, color: TEXT, lineHeight: 1.15, marginTop: 24 }}>
                  It's just waiting for you to
                </div>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 24,
                    marginTop: 34,
                    padding: "22px 38px",
                    backgroundColor: CORAL,
                    color: "#090A0D",
                    borderRadius: 18,
                    fontSize: 64,
                    fontWeight: 900,
                    transform: `scale(${interpolate(pop, [0, 1], [0.88, 1])})`,
                    boxShadow: "0 20px 60px rgba(249,115,22,0.4)",
                  }}
                >
                  <span>CLOSE THE TAB.</span>
                  <span style={{ fontSize: 52, opacity: 0.85 }}>×</span>
                </div>
              </div>
            </AbsoluteFill>
          );
        })()}
      </Sequence>

      {/* Impact flashes on major cuts */}
      <ImpactFlash atFrame={133} />
      <ImpactFlash atFrame={511} />
      <ImpactFlash atFrame={899} />

      <KaraokeCaptions />
    </AbsoluteFill>
  );
};
