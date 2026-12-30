import catalog from "./assets.json";

export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;

type Layer = {
  pose: string;
  x: number;
  y: number;
  scale: number;
  flip?: boolean;
};

type Framing = {
  zoom: number;
  x: number;
  y: number;
};

export type Shot = {
  id: string;
  frames: number;
  background: string;
  framing?: Framing;
  layers: Layer[];
};

export type Episode = {
  narration: string | null;
  shots: Shot[];
};

export const poses: Readonly<Record<string, {path: string; height: number}>> =
  catalog.poses;
export const backgrounds: Readonly<Record<string, string>> = catalog.backgrounds;

export function validateEpisode(episode: Episode) {
  if (!Array.isArray(episode.shots) || episode.shots.length === 0) {
    throw new Error("Character Engine needs at least one shot.");
  }
  if (
    episode.narration !== null &&
    !/^(?:[\w -]+\/)*[\w. -]+\.(?:wav|mp3|m4a)$/i.test(episode.narration)
  ) {
    throw new Error("Narration must be a WAV, MP3, or M4A path under public, or null.");
  }

  const shotIds = new Set<string>();
  let duration = 0;
  for (const shot of episode.shots) {
    if (typeof shot.id !== "string" || !shot.id.trim() || shotIds.has(shot.id)) {
      throw new Error(`Shot IDs must be nonempty and unique. Received "${shot.id}".`);
    }
    shotIds.add(shot.id);
    if (!Number.isSafeInteger(shot.frames) || shot.frames < 1) {
      throw new Error(`Shot "${shot.id}" must have a positive integer frame duration.`);
    }
    if (!Object.hasOwn(backgrounds, shot.background)) {
      throw new Error(`Shot "${shot.id}" references unknown background "${shot.background}".`);
    }
    if (!Array.isArray(shot.layers)) {
      throw new Error(`Shot "${shot.id}" must specify its character layer array.`);
    }
    for (const layer of shot.layers) {
      if (!Object.hasOwn(poses, layer.pose)) {
        throw new Error(`Shot "${shot.id}" references unknown pose "${layer.pose}".`);
      }
      if (![layer.x, layer.y, layer.scale].every(Number.isFinite) || layer.scale <= 0) {
        throw new Error(`Shot "${shot.id}" has an invalid placement for "${layer.pose}".`);
      }
    }
    const framing = shot.framing;
    if (framing && (
      ![framing.zoom, framing.x, framing.y].every(Number.isFinite) ||
      framing.zoom < 1 ||
      framing.x < 0 || framing.x > WIDTH ||
      framing.y < 0 || framing.y > HEIGHT
    )) {
      throw new Error(`Shot "${shot.id}" framing needs zoom >= 1 and a focus inside the canvas.`);
    }
    duration += shot.frames;
  }
  if (!Number.isSafeInteger(duration)) {
    throw new Error("Character Engine episode frame count is too large.");
  }
  return duration;
}
