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

const BLUE = "#2563EB";
const TEAL = "#0F766E";
const ROSE = "#E11D48";
const MUTED = "#94A3B8";

const CUT_FRAMES = [156, 371, 613, 816, 1042];
const PUNCH_TIMES = [1.06, 7.94, 19.18, 26.58, 33.54, 36.8];
const SHAKE_FRAMES = [32, 575, 1006];

function getPhaseLabel(t: number): string {
  if (t < 5.21) return "PHASE I // MISSION LOSS";
  if (t < 12.38) return "PHASE II // DEC 1998 LAUNCH";
  if (t < 20.43) return "PHASE III // UNIT MISMATCH";
  if (t < 27.2) return "PHASE IV // 9-MONTH DRIFT";
  if (t < 34.73) return "PHASE V // 57 KM ENTRY";
  return "PHASE VI // MATH AUDIT";
}

function isDarkPhase(t: number): boolean {
  return (t >= 12.38 && t < 20.43) || (t >= 27.2 && t < 34.73);
}

export const OrbiterCinematicEdit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const dark = isDarkPhase(t);

  // Beat-synced spring punch-ins on key spoken words
  let punchScale = 0;
  for (const pt of PUNCH_TIMES) {
    const pf = Math.round(pt * fps);
    if (frame >= pf && frame <= pf + 18) {
      const s = spring({
        frame: frame - pf,
        fps,
        config: { damping: 12, stiffness: 170 },
      });
      const decay = interpolate(frame, [pf, pf + 18], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      punchScale = Math.max(punchScale, s * decay * 0.065);
    }
  }

  // Camera shake on MISSION LOST (1.06s), 4.45x ERROR (19.18s), DISINTEGRATED (33.54s)
  let shakeX = 0;
  let shakeY = 0;
  for (const sf of SHAKE_FRAMES) {
    if (frame >= sf && frame <= sf + 8) {
      const env = interpolate(frame, [sf, sf + 8], [1, 0]);
      shakeX += Math.sin(frame * 4.3) * 8 * env;
      shakeY += Math.cos(frame * 5.5) * 5 * env;
    }
  }

  // Subtle orbital micro-drift + finale push-in
  const driftX = Math.sin(t * 0.85) * 4;
  const driftY = Math.cos(t * 0.65) * 3;
  const finaleZoom =
    t >= 34.73
      ? interpolate(t, [34.73, 38.28], [1.0, 1.04], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1.0;

  // Opening 3D perspective settle
  const hookTilt =
    t < 2.2
      ? interpolate(t, [0, 1.4, 2.2], [3.5, 0.8, 0], {
          extrapolateRight: "clamp",
        })
      : 0;

  const totalScale = finaleZoom + punchScale;

  // Subtle 2-frame impact flash on shot cuts
  let flashOp = 0;
  for (const cf of CUT_FRAMES) {
    if (frame >= cf && frame <= cf + 4) {
      flashOp = Math.max(
        flashOp,
        interpolate(frame, [cf, cf + 1, cf + 4], [0.28, 0.12, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      );
    }
  }

  // Timecode
  const secs = Math.floor(t);
  const ff = frame % fps;
  const tc = `T+${String(secs).padStart(2, "0")}:${String(ff).padStart(2, "0")}`;

  // Trajectory deviation bar (0 -> 100% error across S03-S05, resets on S06)
  const deviation =
    t < 12.38
      ? 0.08
      : t < 34.73
        ? interpolate(t, [12.38, 33.54], [0.12, 1.0], { extrapolateRight: "clamp" })
        : 0.0;

  const barColor = t >= 34.73 ? TEAL : deviation > 0.35 ? ROSE : BLUE;
  const hudText = dark ? "#E2E8F0" : "#1E293B";
  const hudSub = dark ? MUTED : "#64748B";
  const hudBg = dark ? "rgba(15, 23, 42, 0.72)" : "rgba(255, 255, 255, 0.78)";
  const hudBorder = dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.1)";

  return (
    <AbsoluteFill style={{ backgroundColor: dark ? "#0B111A" : "#E9ECEF", overflow: "hidden" }}>
      {/* Minimalism Engine base video with beat-synced camera choreography */}
      <AbsoluteFill
        style={{
          transform: `perspective(1500px) rotateX(${hookTilt}deg) translate(${driftX + shakeX}px, ${driftY + shakeY}px) scale(${totalScale})`,
        }}
      >
        <OffthreadVideo src={staticFile("min-orbiter-base.mp4")} />
      </AbsoluteFill>

      {/* Top safe-zone mission telemetry bar (y: 64px, completely above Minimalism content) */}
      <div
        style={{
          position: "absolute",
          top: 64,
          left: 60,
          right: 60,
          padding: "14px 22px",
          borderRadius: 14,
          backgroundColor: hudBg,
          border: `1px solid ${hudBorder}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: "monospace",
          fontSize: 20,
          letterSpacing: "0.1em",
          color: hudSub,
          pointerEvents: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: barColor,
              opacity: Math.floor(frame / 10) % 2 === 0 ? 1 : 0.35,
            }}
          />
          <span style={{ color: hudText, fontWeight: 700 }}>{getPhaseLabel(t)}</span>
        </div>
        <span>{tc}</span>
      </div>

      {/* Bottom safe-zone trajectory deviation bar (y: bottom 84px, clear of captions) */}
      <div
        style={{
          position: "absolute",
          bottom: 84,
          left: 60,
          right: 60,
          padding: "14px 22px",
          borderRadius: 14,
          backgroundColor: hudBg,
          border: `1px solid ${hudBorder}`,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "monospace",
            fontSize: 18,
            letterSpacing: "0.12em",
            color: hudSub,
            marginBottom: 10,
          }}
        >
          <span>{t >= 34.73 ? "SI UNIT AUDIT: LOCKED" : "TRAJECTORY DEVIATION"}</span>
          <span style={{ color: barColor, fontWeight: 700 }}>
            {t >= 34.73 ? "VERIFIED" : `${Math.round(deviation * 93)} KM`}
          </span>
        </div>
        <div
          style={{
            width: "100%",
            height: 6,
            backgroundColor: dark ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.1)",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${t >= 34.73 ? 100 : Math.max(8, deviation * 100)}%`,
              height: "100%",
              backgroundColor: barColor,
            }}
          />
        </div>
      </div>

      {/* Subtle anamorphic vignette */}
      <AbsoluteFill
        style={{
          boxShadow: "inset 0 0 150px rgba(0,0,0,0.32)",
          pointerEvents: "none",
        }}
      />

      {/* Impact flash on shot cuts */}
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
