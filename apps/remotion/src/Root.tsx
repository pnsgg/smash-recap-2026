import { Folder } from "remotion";
import "./index.css";
import { PlayerRecapArcade } from "./compositions/PlayerRecapArcade";
import { TournamentOrganizerRecapArcade } from "./compositions/TournamentOrganizerRecapArcade";
import { OgStills } from "./stills/og/OgStills";
import { PlayerStatsCardStill } from "./stills/card/PlayerStatsCard";
import { OrganizerStatsCardStill } from "./stills/card/OrganizerStatsCard";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="OneCredit">
        <PlayerRecapArcade />
        <TournamentOrganizerRecapArcade />
        <Folder name="still-images">
          <PlayerStatsCardStill />
          <OrganizerStatsCardStill />
        </Folder>
        <OgStills />
      </Folder>
    </>
  );
};
