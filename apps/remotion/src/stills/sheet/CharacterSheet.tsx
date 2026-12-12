import { AbsoluteFill, Still } from "remotion";
import { licanePlayerRecap } from "@shared/fixtures/player-recap";
import { PlayerVhsCard } from "../card/PlayerVhsCard";
import type { PlayerCardProps } from "../card/PlayerStatsCard";
import { VHS } from "../card/vhs";

export type CharacterSheetProps = {
  recap: PlayerCardProps;
  characters: { id: string; name: string }[];
};

export const SHEET = { columns: 8, scale: 0.5, label: 56, background: "#1b0015" } as const;

const CARD = { width: VHS.width * VHS.scale, height: VHS.height * VHS.scale } as const;
const CELL = { width: CARD.width * SHEET.scale, height: CARD.height * SHEET.scale + SHEET.label } as const;

const sheetSize = (count: number) => ({
  width: CELL.width * SHEET.columns,
  height: CELL.height * Math.max(1, Math.ceil(count / SHEET.columns)),
});

export const CharacterSheet: React.FC<CharacterSheetProps> = ({ recap, characters }) => (
  <AbsoluteFill style={{ background: SHEET.background }}>
    {characters.map((character, i) => (
      <div
        key={character.id}
        style={{
          position: "absolute",
          left: (i % SHEET.columns) * CELL.width,
          top: Math.floor(i / SHEET.columns) * CELL.height,
          width: CELL.width,
          height: CELL.height,
        }}
      >
        <div
          style={{
            height: SHEET.label,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: "Jost",
            fontWeight: 700,
            fontSize: 30,
            color: "#ffffff",
          }}
        >
          {character.name}
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: SHEET.label,
            width: CARD.width,
            height: CARD.height,
            transform: `scale(${SHEET.scale})`,
            transformOrigin: "0 0",
          }}
        >
          <PlayerVhsCard
            {...recap}
            mostPlayedCharacters={[
              {
                characterId: character.id,
                characterName: character.name,
                renderUrl: null,
                stockIconUrl: null,
                count: 1,
              },
            ]}
          />
        </div>
      </div>
    ))}
  </AbsoluteFill>
);

export const CharacterSheetStill: React.FC = () => (
  <Still
    id="CharacterSheet"
    component={CharacterSheet}
    width={sheetSize(1).width}
    height={sheetSize(1).height}
    defaultProps={{ recap: licanePlayerRecap, characters: [{ id: "1279", name: "Diddy Kong" }] }}
    calculateMetadata={({ props }) => sheetSize(props.characters.length)}
  />
);
