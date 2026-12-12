import type { CSSProperties, ReactNode } from "react";
import { Wordmark } from "../components/Wordmark";
import { findGame } from "@shared";
import type { RecapStats } from "../api";
import "./Analytics.css";

const number = (n: number) => n.toLocaleString("en-US");

type Bar = { key: string; label: string; value: number; tip: string };

function Panel({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="stats-panel">
      <header className="stats-panel__head">
        <h2 className="stats-panel__title">{title}</h2>
        {note ? <p className="stats-panel__note">{note}</p> : null}
      </header>
      {children}
    </section>
  );
}

function Bars({ rows, max = Math.max(...rows.map((r) => r.value), 1) }: { rows: Bar[]; max?: number }) {
  return (
    <ol className="stats-bars">
      {rows.map((row) => (
        <li key={row.key} className="stats-bar" tabIndex={0}>
          <span className="stats-bar__label">{row.label}</span>
          <span className="stats-bar__track">
            {row.value > 0 ? (
              <span className="stats-bar__fill" style={{ "--share": row.value / max } as CSSProperties} />
            ) : null}
            <span className="stats-bar__value">{number(row.value)}</span>
          </span>
          <span className="stats-tip" role="tooltip">
            {row.tip}
          </span>
        </li>
      ))}
    </ol>
  );
}

const DOWNLOAD_ROWS = [
  { format: "image", outcome: "downloaded", label: "Images downloaded" },
  { format: "image", outcome: "failed", label: "Images failed" },
  { format: "video", outcome: "downloaded", label: "Videos downloaded" },
  { format: "video", outcome: "failed", label: "Videos failed" },
  { format: "video", outcome: "unsupported", label: "Videos unsupported" },
] as const;

export function Analytics({ stats }: { stats: RecapStats }) {
  const season = stats.season.players + stats.season.organizers;
  const cached = stats.cached.players + stats.cached.organizers;
  const downloads = (["player", "organizer"] as const).map((kind) => ({
    kind,
    rows: DOWNLOAD_ROWS.map((row) => {
      const matches = stats.downloads.filter(
        (d) => d.kind === kind && d.format === row.format && d.outcome === row.outcome,
      );
      const value = matches.reduce((sum, d) => sum + d.count, 0);
      const games = matches
        .filter((d) => d.videogameId)
        .sort((a, b) => b.count - a.count)
        .map((d) => `${findGame(d.videogameId)?.short ?? `Game ${d.videogameId}`} ${number(d.count)}`);
      return {
        key: `${row.format}-${row.outcome}`,
        label: row.label,
        value,
        tip: games.length > 0 ? games.join(" · ") : `${row.label}: ${number(value)}`,
      };
    }),
  }));
  const downloadMax = Math.max(...downloads.flatMap((group) => group.rows.map((row) => row.value)), 1);

  return (
    <div className="stats">
      <header className="stats__bar">
        <Wordmark />
        <span className="stats__tag">Backstage</span>
      </header>

      <main className="stats__main">
        <div className="stats__intro">
          <h1 className="stats__title">Season analytics</h1>
          <p className="stats__lede">
            Recaps served this season, the ones cached in the last 24 hours, and their downloads.
          </p>
        </div>

        <dl className="stats-tiles">
          <div className="stats-tile">
            <dt>Recaps this season</dt>
            <dd className="stats-tile__value">{number(season)}</dd>
            <dd className="stats-tile__detail">
              {number(stats.season.players)} players · {number(stats.season.organizers)} organisers
            </dd>
          </div>
          <div className="stats-tile">
            <dt>Cached in the last 24 hours</dt>
            <dd className="stats-tile__value">{number(cached)}</dd>
            <dd className="stats-tile__detail">
              {number(stats.cached.players)} players · {number(stats.cached.organizers)} organisers
            </dd>
          </div>
        </dl>

        <Panel title="Player recaps by game" note="Served this season">
          {stats.playersByGame.length > 0 ? (
            <Bars
              rows={stats.playersByGame.map((g) => {
                const name = findGame(g.videogameId)?.short ?? `Game ${g.videogameId}`;
                return {
                  key: g.videogameId,
                  label: name,
                  value: g.season,
                  tip: `${name}: ${number(g.season)} this season, ${number(g.cached)} cached now`,
                };
              })}
            />
          ) : (
            <p className="stats-panel__note">No player recaps yet this season.</p>
          )}
        </Panel>

        <div className="stats-pair">
          {downloads.map((group) => (
            <Panel
              key={group.kind}
              title={group.kind === "player" ? "Player downloads" : "Organiser downloads"}
              note="Images and videos rendered this season"
            >
              <Bars rows={group.rows} max={downloadMax} />
            </Panel>
          ))}
        </div>
      </main>
    </div>
  );
}
