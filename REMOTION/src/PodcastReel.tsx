import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

type Cue = {text: string; startMs: number; endMs: number};
type Shot = {frame: number; centers: number[]};
type ZoomKey = {frame: number; zoom: number; instant?: boolean};
type Props = {
  frames: number;
  source: string;
  aspect: number;
  track: Shot[];
  pages: Cue[][];
  zooms?: ZoomKey[];
};

const activeZoomAt = (frame: number, zooms: ZoomKey[] | undefined): number => {
  if (!zooms || !zooms.length) return 1.0;
  let idx = 0;
  for (let i = 0; i < zooms.length; i++) {
    if (zooms[i].frame <= frame) idx = i;
    else break;
  }
  const cur = zooms[idx];
  if (idx === 0 || cur.instant) return cur.zoom;
  const prev = zooms[idx - 1];
  const transitionFrames = 10;
  if (frame < cur.frame + transitionFrames) {
    return interpolate(frame, [cur.frame, cur.frame + transitionFrames], [prev.zoom, cur.zoom], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
  }
  return cur.zoom;
};

// Hinglish-safe heavy display stack (Latin + Devanagari fallback)
const CAPTION_FONT =
  '"Montserrat", "Segoe UI Black", "Arial Black", "Nirmala UI", "Noto Sans Devanagari", "Segoe UI", sans-serif';

const POWER_WORDS = new Set([
  "ai", "reset", "bloody", "million", "lakh", "crore", "dollar", "dollars", "rupees",
  "money", "profit", "unfair", "advantage", "nightmare", "scary", "opportunity",
  "orchestrator", "orchestrate", "super", "intelligence", "nobody", "wild", "boss",
  "free", "hustle", "skill", "system", "business", "arbitrage", "knowledge", "secret",
  "never", "always", "insane", "crazy", "viral", "power", "future", "past", "win",
  "rich", "billion", "growth", "automate", "automation", "agents", "agent", "context",
  "english", "college", "job", "jobs", "anthropic", "anthropics", "10x", "100x",
  "bhai", "yaar", "paisa", "paise", "dhandha", "kaam", "sach", "galti", "khatam",
  "zero", "hundred", "thousand",
]);

const isDevanagari = (word: string): boolean => /[\u0900-\u097F]/.test(word);

const isPowerWord = (raw: string): boolean => {
  if (/[0-9₹$%]/.test(raw)) return true;
  const clean = raw.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/g, "");
  return POWER_WORDS.has(clean);
};

// Alternating subtle editorial tilt on power-word highlighter slabs
const slabTilt = (seed: number): number => (seed % 2 === 0 ? -2.2 : 1.8);

