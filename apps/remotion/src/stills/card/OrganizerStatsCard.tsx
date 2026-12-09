import { Still } from "remotion";
import { GAMES, type TournamentOrganizerRecapProps } from "@shared";
import { licaneTournamentOrganiserRecap } from "@shared/fixtures/tournament-organiser-recap";
import {
  PixelText,
  pixelWidth,
} from "../../compositions/PlayerRecapArcade/components/Pixel";
import { color, display } from "../../compositions/PlayerRecapArcade/theme";
import { loadFonts } from "../../lib/fonts";
import {
  Bug,
  CARD,
  Corner,
  IN,
  Index,
  OneLine,
  SitePage,
  thousands,
  Totals,
  WIDTH,
} from "./kit";
import { ICON, Name, NAME_WIDTH, Photo, Thumb, Title } from "./PlayerStatsCard";

loadFonts();

export type OrganizerCardProps = TournamentOrganizerRecapProps & {
  year?: number;
};

const TOP = 3;
const LISTS = [238, 352] as const;
const LIST_ROW = 26;
const CHART = { top: 466, bar: 32 } as const;
const TOTALS = 556;

type Line = {
  key: string;
  imageUrl: string | null;
  name: string;
  note: string;
};

const Games: React.FC<{ lines: ReadonlyArray<Line> }> = ({ lines }) => (
  <div
    style={{ marginTop: 4, display: "flex", flexDirection: "column", gap: 4 }}
  >
    {lines.map((l) => (
      <div
        key={l.key}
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
          <Thumb src={l.imageUrl} />
        </div>
        <OneLine text={l.name} width={NAME_WIDTH - 100} size={12} />
        <div
          style={{
            marginLeft: "auto",
            flex: "none",
            fontWeight: 700,
            fontSize: 10,
            color: color.muted,
          }}
        >
          {l.note}
        </div>
      </div>
    ))}
  </div>
);

const List: React.FC<{
  top: number;
  title: string;
  unit: string;
  rows: ReadonlyArray<{
    key: string;
    imageUrl: string | null;
    name: string;
    count: number;
  }>;
}> = ({ top, title, unit, rows }) => {
  const countWidth = Math.max(
    0,
    ...rows.map((r) => pixelWidth(thousands(r.count), 2)),
  );
  return (
    <div
      style={{
        position: "absolute",
        left: IN,
        top,
        width: WIDTH,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Title text={title} />
      {rows.map((r, i) => (
        <div
          key={r.key}
          style={{
            height: LIST_ROW,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <div style={{ width: 14, flex: "none", display: "flex" }}>
            <Index n={i + 1} />
          </div>
          <Thumb src={r.imageUrl} />
          <OneLine
            text={r.name}
            width={WIDTH - 14 - ICON - 24 - countWidth - 60}
            size={13}
          />
          <div
            style={{
              marginLeft: "auto",
              flex: "none",
              display: "flex",
              alignItems: "flex-end",
              gap: 6,
            }}
          >
            <PixelText text={thousands(r.count)} px={2} fill={color.muted} />
            <div
              style={{
                width: 50,
                fontWeight: 700,
                fontSize: 9,
                lineHeight: 1,
                color: color.muted,
              }}
            >
              {unit}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const Months: React.FC<{
  months: ReadonlyArray<{ month: string; count: number }>;
}> = ({ months }) => {
  const max = Math.max(1, ...months.map((m) => m.count));
  const slot = WIDTH / Math.max(1, months.length);
  return (
    <div
      style={{ position: "absolute", left: IN, top: CHART.top, width: WIDTH }}
    >
      <Title text="Tournaments by month" />
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        {months.map((m) => {
          const top = m.count === max && m.count > 0;
          return (
            <div
              key={m.month}
              style={{
                width: slot,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
              }}
            >
              <div
                style={{
                  fontWeight: 800,
                  fontSize: 8,
                  lineHeight: 1,
                  color: top ? color.accent : color.muted,
                }}
              >
                {m.count}
              </div>
              <div
                style={{
                  width: slot - 10,
                  height: Math.max(2, Math.round((m.count / max) * CHART.bar)),
                  backgroundColor: top ? color.accent : color.raised2,
                }}
              />
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 8,
                  lineHeight: 1,
                  color: color.muted,
                }}
              >
                {m.month}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const OrganizerStatsCard: React.FC<OrganizerCardProps> = ({
  year = 2026,
  ...recap
}) => {
  const totalEvents = recap.gamesOrganized.reduce(
    (sum, game) => sum + game.count,
    0,
  );
  const crowds = recap.biggestTournaments
    .filter((t) => t.attendees > 0)
    .slice(0, TOP);
  const series = [...recap.seriesOrganized]
    .sort((a, b) => b.count - a.count)
    .filter((s) => s.count > 1)
    .slice(0, TOP);
  const months = recap.tournamentsByMonth;
  const initial = [...recap.gamerTag.trim()][0]?.toUpperCase() ?? "?";
  const listTops = series.length > 0 ? LISTS : ([LISTS[0], 0] as const);

  return (
    <SitePage year={year}>
      <Bug text={`StartRecap ${year}`} />
      <Corner text="Organizer" />
      <Photo
        avatarUrl={recap.avatarUrl}
        fallback={<div style={display(112, color.ink)}>{initial}</div>}
        sprite={null}
      />
      <Name text={recap.gamerTag} prefix={null}>
        <Games
          lines={recap.gamesOrganized.slice(0, TOP).map((g) => ({
            key: g.videogameId,
            imageUrl: g.imageUrl,
            name:
              GAMES.find((game) => game.id === g.videogameId)?.short ??
              g.videogameName,
            note: `${thousands(g.count)} events`,
          }))}
        />
      </Name>

      {crowds.length > 0 ? (
        <List
          top={listTops[0]}
          title="Biggest tournaments"
          unit="attendees"
          rows={crowds.map((t, i) => ({
            key: `${t.tournamentName}-${i}`,
            imageUrl: t.tournamentImageUrl,
            name: t.tournamentName,
            count: t.attendees,
          }))}
        />
      ) : null}
      {series.length > 0 ? (
        <List
          top={listTops[1]}
          title="Series"
          unit="editions"
          rows={series.map((s) => ({
            key: s.name,
            imageUrl: s.imageUrl,
            name: s.name,
            count: s.count,
          }))}
        />
      ) : null}

      {months.length > 0 ? <Months months={months} /> : null}

      <Totals
        top={TOTALS}
        items={[
          {
            label: "Tournaments run",
            value: thousands(recap.totalTournaments),
          },
          { label: "Events", value: thousands(totalEvents) },
          { label: "Games run", value: String(recap.gamesOrganized.length) },
        ]}
      />
    </SitePage>
  );
};

export const ORGANIZER_STATS_CARD_ID = "OrganizerStatsCard";

export const OrganizerStatsCardStill: React.FC = () => (
  <Still
    id={ORGANIZER_STATS_CARD_ID}
    component={OrganizerStatsCard}
    width={CARD.width * CARD.scale}
    height={CARD.height * CARD.scale}
    defaultProps={licaneTournamentOrganiserRecap}
  />
);
