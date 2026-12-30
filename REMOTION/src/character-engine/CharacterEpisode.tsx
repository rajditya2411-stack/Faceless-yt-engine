import {Audio} from "@remotion/media";
import {AbsoluteFill, Img, Sequence, staticFile} from "remotion";
import {backgrounds, HEIGHT, poses, WIDTH} from "./episode";
import type {Episode, Shot} from "./episode";

export type CharacterEpisodeProps = {episode: Episode};

function offset(axisSize: number, focus: number, zoom: number) {
  return Math.max(axisSize * (1 - zoom), Math.min(0, axisSize / 2 - focus * zoom));
}

const Still: React.FC<{shot: Shot}> = ({shot}) => {
  const {x, y, zoom} = shot.framing ?? {x: WIDTH / 2, y: HEIGHT / 2, zoom: 1};
  return (
    <AbsoluteFill style={{overflow: "hidden", backgroundColor: "#262329"}}>
      <AbsoluteFill style={{
        transformOrigin: "top left",
        transform: `translate(${offset(WIDTH, x, zoom)}px, ${offset(HEIGHT, y, zoom)}px) scale(${zoom})`,
      }}>
        <Img
          src={staticFile(backgrounds[shot.background])}
          style={{width: WIDTH, height: HEIGHT, objectFit: "cover"}}
        />
        {shot.layers.map((layer, index) => {
          const pose = poses[layer.pose];
          return (
            <div
              key={`${layer.pose}-${index}`}
              style={{position: "absolute", left: layer.x, top: layer.y}}
            >
              <div style={{
                position: "absolute",
                width: 108 * layer.scale,
                height: 17 * layer.scale,
                transform: "translate(-50%, -55%)",
                borderRadius: "50%",
                backgroundColor: "rgba(30, 23, 30, 0.42)",
              }} />
              <Img
                src={staticFile(pose.path)}
                style={{
                  position: "absolute",
                  height: pose.height * layer.scale,
                  width: "auto",
                  left: 0,
                  top: 0,
                  transform: `translate(-50%, -100%) scaleX(${layer.flip ? -1 : 1})`,
                }}
              />
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const CharacterEpisode: React.FC<CharacterEpisodeProps> = ({episode}) => {
  let start = 0;
  return (
    <AbsoluteFill>
      {episode.narration && <Audio src={staticFile(episode.narration)} />}
      {episode.shots.map((shot) => {
        const from = start;
        start += shot.frames;
        return (
          <Sequence key={shot.id} name={shot.id} from={from} durationInFrames={shot.frames}>
            <Still shot={shot} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
