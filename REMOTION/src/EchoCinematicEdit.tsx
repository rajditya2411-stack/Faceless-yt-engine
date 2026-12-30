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

const CORAL = "#F0784A";
const MUTED = "#7A766D";

const CUT_FRAMES = [135, 214, 513, 600, 763, 901];
const PUNCH_TIMES = [3.92, 6.16, 17.92, 23.74, 33.2];

function getActLabel(t: number): string {
  if (t < 4.5) return "ACT I // THE HOOK";
  if (t < 7.12) return "ACT II // THE PHENOMENON";
  if (t < 19.93) return "ACT III // BERLIN CAFE 1927";
  if (t < 25.43) return "ACT IV // THE 2X LAB PROOF";
  if (t < 30.03) return "ACT V // OPEN LOOP";
  return "ACT VI // CLOSE THE TAB";
}

export const EchoCinematicEdit: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Beat-synced punch-ins on key spoken words
  let punchScale = 0;
  for (const pt of PUNCH_TIMES) {
    const pf = Math.round(pt * fps);
    if (frame >= pf && frame <= pf + 18) {
      const s = spring({
        frame: frame - pf,
        fps,
        config: { damping: 12, stiffness: 180 },
      });
      const decay = interpolate(frame, [pf, pf + 18], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      punchScale = Math.max(punchScale, s * decay * 0.085);
    }
  }

  // Camera shake on PAID stamp (17.92s -> 538f) and 2X RECALL (23.74s -> 712f)
  let shakeX = 0;
  let shakeY = 0;
  for (const sf of [538, 712]) {
    if (frame >= sf && frame <= sf + 8) {
      const env = interpolate(frame, [sf, sf + 8], [1, 0]);
      shakeX += Math.sin(frame * 4.2) * 10 * env;
      shakeY += Math.cos(frame * 5.7) * 6 * env;
    }
  }

  // Subtle handheld cinematic drift + slow push-in on finale
  const driftX = Math.sin(t * 0.9) * 5;
  const driftY = Math.cos(t * 0.7) * 4;
  const finaleZoom =
    t >= 30.03
      ? interpolate(t, [30.03, 34.07], [1.0, 1.07], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1.0;

  // Subtle 3D perspective settle on opening hook
  const hookTilt =
    t < 4.5
      ? interpolate(t, [0, 1.2, 4.5], [4.5, 1.2, 0], {
          extrapolateRight: "clamp",
        })
      : 0;

  const totalScale = finaleZoom + punchScale;

  // Impact flash on major cuts
  let flashOp = 0;
  for (const cf of CUT_FRAMES) {
    if (frame >= cf && frame <= cf + 4) {
      flashOp = Math.max(
        flashOp,
        interpolate(frame, [cf, cf + 1, cf + 4], [0.35, 0.16, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      );
    }
  }

  // Timecode formatting
  const secs = Math.floor(t);
  const ff = frame % fps;
  const tc = `00:00:${String(secs).padStart(2, "0")}:${String(ff).padStart(2, "0")}`;

  // Tension meter for bottom letterbox bar
  const tension =
    t < 17.92
      ? interpolate(t, [0, 17.92], [0.45, 0.92])
      : t < 19.93
        ? interpolate(t, [17.92, 19.5], [0.92, 0.18], { extrapolateRight: "clamp" })
        : t < 33.2
          ? interpolate(t, [19.93, 33.2], [0.25, 0.98])
          : interpolate(t, [33.2, 34.07], [0.98, 0.15], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#050506", overflow: "hidden" }}>
      {/* Ambient coral glow reflecting off top/bottom matte */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(240,120,74,0.12) 0%, rgba(5,5,6,0) 68%)",
        }}
      />

      {/* Base ECHO video with beat-synced camera choreography */}
      <AbsoluteFill
        style={{
          transform: `perspective(1400px) rotateX(${hookTilt}deg) translate(${driftX + shakeX}px, ${driftY + shakeY}px) scale(${totalScale})`,
        }}
      >
        <OffthreadVideo src={staticFile("echo-base.mp4")} />
      </AbsoluteFill>

      {/* Top Cinema Letterbox HUD (inside top black bar, never touching active 16:9 picture) */}
      <div
        style={{
          position: "absolute",
          top: 500,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontFamily: "monospace",
          fontSize: 22,
          letterSpacing: "0.14em",
          color: MUTED,
          pointerEvents: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: CORAL,
              opacity: Math.floor(frame / 10) % 2 === 0 ? 1 : 0.3,
            }}
          />
          <span style={{ color: "#E2E8F0", fontWeight: 700 }}>{getActLabel(t)}</span>
        </div>
        <span>{tc}</span>
      </div>

      {/* Bottom Cinema Letterbox Tension Bar (inside bottom black bar) */}
      <div
        style={{
          position: "absolute",
          bottom: 515,
          left: 64,
          right: 64,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "monospace",
            fontSize: 19,
            letterSpacing: "0.14em",
            color: MUTED,
            marginBottom: 12,
          }}
        >
          <span>COGNITIVE TENSION</span>
          <span style={{ color: CORAL }}>{Math.round(tension * 100)}%</span>
        </div>
        <div
          style={{
            width: "100%",
            height: 6,
            backgroundColor: "rgba(255,255,255,0.1)",
            borderRadius: 3,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${tension * 100}%`,
              height: "100%",
              backgroundColor: CORAL,
              boxShadow: "0 0 18px rgba(240,120,74,0.8)",
            }}
          />
        </div>
      </div>

      {/* Subtle anamorphic vignette */}
      <AbsoluteFill
        style={{
          boxShadow: "inset 0 0 180px rgba(0,0,0,0.65)",
          pointerEvents: "none",
        }}
      />

      {/* Impact flash on major cuts */}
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