const Reel: React.FC<Props> = ({source, aspect, track, pages, zooms}) => {
  const frame = useCurrentFrame();
  const ms = (frame * 1000) / 30;
  const next = track.findIndex((point) => point.frame > frame);
  const point = track[next < 0 ? track.length - 1 : next - 1];
  const future = track[next];
  const pageIdx = pages.findIndex(
    (words) => words[0].startMs <= ms && ms < words[words.length - 1].endMs
  );
  const page = pageIdx >= 0 ? pages[pageIdx] : undefined;
  const split = point.centers.length === 2;
  const height = split ? 960 : 1920;
  const width = height * aspect;
  const baseZoom = activeZoomAt(frame, zooms);
  // Subtle organic editorial breath (+0.018 gentle drift) so holds always feel alive
  const breath = Math.sin((frame / 30) * 0.65) * 0.008 + 0.008;
  const zoom = baseZoom + breath;

  const video = (center: number, index: number) => {
    const target = future?.centers.length === point.centers.length ? future.centers[index] : center;
    const x =
      future && Math.abs(target - center) < 0.22
        ? interpolate(frame, [point.frame, future.frame], [center, target])
        : center;
    const inset = !point.centers.length;
    return (
      <div
        key={index}
        style={{
          position: "relative",
          width: 1080,
          height,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            transform: `scale(${zoom})`,
            transformOrigin: inset ? "50% 44%" : "50% 35%",
            willChange: "transform",
          }}
        >
          <OffthreadVideo
            muted
            src={staticFile(source)}
            style={
              inset
                ? {width: 1080, height, objectFit: "contain"}
                : {
                    position: "absolute",
                    width,
                    height,
                    left: Math.min(0, Math.max(1080 - width, 540 - width * x)),
                  }
            }
          />
        </div>
      </div>
    );
  };

  // Crisp page slide-in (keep frame 0 instantly 100% opaque for thumbnails/hooks!)
  let pageOpacity = 1;
  let pageY = 0;
  let pageScale = 1;
  if (page) {
    const ageMs = Math.max(0, ms - page[0].startMs);
    if (pageIdx > 0 || page[0].startMs > 0) {
      const enterP = Math.min(1, ageMs / 95);
      const eased = 1 - Math.pow(1 - enterP, 3);
      pageOpacity = 0.65 + 0.35 * eased;
      pageY = (1 - eased) * 16;
      pageScale = 0.96 + 0.04 * eased;
    }
  }

  // Compute responsive font size (bigger & punchier than generic pills!)
  const pageText = page ? page.map((w) => w.text).join(" ") : "";
  const hasLongWord = page
    ? Math.max(1, ...page.flatMap((w) => w.text.split(/\s+/).map((s) => s.length)))
    : 1;
  const maxWidth = split ? 800 : 900;
  const computedSize = page
    ? Math.max(
        48,
        Math.min(
          split ? 72 : 84,
          Math.floor((maxWidth * 1.05) / hasLongWord),
          Math.floor(1780 / Math.max(1, pageText.length))
        )
      )
    : 68;

  // Phrase-mode detection: single cue with multiple words
  const isPhraseMode = page ? page.length === 1 && page[0].text.split(/\s+/).length > 2 : false;

  return (
    <AbsoluteFill style={{backgroundColor: "#080A0F"}}>
      {(point.centers.length ? point.centers : [0.5]).map(video)}

      {/* Razor-thin studio gold seam line in two-speaker split mode */}
      {split && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 958,
            height: 4,
            background:
              "linear-gradient(90deg, rgba(255,212,59,0) 0%, rgba(255,212,59,0.85) 50%, rgba(255,212,59,0) 100%)",
            boxShadow: "0 0 12px rgba(0,0,0,0.9)",
            pointerEvents: "none",
          }}
        />
      )}

      {/* Editorial vignette scrim for crisp floating typography */}
      {!split && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.68) 100%)",
          }}
        />
      )}

      {/* Floating stylised kinetic captions — NO generic rounded box */}
      {page && (
        <div
          style={{
            position: "absolute",
            left: split ? 90 : 90,
            width: maxWidth,
            textAlign: "center",
            bottom: split ? 880 : 395,
            transform: `translateY(${pageY}px) scale(${pageScale})`,
            opacity: pageOpacity,
            fontFamily: CAPTION_FONT,
            fontWeight: 900,
            fontSize: computedSize,
            lineHeight: 1.08,
            letterSpacing: "-0.02em",
            pointerEvents: "none",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center",
            columnGap: isPhraseMode ? 12 : 16,
            rowGap: 10,
          }}
        >
          {(isPhraseMode
            ? page[0].text.split(/\s+/).map((tok, i, arr) => {
                const span = page[0].endMs - page[0].startMs;
                const step = span / Math.max(1, arr.length);
                return {
                  text: tok,
                  startMs: page[0].startMs + i * step,
                  endMs: page[0].startMs + (i + 1) * step,
                };
              })
            : page
          ).map((cue, index) => {
            const isActive = ms >= cue.startMs && ms < cue.endMs;
            const isPast = ms >= cue.endMs;
            const power = isPowerWord(cue.text);
            const dev = isDevanagari(cue.text);
            const wordAge = Math.max(0, ms - cue.startMs);
            const popScale = isActive
              ? interpolate(wordAge, [0, 70, 165], [0.96, power ? 1.15 : 1.1, power ? 1.07 : 1.04], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 1.0;
            const liftY = isActive
              ? interpolate(wordAge, [0, 80], [6, -4], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 0;
            const underlineP = isActive
              ? Math.min(1, wordAge / 110)
              : isPast
                ? 1
                : 0;

            // Display styling: bold uppercase ONLY for Latin text (preserves Devanagari glyphs)
            const displayWord = dev ? cue.text : cue.text.toUpperCase();

            // Active POWER word = skewed editorial highlighter slab + hard offset shadow!
            if (isActive && power) {
              const hot = pageIdx % 2 === 1;
              const bg = hot
                ? "linear-gradient(105deg, #FF512F 0%, #FF8A2B 100%)"
                : "linear-gradient(105deg, #FFD43B 0%, #FFB703 100%)";
              const fg = hot ? "#FFFFFF" : "#111110";
              return (
                <span
                  key={`${cue.startMs}-${index}`}
                  style={{
                    display: "inline-block",
                    padding: "2px 14px 4px",
                    borderRadius: 6,
                    background: bg,
                    color: fg,
                    transform: `translateY(${liftY}px) scale(${popScale}) skewX(-6deg) rotate(${slabTilt(index + pageIdx)}deg)`,
                    boxShadow: "5px 6px 0 rgba(0, 0, 0, 0.92), 0 0 24px rgba(255, 212, 59, 0.35)",
                    border: "3px solid #111110",
                    letterSpacing: dev ? "0em" : "-0.025em",
                    zIndex: 4,
                  }}
                >
                  {displayWord}
                </span>
              );
            }

            // Regular active word = bright gold + crisp ink outline + animated razor underline
            if (isActive) {
              return (
                <span
                  key={`${cue.startMs}-${index}`}
                  style={{
                    position: "relative",
                    display: "inline-block",
                    color: "#FFD43B",
                    transform: `translateY(${liftY}px) scale(${popScale})`,
                    WebkitTextStroke: "8px rgba(0, 0, 0, 0.95)",
                    paintOrder: "stroke fill",
                    textShadow: "0 6px 18px rgba(0,0,0,0.85), 0 0 18px rgba(255,212,59,0.28)",
                    zIndex: 3,
                  }}
                >
                  {displayWord}
                  <span
                    style={{
                      position: "absolute",
                      left: 0,
                      bottom: -4,
                      height: 7,
                      width: `${underlineP * 100}%`,
                      background: "#FF5C35",
                      borderRadius: 2,
                      boxShadow: "0 3px 0 rgba(0,0,0,0.9)",
                    }}
                  />
                </span>
              );
            }

            // Past spoken power words stay subtly tinted warm gold; ordinary words crisp white
            const color = isPast
              ? power
                ? "#FFE07D"
                : "#FFFFFF"
              : "rgba(248, 250, 252, 0.68)";
            return (
              <span
                key={`${cue.startMs}-${index}`}
                style={{
                  display: "inline-block",
                  color,
                  WebkitTextStroke: "7px rgba(0, 0, 0, 0.92)",
                  paintOrder: "stroke fill",
                  textShadow: "0 5px 14px rgba(0, 0, 0, 0.78)",
                  transition: "color 60ms linear",
                }}
              >
                {displayWord}
              </span>
            );
          })}
        </div>
      )}
    </AbsoluteFill>
  );
};

const defaults: Props = {
  frames: 30,
  source: "echo-base.mp4",
  aspect: 9 / 16,
  track: [{frame: 0, centers: []}],
  pages: [],
  zooms: [{frame: 0, zoom: 1.0, instant: true}],
};

export const PodcastComposition = () => (
  <Composition
    id="PodcastReel"
    component={Reel}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={30}
    defaultProps={defaults}
    calculateMetadata={({props}) => ({durationInFrames: props.frames})}
  />
);
