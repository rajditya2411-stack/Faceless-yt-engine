import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Video } from "@remotion/media";
import { vignette } from "@remotion/effects/vignette";
import { noise } from "@remotion/effects/noise";

const BLUE = "#2563EB";
const TEAL = "#0F766E";
const ROSE = "#BE123C";
const AMBER = "#D97706";
const MUTED = "#94A3B8";

const CUT_FRAMES = [120, 394, 587, 789, 1021];
const PUNCH_TIMES = [2.7, 11.72, 15.88, 25.86, 27.94, 37.08];

function getPhaseLabel(t: number): string {
  if (t < 4.01) return "01 // 99-PHONE MATRIX";
  if (t < 13.13) return "02 // MAPS BOOT SEQUENCE";
  if (t < 19.55) return "03 // RED HANDCART WALK";
  if (t < 26.3) return "04 // GREEN -> DARK RED";
  if (t < 34.03) return "05 // LIVE REROUTE";
  return "06 // CITYWIDE ILLUSION";
}

function isDarkPhase(t: number): boolean {
  return (t >= 13.13 && t < 19.55) || (t >= 26.3 && t < 34.03);
}

export const TrafficJamCinematicEdit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const dark = isDarkPhase(t);

  // Smooth, non-bouncy editorial push-ins on key spoken reveals
  let punchScale = 0;
  for (const pt of PUNCH_TIMES) {
    const pf = Math.round(pt * fps);
    if (frame >= pf && frame <= pf + 18) {
      const s = spring({
        frame: frame - pf,
        fps,
        config: { damping: 200 },
        durationInFrames: 10,
      });
      const decay = interpolate(frame, [pf, pf + 18], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      punchScale = Math.max(punchScale, s * decay * 0.035);
    }
  }

  const finaleZoom =
    t >= 34.03
      ? interpolate(t, [34.03, 38.1], [1.0, 1.03], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1.0;

  let flashOp = 0;
  for (const cf of CUT_FRAMES) {
    if (frame >= cf && frame <= cf + 3) {
      flashOp = Math.max(
        flashOp,
        interpolate(frame, [cf, cf + 1, cf + 3], [0.22, 0.08, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      );
    }
  }

  const secs = Math.floor(t);
  const ff = frame % fps;
  const tc = `T+${String(secs).padStart(2, "0")}:${String(ff).padStart(2, "0")}`;

  const congestion =
    t < 19.55
      ? interpolate(t, [0, 19.55], [0.15, 0.65])
      : t < 34.03
        ? interpolate(t, [19.55, 25.86], [0.65, 1.0], { extrapolateRight: "clamp" })
        : 1.0;

  const accent = t >= 25.86 ? ROSE : t >= 13.13 ? AMBER : t >= 4.01 ? TEAL : BLUE;

  const hudBg = dark ? "rgba(15, 23, 42, 0.78)" : "rgba(255, 255, 255, 0.86)";
  const hudText = dark ? "#E2E8F0" : "#1E293B";
  const hudSub = dark ? MUTED : "#64748B";
  const hudBorder = dark ? "rgba(255,255,255,0.14)" : "rgba(15,23,42,0.1)";

  return (
    <AbsoluteFill style={{ backgroundColor: dark ? "#0B111A" : "#E9ECEF", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${finaleZoom + punchScale})`,
        }}
      >
        <Video
          src={staticFile("min-traffic-base.mp4")}
          effects={[
            vignette({ amount: 0.25, feather: 0.65 }),
            noise({ intensity: 0.03 }),
          ]}
        />
      </AbsoluteFill>

      {/* Top safe-zone Berlin GPS telemetry header */}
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
          fontSize: 19,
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
              backgroundColor: accent,
            }}
          />
          <span style={{ color: hudText, fontWeight: 700 }}>{getPhaseLabel(t)}</span>
        </div>
        <span>{tc}</span>
      </div>

      {/* Bottom safe-zone virtual gridlock meter */}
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
          <span>BERLIN // 52.52°N 13.40°E</span>
          <span style={{ color: accent, fontWeight: 700 }}>
            {t >= 26.3 ? "REROUTING ACTIVE" : t >= 19.55 ? "DARK RED JAM" : "2.1 KM/H WALK"}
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
              width: `${congestion * 100}%`,
              height: "100%",
              backgroundColor: accent,
            }}
          />
        </div>
      </div>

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
