import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export const MyComposition: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const titleSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const subSpring = spring({
    frame: frame - 18,
    fps,
    config: { damping: 16, stiffness: 110 },
  });

  const lineWidth = interpolate(frame, [10, 45], [0, 420], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const outroOpacity = interpolate(
    frame,
    [durationInFrames - 25, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0D0F12",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "Inter, system-ui, sans-serif",
        opacity: outroOpacity,
      }}
    >
      {/* Subtle concentric echo rings */}
      {[0, 1, 2].map((i) => {
        const ringProgress = ((frame + i * 30) % 90) / 90;
        const scale = interpolate(ringProgress, [0, 1], [0.6, 2.2]);
        const opacity = interpolate(ringProgress, [0, 0.2, 1], [0, 0.22, 0]);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 360,
              height: 360,
              borderRadius: "50%",
              border: "2px solid #F97316",
              transform: `scale(${scale})`,
              opacity,
            }}
          />
        );
      })}

      {/* Main Title */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `translateY(${interpolate(titleSpring, [0, 1], [40, 0])}px) scale(${interpolate(titleSpring, [0, 1], [0.92, 1])})`,
          opacity: titleSpring,
        }}
      >
        <div
          style={{
            fontSize: 168,
            fontWeight: 900,
            letterSpacing: "0.18em",
            color: "#F8FAFC",
            lineHeight: 1,
          }}
        >
          ECHO
        </div>

        <div
          style={{
            width: lineWidth,
            height: 4,
            backgroundColor: "#F97316",
            marginTop: 24,
            marginBottom: 24,
          }}
        />

        <div
          style={{
            fontSize: 34,
            fontWeight: 600,
            letterSpacing: "0.28em",
            color: "#94A3B8",
            textTransform: "uppercase",
            opacity: subSpring,
            transform: `translateY(${interpolate(subSpring, [0, 1], [16, 0])}px)`,
          }}
        >
          Signal · Memory · Resonance
        </div>
      </div>
    </AbsoluteFill>
  );
};
