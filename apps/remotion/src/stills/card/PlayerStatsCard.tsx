import { Still } from "remotion";
import { GAMES, type PlayerRecapProps } from "@shared";
import { licanePlayerRecap } from "@shared/fixtures/player-recap";
import { PixelText } from "../../compositions/PlayerRecapArcade/components/Pixel";
import {
  color,
  display,
  fitDisplay,
} from "../../compositions/PlayerRecapArcade/theme";
import { loadFonts } from "../../lib/fonts";
import {
  Bug,
  CARD,
  CardImg,
  COLUMN_WIDTH,
  Corner,
  fullSize,
  Highlight,
  IN,
  OneLine,
  Ordinal,
  PixelImage,
  Series,
  SITE_COLOR,
  SitePage,
  tagOnly,
  thousands,
  Totals,
  Upset,
  WIDTH,
} from "./kit";

loadFonts();

export type PlayerCardProps = PlayerRecapProps & {
  gameName?: string;
  year?: number;
};

const TOP = 3;
export const PHOTO = { size: 150, top: 64 } as const;
const NAME_LEFT = IN + PHOTO.size + 52;
export const NAME_WIDTH = IN + WIDTH - NAME_LEFT;
const HIGHLIGHTS = [248, 320] as const;
const FINISHES = 396;
const TOTALS = 534;
const TIER = 26;
export const ROW = 28;
export const ICON = 24;
const LOUD_TIERS = new Set(["SP", "P+", "P", "S+", "S"]);
const FACE = 24;

