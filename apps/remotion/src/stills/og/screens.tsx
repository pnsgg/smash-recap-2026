import { Sequence } from "remotion";
import type { PlayerRecapProps, TournamentOrganizerRecapProps } from "@shared";
import { PlayerRecapArcadeComponent } from "../../compositions/PlayerRecapArcade";
import { TournamentOrganizerRecapArcadeComponent } from "../../compositions/TournamentOrganizerRecapArcade";
import { PLAYER_RECAP_ARCADE } from "../../constants";
import { arslanAshTekken8Recap, everbloomOrganizerRecap, misterCrimsonSf6Recap } from "./fixtures";

export const VIDEO = PLAYER_RECAP_ARCADE.width;

export type Screen =
  | { id: string; kind: "player"; recap: PlayerRecapProps; frame: number }
  | { id: string; kind: "organizer"; recap: TournamentOrganizerRecapProps; frame: number };

export const SCREENS: Screen[] = [
  { id: "OgScreenTekken8Characters", kind: "player", recap: arslanAshTekken8Recap, frame: 340 },
  { id: "OgScreenSf6CleanSweeps", kind: "player", recap: misterCrimsonSf6Recap, frame: 1000 },
  { id: "OgScreenSf6Characters", kind: "player", recap: misterCrimsonSf6Recap, frame: 340 },
  { id: "OgScreenOrganizerBiggestTournament", kind: "organizer", recap: everbloomOrganizerRecap, frame: 560 },
  { id: "OgScreenOrganizerMostRunGames", kind: "organizer", recap: everbloomOrganizerRecap, frame: 330 },
];

export const FrozenVideo: React.FC<{ screen: Screen }> = ({ screen }) => (
  <Sequence from={-screen.frame} layout="none">
    {screen.kind === "player" ? (
      <PlayerRecapArcadeComponent {...screen.recap} />
    ) : (
      <TournamentOrganizerRecapArcadeComponent {...screen.recap} />
    )}
  </Sequence>
);

export const ScaledVideo: React.FC<{ screen: Screen; size: number }> = ({ screen, size }) => (
  <div style={{ width: size, height: size, position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", width: VIDEO, height: VIDEO, transform: `scale(${size / VIDEO})`, transformOrigin: "0 0" }}>
      <FrozenVideo screen={screen} />
    </div>
  </div>
);

