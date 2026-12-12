import {Composition, getInputProps, registerRoot} from "remotion";
import {CharacterEpisode} from "./CharacterEpisode";
import type {CharacterEpisodeProps} from "./CharacterEpisode";
import {FPS, HEIGHT, validateEpisode, WIDTH} from "./episode";

const Root: React.FC = () => {
  const {episode} = getInputProps() as CharacterEpisodeProps;
  return (
    <Composition
      id="CharacterEngineEpisode"
      component={CharacterEpisode}
      defaultProps={{episode}}
      durationInFrames={validateEpisode(episode)}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};

registerRoot(Root);