export const Photo: React.FC<{
  avatarUrl: string | null;
  fallback: React.ReactNode;
  sprite: React.ReactNode;
}> = ({ avatarUrl, fallback, sprite }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: IN + 8,
        top: PHOTO.top + 8,
        width: PHOTO.size,
        height: PHOTO.size,
        backgroundColor: color.accent,
      }}
    />
    <div
      style={{
        position: "absolute",
        left: IN,
        top: PHOTO.top,
        width: PHOTO.size,
        height: PHOTO.size,
        overflow: "hidden",
        backgroundColor: color.raised,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {avatarUrl ? (
        <CardImg
          src={fullSize(avatarUrl)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          fallback={fallback}
        />
      ) : (
        fallback
      )}
    </div>
    {sprite ? (
      <div
        style={{
          position: "absolute",
          left: IN + PHOTO.size - 36,
          bottom: CARD.height - PHOTO.top - PHOTO.size - 14,
        }}
      >
        {sprite}
      </div>
    ) : null}
  </>
);

export const Name: React.FC<{
  text: string;
  prefix: string | null;
  children?: React.ReactNode;
}> = ({ text, prefix, children = null }) => {
  const size = fitDisplay(text, 48, NAME_WIDTH);
  const layer = (
    fill: string,
    dx: number,
    dy: number,
  ): React.CSSProperties => ({
    ...display(size, fill),
    position: "absolute",
    left: dx,
    top: dy,
  });
  return (
    <div
      style={{
        position: "absolute",
        left: NAME_LEFT,
        top: PHOTO.top - 4,
        width: NAME_WIDTH,
        height: 176,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 8,
      }}
    >
      {prefix ? <div style={display(16, color.muted)}>{prefix}</div> : null}
      <div style={{ position: "relative", width: NAME_WIDTH, height: size }}>
        <div style={{ ...layer(SITE_COLOR.red, -3, 0), opacity: 0.9 }}>
          {text}
        </div>
        <div style={{ ...layer(SITE_COLOR.blue, 3, 1), opacity: 0.9 }}>
          {text}
        </div>
        <div style={layer(color.ink, 0, 0)}>{text}</div>
      </div>
      {children}
    </div>
  );
};

const Person: React.FC<{
  imageUrl: string | null;
  tag: string;
  sub: string;
}> = ({ imageUrl, tag, sub }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
    <div
      style={{
        width: FACE,
        height: FACE,
        flex: "none",
        overflow: "hidden",
        backgroundColor: color.raised2,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <CardImg
        src={imageUrl ? fullSize(imageUrl) : null}
        style={{ width: FACE, height: FACE, objectFit: "cover" }}
        fallback={
          <div style={display(16, color.ink)}>
            {[...tag.trim()][0]?.toUpperCase() ?? "?"}
          </div>
        }
      />
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <OneLine text={tag} width={COLUMN_WIDTH - FACE - 8} size={13} />
      <OneLine
        text={sub}
        width={COLUMN_WIDTH - FACE - 8}
        size={10}
        weight={700}
        tone={color.muted}
      />
    </div>
  </div>
);

export const Thumb: React.FC<{ src: string | null }> = ({ src }) => (
  <div
    style={{
      width: ICON,
      height: ICON,
      flex: "none",
      overflow: "hidden",
      backgroundColor: color.raised2,
    }}
  >
    <CardImg
      src={src}
      style={{ width: ICON, height: ICON, objectFit: "cover" }}
    />
  </div>
);

export const Title: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ ...display(16, color.muted), marginBottom: 8 }}>{text}</div>
);

const Characters: React.FC<{
  characters: ReadonlyArray<{
    characterId: string;
    characterName: string;
    stockIconUrl: string | null;
    count: number;
  }>;
}> = ({ characters }) => (
  <div
    style={{ marginTop: 4, display: "flex", flexDirection: "column", gap: 4 }}
  >
    {characters.map((c) => (
      <div
        key={c.characterId}
        style={{ height: 20, display: "flex", alignItems: "center", gap: 8 }}
      >
        <div
          style={{
            width: 20,
            height: 20,
            flex: "none",
            overflow: "hidden",
            backgroundColor: color.raised2,
          }}
        >
          <CardImg
            src={c.stockIconUrl}
            style={{ width: 20, height: 20, objectFit: "cover" }}
          />
        </div>
        <OneLine text={c.characterName} width={NAME_WIDTH - 100} size={12} />
        <div
          style={{
            marginLeft: "auto",
            flex: "none",
            fontWeight: 700,
            fontSize: 10,
            color: color.muted,
          }}
        >
          {thousands(c.count)} games
        </div>
      </div>
    ))}
  </div>
);

const Tier: React.FC<{ tier: string }> = ({ tier }) => (
  <div
    style={{
      flex: "none",
      padding: "3px 5px",
      backgroundColor: LOUD_TIERS.has(tier) ? color.accent : color.casing,
      fontWeight: 800,
      fontSize: 8,
      lineHeight: 1,
      color: SITE_COLOR.cardInk,
    }}
  >
    {tier}
  </div>
);

const Finishes: React.FC<{
  finishes: ReadonlyArray<{
    tournamentName: string;
    eventName: string;
    tournamentImageUrl: string | null;
    placement: number;
    ultrankTier: string | null;
  }>;
}> = ({ finishes }) => {
  const tiered = finishes.some((f) => f.ultrankTier);
  return (
    <div
      style={{
        position: "absolute",
        left: IN,
        top: FINISHES,
        width: WIDTH,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Title text="Best finishes" />
      {finishes.map((f) => (
        <div
          key={`${f.tournamentName}-${f.eventName}`}
          style={{ height: ROW, display: "flex", alignItems: "center", gap: 8 }}
        >
          <div style={{ width: 26, flex: "none", display: "flex" }}>
            <Ordinal place={f.placement} />
          </div>
          <Thumb src={f.tournamentImageUrl} />
          {tiered ? (
            <div style={{ width: TIER, flex: "none", display: "flex" }}>
              {f.ultrankTier ? <Tier tier={f.ultrankTier} /> : null}
            </div>
          ) : null}
          <OneLine
            text={f.tournamentName}
            width={WIDTH - 26 - ICON - 16 - (tiered ? TIER + 8 : 0)}
            size={13}
          />
        </div>
      ))}
    </div>
  );
};

const Count: React.FC<{ value: string; unit: string }> = ({ value, unit }) => (
  <div style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>
    <PixelText text={value} px={3} fill={color.accent} />
    <div style={{ fontWeight: 700, fontSize: 10, color: color.muted }}>
      {unit}
    </div>
  </div>
);

export const PlayerStatsCard: React.FC<PlayerCardProps> = ({
  gameName = "Super Smash Bros. Ultimate",
  year = 2026,
  ...recap
}) => {
  const { won, lost } = recap.setRecord;
  const characters = recap.mostPlayedCharacters.slice(0, TOP);
  const main = characters[0] ?? null;
  const ranking = recap.rankings[0] ?? null;
  const upset = recap.highestUpset;
  const series = recap.seriesPlayed.find((s) => s.count > 1) ?? null;
  const short = GAMES.find((game) => game.name === gameName)?.short ?? gameName;
  const rival = recap.rival?.gamerTag ? recap.rival : null;
  const beaten = recap.mostBeaten[0] ?? null;
  const sameFoe =
    rival !== null &&
    beaten !== null &&
    tagOnly(beaten.name) === tagOnly(rival.gamerTag ?? "");

  const cells: { label: string; body: React.ReactNode }[] = [
    ...(upset
      ? [
          {
            label: "Best upset",
            body: (
              <Upset
                factor={upset.factor}
                opponent={
                  upset.opponent?.gamerTag
                    ? tagOnly(upset.opponent.gamerTag)
                    : null
                }
                tournament={upset.tournamentName}
              />
            ),
          },
        ]
      : []),
    ...(series
      ? [
          {
            label: "Top series",
            body: (
              <Series
                name={series.name}
                count={series.count}
                imageUrl={series.imageUrl}
                width={COLUMN_WIDTH}
              />
            ),
          },
        ]
      : []),
    ...(rival
      ? [
          {
            label: "Rival",
            body: (
              <Person
                imageUrl={rival.avatarUrl}
                tag={tagOnly(rival.gamerTag ?? "")}
                sub={`${rival.playerWonSet}-${rival.opponentWonSet} in ${rival.totalSets} sets`}
              />
            ),
          },
        ]
      : []),
    ...(beaten && !sameFoe
      ? [
          {
            label: "Most beaten",
            body: (
              <Person
                imageUrl={beaten.stockIconUrl}
                tag={tagOnly(beaten.name)}
                sub={`beaten ${beaten.count} times`}
              />
            ),
          },
        ]
      : []),
  ];
  const sweepsInCell = cells.length < 4;
  if (sweepsInCell) {
    cells.push({
      label: "Reverse sweeps",
      body: <Count value={thousands(recap.reverseSweeps.won)} unit="won" />,
    });
  }

  return (
    <SitePage year={year}>
      <Bug text={`StartRecap ${year}`} />
      <Corner text={short} />
      <Photo
        avatarUrl={recap.avatarUrl}
        fallback={
          main ? (
            <PixelImage src={main.renderUrl} rows={44} maxCols={44} px={3} />
          ) : null
        }
        sprite={
          recap.avatarUrl && main ? (
            <PixelImage src={main.renderUrl} rows={22} maxCols={24} px={3} />
          ) : null
        }
      />
      <Name text={recap.gamerTag} prefix={recap.prefix}>
        {ranking ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Ordinal place={ranking.rank} />
            <OneLine
              text={ranking.seriesName}
              width={NAME_WIDTH - 50}
              size={12}
              weight={700}
              tone={color.muted}
            />
          </div>
        ) : null}
        <Characters characters={characters} />
      </Name>

      {cells.slice(0, 4).map((cell, i) => (
        <Highlight
          key={cell.label}
          side={i % 2 === 0 ? "left" : "right"}
          top={HIGHLIGHTS[Math.floor(i / 2)]!}
          label={cell.label}
        >
          {cell.body}
        </Highlight>
      ))}

      <Finishes finishes={recap.bestFinishes.slice(0, TOP)} />

      <Totals
        top={TOTALS}
        items={[
          ...(won + lost > 0
            ? [
                {
                  label: "Sets won",
                  value: `${Math.round((won / (won + lost)) * 100)}%`,
                },
              ]
            : []),
          { label: "Sets played", value: thousands(recap.totalSets) },
          { label: "Tournaments", value: thousands(recap.totalTournaments) },
          { label: "Clean sweeps", value: thousands(recap.cleanSweeps) },
          ...(sweepsInCell
            ? []
            : [
                {
                  label: "Reverse sweeps",
                  value: thousands(recap.reverseSweeps.won),
                },
              ]),
        ]}
      />
    </SitePage>
  );
};

export const PLAYER_STATS_CARD_ID = "PlayerStatsCard";

export const PlayerStatsCardStill: React.FC = () => (
  <Still
    id={PLAYER_STATS_CARD_ID}
    component={PlayerStatsCard}
    width={CARD.width * CARD.scale}
    height={CARD.height * CARD.scale}
    defaultProps={licanePlayerRecap}
  />
);
