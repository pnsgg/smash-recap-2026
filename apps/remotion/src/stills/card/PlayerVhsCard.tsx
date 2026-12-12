import { Still } from "remotion";
import { licanePlayerRecap } from "@shared/fixtures/player-recap";
import { characterPicture } from "../../lib/characters";
import { Character } from "./hero";
import { counted, fullSize, tagOnly, thousands } from "./kit";
import type { PlayerCardProps } from "./PlayerStatsCard";
import { ordinal, VHS, VhsCard, type Highlight } from "./vhs";

export const PlayerVhsCard: React.FC<PlayerCardProps> = (recap) => {
  const main = recap.mostPlayedCharacters[0] ?? null;
  const picture = main ? characterPicture(main.characterId, main.renderUrl) : null;
  const finish = recap.bestFinishes[0] ?? null;
  const upset = recap.highestUpset;
  const foe = upset?.opponent?.gamerTag ? tagOnly(upset.opponent.gamerTag) : null;
  const series = recap.seriesPlayed[0] ?? null;
  const { won, lost } = recap.setRecord;

  const highlights: Highlight[] = [
    ...(finish
      ? [
          {
            number: ordinal(finish.placement),
            label: "Best run",
            value: finish.tournamentName,
            sub: [
              finish.eventName,
              finish.ultrankTier ? `Tier ${finish.ultrankTier}` : null,
              counted(finish.entrants, "entrant", "entrants"),
            ]
              .filter(Boolean)
              .join(" · "),
          },
        ]
      : []),
    ...(upset
      ? [
          {
            number: `+${upset.factor}`,
            label: "Biggest upset",
            value: foe ?? upset.tournamentName,
            sub: foe ? `${upset.tournamentName} · ${upset.eventName}` : upset.eventName,
          },
        ]
      : series
        ? [
            {
              number: null,
              label: "Most attended series",
              value: series.name,
              sub: counted(series.count, "edition", "editions"),
              image: fullSize(series.imageUrl),
            },
          ]
        : []),
  ];
  const totals = [
    { value: thousands(recap.totalTournaments), label: "Tournaments" },
    { value: thousands(recap.totalSets), label: "Sets played" },
    ...(won + lost > 0
      ? [{ value: `${Math.round((won / (won + lost)) * 100)}%`, label: "Sets won" }]
      : []),
  ];

  return (
    <VhsCard
      tag={recap.gamerTag}
      prefix={recap.prefix}
      highlights={highlights}
      totals={totals}
      hero={
        main && picture ? (
          <Character
            src={picture.src}
            untouched={picture.untouched || /^random/i.test(main.characterName)}
          />
        ) : null
      }
    />
  );
};

export const PLAYER_VHS_CARD_ID = "PlayerVhsCard";

export const PlayerVhsCardStill: React.FC = () => (
  <Still
    id={PLAYER_VHS_CARD_ID}
    component={PlayerVhsCard}
    width={VHS.width * VHS.scale}
    height={VHS.height * VHS.scale}
    defaultProps={licanePlayerRecap}
  />
);
