import { Still } from "remotion";
import { GAMES, type PlayerRecapProps } from "@shared";
import { licanePlayerRecap } from "@shared/fixtures/player-recap";
import { PixelText } from "../../compositions/PlayerRecapArcade/components/Pixel";
import { color, display } from "../../compositions/PlayerRecapArcade/theme";
import { loadFonts } from "../../lib/fonts";
import {
  CardImg,
  OneLine,
  tagOnly,
  thousands,
  BigNumber,
  Bug,
  Corner,
  INFO_RIGHT,
  IN,
  LowerThird,
  Monitor,
  Name,
  PANEL,
  Panel,
  PHOTO,
  Placement,
  PixelImage,
  ROW,
  Row,
  SitePage,
  Stats,
  StrapText,
  Stripes,
  CARD,
  WinTile,
} from "./kit";

loadFonts();

export type PlayerCardProps = PlayerRecapProps & {
  /** The game the recap is for, as the site names it: "Super Smash Bros. Ultimate". */
  gameName?: string;
  /** The season the recap covers. */
  year?: number;
};

const ROWS = 4;
const ROWS_TOP = 232;
const NAME_WIDTH = 186;
const STAGE = 100;

export const PlayerCard: React.FC<PlayerCardProps> = ({
  gameName = "Super Smash Bros. Ultimate",
  year = 2026,
  ...recap
}) => {
  const { won, lost } = recap.setRecord;
  const [main = null, ...others] = recap.mostPlayedCharacters;
  const alts = others.slice(0, 3);
  const ranking = recap.rankings[0] ?? null;
  const finishes = recap.bestFinishes.slice(0, ROWS);
  const short = GAMES.find((game) => game.name === gameName)?.short ?? gameName;
  const deciding = recap.decidingGameSets;
  const upset = recap.highestUpset;
  const stripWidth = PHOTO.right - PHOTO.left - 90;

  return (
    <SitePage year={year}>
      <Bug text={`StartRecap ${year}`} />
      <Corner text={`Season ${year}`} />
      <Name text={recap.gamerTag} prefix={recap.prefix} />

      <Stats
        items={[
          { label: "Sets won-lost", value: `${won}-${lost}` },
          { label: "Clean sweeps", value: thousands(recap.cleanSweeps) },
          ...(deciding.count > 0
            ? [
                {
                  label: "Last game won",
                  value: `${deciding.winCount}/${deciding.count}`,
                },
              ]
            : []),
          ...(upset
            ? [
                {
                  label: "Best upset",
                  value: `+${upset.factor}`,
                  note: upset.opponent
                    ? `vs ${upset.opponent.gamerTag}`
                    : undefined,
                },
              ]
            : []),
        ]}
      />

      <LowerThird tab="Tournaments" style={{ top: 194 }}>
        <div style={display(16, color.ground)}>
          {thousands(recap.totalTournaments)} {short} tournaments
        </div>
      </LowerThird>
      <div
        style={{
          position: "absolute",
          left: IN,
          width: INFO_RIGHT - IN,
          top: ROWS_TOP,
          display: "flex",
          flexDirection: "column",
          gap: ROW.gap,
        }}
      >
        {finishes.map((f) => {
          const best = f.placement === 1;
          return (
            <Row
              key={`${f.tournamentName}-${f.eventName}`}
              best={best}
              tier={f.ultrankTier}
              nameWidth={NAME_WIDTH}
              name={f.tournamentName}
              figure={
                <Placement
                  place={f.placement}
                  tone={best ? color.ground : color.ink}
                />
              }
              right={f.wins.map((w) => (
                <WinTile
                  key={`${w.name}-${w.seed}`}
                  renderUrl={w.renderUrl}
                  stockIconUrl={w.stockIconUrl}
                  tag={tagOnly(w.name)}
                />
              ))}
            />
          );
        })}
      </div>

      {main ? (
        <>
          <Panel />
          <div
            style={{
              position: "absolute",
              left: IN,
              top: PANEL.top,
              width: STAGE,
              height: PANEL.height,
              overflow: "hidden",
            }}
          >
            <Stripes width={STAGE} height={PANEL.height} />
          </div>
          <div
            style={{
              position: "absolute",
              left: IN + STAGE / 2,
              bottom: CARD.height - PANEL.top - PANEL.height + 14,
              transform: "translateX(-50%)",
            }}
          >
            <PixelImage src={main.renderUrl} rows={26} maxCols={30} px={3} />
          </div>
          <div
            style={{
              position: "absolute",
              left: IN + 6,
              top: PANEL.top + PANEL.height - 20,
              width: STAGE - 12,
              height: 15,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: color.accent,
              transform: "skewX(-8deg)",
            }}
          >
            <div
              style={{
                fontWeight: 800,
                fontSize: 9,
                letterSpacing: "0.06em",
                color: color.ground,
              }}
            >
              MAIN · 1P
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: IN + STAGE + 16,
              right: CARD.width - INFO_RIGHT + 14,
              top: PANEL.top + 12,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <OneLine text={main.characterName} width={170} size={15} />
              <div
                style={{
                  marginLeft: "auto",
                  width: 1,
                  height: 16,
                  backgroundColor: "rgba(233,241,234,0.25)",
                }}
              />
              <PixelText
                text={thousands(main.count)}
                px={2}
                fill={color.accent}
              />
              <div style={{ fontWeight: 700, fontSize: 9, color: color.muted }}>
                games
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {alts.map((c) => (
                <div
                  key={c.characterId}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "3px 8px 3px 3px",
                    backgroundColor: color.raised2,
                  }}
                >
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: color.ground,
                    }}
                  >
                    <CardImg
                      src={c.stockIconUrl}
                      style={{ width: 18, height: 18, objectFit: "contain" }}
                    />
                  </div>
                  <PixelText
                    text={thousands(c.count)}
                    px={2}
                    fill={color.ink}
                  />
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}

      <Monitor
        avatarUrl={recap.avatarUrl}
        fallback={
          main ? (
            <PixelImage src={main.renderUrl} rows={100} maxCols={60} px={4} />
          ) : null
        }
        tag={ranking ? "Rank" : "On air"}
        strap={
          ranking ? (
            <>
              <div
                style={{
                  width: 14,
                  height: 14,
                  flex: "none",
                  overflow: "hidden",
                }}
              >
                <CardImg
                  src={ranking.imageUrl}
                  style={{ width: 14, height: 14, objectFit: "cover" }}
                />
              </div>
              <StrapText
                text={`${ranking.seriesName} · ${ranking.title}`}
                width={stripWidth}
              />
            </>
          ) : (
            <StrapText
              text={`Player recap · ${short}`}
              width={stripWidth + 20}
            />
          )
        }
      />
      {ranking ? <BigNumber value={String(ranking.rank)} /> : null}
    </SitePage>
  );
};

export const PLAYER_CARD_ID = "PlayerCard";

export const PlayerCardStill: React.FC = () => (
  <Still
    id={PLAYER_CARD_ID}
    component={PlayerCard}
    width={CARD.width * CARD.scale}
    height={CARD.height * CARD.scale}
    defaultProps={licanePlayerRecap}
  />
);
