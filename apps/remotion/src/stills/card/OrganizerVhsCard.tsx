import { useEffect, useState } from "react";
import { Img, Still, useDelayRender } from "remotion";
import { licaneTournamentOrganiserRecap } from "@shared/fixtures/tournament-organiser-recap";
import { CardImg, fullSize, thousands } from "./kit";
import type { OrganizerCardProps } from "./OrganizerStatsCard";
import { HERO, SLEEVE, VHS, VhsCard, type Highlight } from "./vhs";

const LABEL = { picture: 440, pad: 18, line: 42, lines: 2, center: 575, tilt: -4 } as const;
const CURL = { scale: 2, start: 0.8, bend: 1.25, flare: 0.0016, shade: 0.35, shadow: 0.55, blur: 22, margin: 40, radius: 6 } as const;
const PAPER_CREAM = "#f8ecdc";
const RULE = "rgba(27, 0, 21, 0.35)";
const WIDTH = LABEL.picture + LABEL.pad * 2;
const HEIGHT = WIDTH + LABEL.line * LABEL.lines;

const flatLabel = (img: HTMLImageElement) => {
  const k = CURL.scale;
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH * k;
  canvas.height = HEIGHT * k;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.scale(k, k);
  ctx.beginPath();
  ctx.roundRect(0, 0, WIDTH, HEIGHT, CURL.radius);
  ctx.fillStyle = PAPER_CREAM;
  ctx.fill();
  const crop = Math.min(img.naturalWidth, img.naturalHeight);
  ctx.drawImage(
    img,
    (img.naturalWidth - crop) / 2,
    (img.naturalHeight - crop) / 2,
    crop,
    crop,
    LABEL.pad,
    LABEL.pad,
    LABEL.picture,
    LABEL.picture,
  );
  ctx.fillStyle = RULE;
  for (let i = 1; i <= LABEL.lines; i++) {
    ctx.fillRect(LABEL.pad, LABEL.pad + LABEL.picture + LABEL.line * i - 2, LABEL.picture, 2);
  }
  return canvas;
};

const curledLabel = (img: HTMLImageElement) => {
  const flat = flatLabel(img);
  if (!flat) return null;
  const k = CURL.scale;
  const w = flat.width;
  const h = flat.height;
  const top = Math.round(h * CURL.start);
  const radius = (h - top) / CURL.bend;
  const margin = CURL.margin * k;
  const canvas = document.createElement("canvas");
  canvas.width = w + margin * 2;
  canvas.height = h + margin * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const rows: { from: number; to: number; size: number; scale: number; dark: number }[] = [];
  let bottom = top;
  for (let y = top; y < h; y++) {
    const angle = (y - top + 1) / radius;
    const to = top + radius * Math.sin(angle);
    const lift = radius * (1 - Math.cos(angle));
    rows.push({
      from: y,
      to: bottom,
      size: Math.max(1, to - bottom + 0.6),
      scale: 1 + lift * CURL.flare,
      dark: CURL.shade * (1 - Math.cos(angle)),
    });
    bottom = to;
  }
  ctx.save();
  ctx.shadowColor = `rgba(0, 0, 0, ${CURL.shadow})`;
  ctx.shadowBlur = CURL.blur * k;
  ctx.shadowOffsetY = (h - bottom) * 0.6;
  ctx.fillStyle = "#000000";
  ctx.fillRect(margin + w * 0.06, margin + top, w * 0.88, bottom - top);
  ctx.restore();
  ctx.clearRect(margin, margin, w, bottom);
  ctx.drawImage(flat, 0, 0, w, top, margin, margin, w, top);
  for (const row of rows) {
    const width = w * row.scale;
    const x = margin + (w - width) / 2;
    ctx.drawImage(flat, 0, row.from, w, 1, x, margin + row.to, width, row.size);
    ctx.fillStyle = `rgba(0, 0, 0, ${row.dark})`;
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillRect(x, margin + row.to, width, row.size);
    ctx.globalCompositeOperation = "source-over";
  }
  return canvas.toDataURL("image/png");
};

