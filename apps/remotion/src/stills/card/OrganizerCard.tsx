import { Still } from "remotion";
import type { TournamentOrganizerRecapProps } from "@shared";
import { licaneTournamentOrganiserRecap } from "@shared/fixtures/tournament-organiser-recap";
import {
  PixelText,
  pixelWidth,
} from "../../compositions/PlayerRecapArcade/components/Pixel";
import { color, display } from "../../compositions/PlayerRecapArcade/theme";
import { loadFonts } from "../../lib/fonts";
import {
  BigNumber,
  CardImg,
  OneLine,
  thousands,
  Bug,
  Corner,
  INFO_RIGHT,
  IN,
  LowerThird,
  Monitor,
  Name,
  Panel,
  PHOTO,
  ROW,
  Row,
  SitePage,
  Stats,
  StrapText,
  CARD,
} from "./kit";

loadFonts();

export type OrganizerCardProps = TournamentOrganizerRecapProps & {
  /** The season the recap covers. */
  year?: number;
};

const ROWS = 4;
const ROWS_TOP = 232;
const FIGURE_WIDTH = 118;
const NAME_WIDTH = 250;
const GAMES = 3;

const Attendees: React.FC<{ count: number; tone: string }> = ({
  count,
  tone,
}) => {
  const text = thousands(count);
  const px = [3, 2].find((p) => pixelWidth(text, p) <= 52) ?? 2;
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
      <PixelText text={text} px={px} fill={tone} />
      <div
        style={{
          fontWeight: 800,
          fontSize: 8,
          letterSpacing: "0.05em",
          color: tone,
        }}
      >
        ATTENDEES
      </div>
    </div>
  );
};

export const OrganizerCard: React.FC<OrganizerCardProps> = ({
  year = 2026,
  ...recap
}) => {
  const totalEvents = recap.gamesOrganized.reduce(
    (sum, game) => sum + game.count,
    0,
  );
  const crowds = recap.biggestTournaments
    .filter((t) => t.attendees > 0)
    .slice(0, ROWS);
  const games = recap.gamesOrganized.slice(0, GAMES);
  const series =
    [...recap.seriesOrganized]
      .sort((a, b) => b.count - a.count)
      .find((s) => s.count > 1) ?? null;
  const initial = [...recap.gamerTag.trim()][0]?.toUpperCase() ?? "?";

  return (
    <SitePage year={year}>
      <Bug text={`StartRecap ${year}`} />
      <Corner text={`Season ${year}`} />
      <Name text={recap.gamerTag} />

      <Stats
        items={[
          { label: "Events", value: thousands(totalEvents) },
          { label: "Games run", value: String(recap.gamesOrganized.length) },
        ]}
      />

      <LowerThird tab="Biggest tournaments" style={{ top: 194 }}>
        {series ? (
          <>
            <div
              style={{ fontWeight: 800, fontSize: 9, color: color.cardMuted }}
            >
              Top series
            </div>
            <OneLine
              text={series.name}
              width={130}
              size={13}
              tone={color.ground}
            />
            <div
              style={{
                marginLeft: "auto",
                display: "flex",
                alignItems: "center",
                gap: 5,
              }}
            >
              <PixelText
                text={thousands(series.count)}
                px={2}
                fill={color.ground}
              />
              <div
                style={{ fontWeight: 800, fontSize: 9, color: color.ground }}
              >
                editions
              </div>
            </div>
          </>
        ) : null}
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
        {crowds.map((t, i) => {
          const best = i === 0;
          return (
            <Row
              key={`${t.tournamentName}-${i}`}
              best={best}
              figureWidth={FIGURE_WIDTH}
              figure={
                <Attendees
                  count={t.attendees}
                  tone={best ? color.ground : color.ink}
                />
              }
              nameWidth={NAME_WIDTH}
              name={t.tournamentName}
              right={
                <div
                  style={{
                    width: 34,
                    height: 34,
                    overflow: "hidden",
                    backgroundColor: color.raised,
                  }}
                >
                  <CardImg
                    src={t.tournamentImageUrl}
                    style={{ width: 34, height: 34, objectFit: "cover" }}
                  />
                </div>
              }
            />
          );
        })}
      </div>

      {games.length > 0 ? (
        <Panel
          style={{
            padding: "9px 12px",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <div
              style={{ width: 5, height: 5, backgroundColor: color.accent }}
            />
            <div style={{ fontWeight: 700, fontSize: 9, color: color.muted }}>
              Games run · events
            </div>
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            {games.map((game) => (
              <div
                key={game.videogameId}
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    flex: "none",
                    overflow: "hidden",
                    backgroundColor: color.raised2,
                  }}
                >
                  <CardImg
                    src={game.imageUrl}
                    style={{ width: 40, height: 40, objectFit: "cover" }}
                  />
                </div>
                <div
                  style={{
                    minWidth: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                  }}
                >
                  <PixelText
                    text={thousands(game.count)}
                    px={2}
                    fill={color.accent}
                  />
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: 8,
                      lineHeight: 1.15,
                      maxHeight: 19,
                      overflow: "hidden",
                      color: color.muted,
                    }}
                  >
                    {game.videogameName}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      ) : null}

      <Monitor
        avatarUrl={recap.avatarUrl}
        fallback={<div style={display(160, color.ink)}>{initial}</div>}
        tag="On air"
        strap={
          <StrapText
            text="Tournaments run"
            width={PHOTO.right - PHOTO.left - 90}
          />
        }
      />
      <BigNumber value={thousands(recap.totalTournaments)} />
    </SitePage>
  );
};

export const ORGANIZER_CARD_ID = "OrganizerCard";

export const OrganizerCardStill: React.FC = () => (
  <Still
    id={ORGANIZER_CARD_ID}
    component={OrganizerCard}
    width={CARD.width * CARD.scale}
    height={CARD.height * CARD.scale}
    defaultProps={licaneTournamentOrganiserRecap}
  />
);
