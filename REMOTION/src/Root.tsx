import { Composition } from "remotion";
import { PodcastComposition } from "./PodcastReel";
import { MyComposition } from "./Composition";
import { ZeigarnikCinematic } from "./ZeigarnikCinematic";
import { EchoCinematicEdit } from "./EchoCinematicEdit";
import { OrbiterCinematicEdit } from "./OrbiterCinematicEdit";
import { WojtekCinematicEdit } from "./WojtekCinematicEdit";
import { NewagCinematicEdit } from "./NewagCinematicEdit";
import { TrafficJamCinematicEdit } from "./TrafficJamCinematicEdit";
import { AirCanadaCinematicEdit } from "./AirCanadaCinematicEdit";
import { CharacterEpisode } from "./character-engine/CharacterEpisode";
import { FPS, HEIGHT, validateEpisode, WIDTH } from "./character-engine/episode";
import dryFootprint from "./character-engine/dry-footprint.json";
import dryFootprintPilot from "./character-engine/dry-footprint-pilot.json";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <PodcastComposition />
      <Composition
        id="CharacterEngineDryFootprintPilot"
        component={CharacterEpisode}
        defaultProps={{ episode: dryFootprintPilot }}
        calculateMetadata={({ props }) => ({
          durationInFrames: validateEpisode(props.episode),
        })}
        durationInFrames={validateEpisode(dryFootprintPilot)}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="CharacterEngineDryFootprint"
        component={CharacterEpisode}
        defaultProps={{ episode: dryFootprint }}
        calculateMetadata={({ props }) => ({
          durationInFrames: validateEpisode(props.episode),
        })}
        durationInFrames={validateEpisode(dryFootprint)}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="EchoTitleCard"
        component={MyComposition}
        durationInFrames={300}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="ZeigarnikCinematic"
        component={ZeigarnikCinematic}
        durationInFrames={1022}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="EchoCinematicEdit"
        component={EchoCinematicEdit}
        durationInFrames={1022}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OrbiterCinematicEdit"
        component={OrbiterCinematicEdit}
        durationInFrames={1148}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="WojtekCinematicEdit"
        component={WojtekCinematicEdit}
        durationInFrames={980}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="NewagCinematicEdit"
        component={NewagCinematicEdit}
        durationInFrames={1193}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TrafficJamCinematicEdit"
        component={TrafficJamCinematicEdit}
        durationInFrames={1143}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AirCanadaCinematicEdit"
        component={AirCanadaCinematicEdit}
        durationInFrames={1188}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