const Label: React.FC<{ src: string }> = ({ src }) => {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender(`Curling ${src}`));

  useEffect(() => {
    let live = true;
    const done = (next: string | null) => {
      if (!live) return;
      if (next) setUrl(next);
      else setFailed(true);
      continueRender(handle);
    };
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        done(curledLabel(img));
      } catch {
        done(null);
      }
    };
    img.onerror = () => done(null);
    img.src = src;
    return () => {
      live = false;
    };
  }, [src, handle, continueRender]);

  return (
    <div
      style={{
        position: "absolute",
        left: (SLEEVE.width - WIDTH) / 2 - HERO.left - CURL.margin,
        top: LABEL.center - HEIGHT / 2 - HERO.top - CURL.margin,
        width: WIDTH + CURL.margin * 2,
        height: HEIGHT + CURL.margin * 2,
        transform: `rotate(${LABEL.tilt}deg)`,
      }}
    >
      {url ? (
        <Img
          src={url}
          style={{ width: WIDTH + CURL.margin * 2, height: HEIGHT + CURL.margin * 2, display: "block" }}
        />
      ) : failed ? (
        <div
          style={{
            margin: CURL.margin,
            padding: LABEL.pad,
            background: PAPER_CREAM,
            borderRadius: CURL.radius,
          }}
        >
          <CardImg
            src={src}
            style={{ width: LABEL.picture, height: LABEL.picture, objectFit: "cover" }}
          />
          {Array.from({ length: LABEL.lines }, (_, i) => (
            <div key={i} style={{ height: LABEL.line, borderBottom: `2px solid ${RULE}`, boxSizing: "border-box" }} />
          ))}
        </div>
      ) : null}
    </div>
  );
};

export const OrganizerVhsCard: React.FC<OrganizerCardProps> = (recap) => {
  const biggest = recap.biggestTournaments.find((t) => t.attendees > 0) ?? null;
  const series =
    [...recap.seriesOrganized]
      .sort((a, b) => b.count - a.count)
      .find((s) => s.count > 1) ?? null;
  const game = recap.gamesOrganized[0] ?? null;
  const totalEvents = recap.gamesOrganized.reduce((sum, g) => sum + g.count, 0);
  const picture =
    fullSize(recap.avatarUrl) ?? fullSize(biggest?.tournamentImageUrl ?? null);

  const highlights: Highlight[] = [
    ...(biggest
      ? [
          {
            number: null,
            label: "Biggest tournament",
            value: biggest.tournamentName,
            sub: `${thousands(biggest.attendees)} attendees`,
            image: fullSize(biggest.tournamentImageUrl),
          },
        ]
      : []),
    ...(series
      ? [
          {
            number: null,
            label: "Top series",
            value: series.name,
            sub: `${thousands(series.count)} editions`,
            image: fullSize(series.imageUrl),
          },
        ]
      : game
        ? [
            {
              number: null,
              label: "Top game",
              value: game.videogameName,
              sub: `${thousands(game.count)} events`,
              image: fullSize(game.imageUrl),
            },
          ]
        : []),
  ];
  const totals = [
    { value: thousands(recap.totalTournaments), label: "Tournaments" },
    { value: thousands(totalEvents), label: "Events" },
    { value: String(recap.gamesOrganized.length), label: "Games run" },
  ];

  return (
    <VhsCard
      tag={recap.gamerTag}
      prefix="Organizer"
      highlights={highlights}
      totals={totals}
      dark
      hero={picture ? <Label src={picture} /> : null}
    />
  );
};

export const ORGANIZER_VHS_CARD_ID = "OrganizerVhsCard";

export const OrganizerVhsCardStill: React.FC = () => (
  <Still
    id={ORGANIZER_VHS_CARD_ID}
    component={OrganizerVhsCard}
    width={VHS.width * VHS.scale}
    height={VHS.height * VHS.scale}
    defaultProps={licaneTournamentOrganiserRecap}
  />
);
