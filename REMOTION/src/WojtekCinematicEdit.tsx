import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const GOLD = "#F59E0B";
const CORAL = "#FF5E6C";
const LIME = "#A6F750";
const CYAN = "#19D3DA";

const CUT_FRAMES = [108, 321, 511, 737, 908];
const PUNCH_TIMES = [2.98, 10.02, 14.44, 20.78, 27.1, 31.82];

function getDispatchLabel(t: number): string {
  if (t < 3.61) return "DISPATCH I // CPL. WOJTEK";
  if (t < 10.69) return "DISPATCH II // IRAN 1942";
  if (t < 17.02) return "DISPATCH III // ENLISTED";
  if (t < 24.58) return "DISPATCH IV // MONTE CASSINO";
  if (t < 30.27) return "DISPATCH V // UNIT EMBLEM";
  return "DISPATCH VI // FRONT LINES";
}

function isDarkPhase(t: number): boolean {
  return (t >= 3.61 && t < 10.69) || (t >= 17.02 && t < 24.58) || t >= 30.27;
}

export const WojtekCinematicEdit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const dark = isDarkPhase(t);

  // Subtle, steady beat-synced punch-ins (no frame-dancing/wobble)
  let punchScale = 0;
  for (const pt of PUNCH_TIMES) {
    const pf = Math.round(pt * fps);
    if (frame >= pf && frame <= pf + 16) {
      const s = spring({
        frame: frame - pf,
        fps,
        config: { damping: 16, stiffness: 180 },
      });
      const decay = interpolate(frame, [pf, pf + 16], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      punchScale = Math.max(punchScale, s * decay * 0.045);
    }
  }

  const finaleZoom =
    t >= 30.27
      ? interpolate(t, [30.27, 32.67], [1.0, 1.035], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1.0;

  const totalScale = finaleZoom + punchScale;

  // Clean 3-frame editorial flash on shot cuts
  let flashOp = 0;
  for (const cf of CUT_FRAMES) {
    if (frame >= cf && frame <= cf + 3) {
      flashOp = Math.max(
        flashOp,
        interpolate(frame, [cf, cf + 1, cf + 3], [0.24, 0.1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      );
    }
  }

  const secs = Math.floor(t);
  const ff = frame % fps;
  const tc = `T+${String(secs).padStart(2, "0")}:${String(ff).padStart(2, "0")}`;

  const progress = interpolate(t, [0, 32.67], [0.1, 1.0], {
    extrapolateRight: "clamp",
  });
  const accent = t >= 24.58 ? GOLD : t >= 17.02 ? LIME : t >= 10.69 ? CYAN : CORAL;

  const hudBg = dark ? "rgba(17, 17, 17, 0.86)" : "rgba(255, 253, 245, 0.92)";
  const hudText = dark ? "#FFFDF5" : "#111111";
  const hudBorder = "#111111";

  return (
    <AbsoluteFill style={{ backgroundColor: dark ? "#0E101A" : "#F5F0E1", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${totalScale})`,
        }}
      >
        <OffthreadVideo src={staticFile("neu-wojtek-base.mp4")} />
      </AbsoluteFill>

      {/* Top safe-zone WWII dispatch bar */}
      <div
        style={{
          position: "absolute",
          top: 64,
          left: 60,
          right: 60,
          padding: "12px 20px",
          borderRadius: 12,
          backgroundColor: hudBg,
          border: `3px solid ${hudBorder}`,
          boxShadow: "5px 5px 0px #111111",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: "monospace",
          fontSize: 19,
          fontWeight: 700,
          letterSpacing: "0.08em",
          color: hudText,
          pointerEvents: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              width: 11,
              height: 11,
              borderRadius: "50%",
              backgroundColor: accent,
              border: "2px solid #111111",
            }}
          />
          <span>{getDispatchLabel(t)}</span>
        </div>
        <span>{tc}</span>
      </div>

      {/* Bottom safe-zone mission progress bar */}
      <div
        style={{
          position: "absolute",
          bottom: 84,
          left: 60,
          right: 60,
          padding: "12px 20px",
          borderRadius: 12,
          backgroundColor: hudBg,
          border: `3px solid ${hudBorder}`,
          boxShadow: "5px 5px 0px #111111",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "monospace",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "0.1em",
            color: hudText,
            marginBottom: 8,
          }}
        >
          <span>22ND ARTILLERY // SERIAL #0042-PL</span>
          <span style={{ color: dark ? accent : "#111111" }}>
            {t >= 24.58 ? "CPL. WOJTEK" : t >= 14.44 ? "PVT. WOJTEK" : "CUB 1942"}
          </span>
        </div>
        <div
          style={{
            width: "100%",
            height: 8,
            backgroundColor: dark ? "rgba(255,255,255,0.14)" : "rgba(17,17,17,0.12)",
            borderRadius: 4,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: "100%",
              backgroundColor: accent,
            }}
          />
        </div>
      </div>

      {/* Subtle anamorphic vignette */}
      <AbsoluteFill
        style={{
          boxShadow: "inset 0 0 140px rgba(0,0,0,0.3)",
          pointerEvents: "none",
        }}
      />

      {flashOp > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#FFFFFF",
            opacity: flashOp,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
