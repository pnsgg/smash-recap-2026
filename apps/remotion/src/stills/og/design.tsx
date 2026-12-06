/* eslint-disable @remotion/warn-native-media-tag -- Satori only draws <img> */
import { GAMES } from "@shared";
import { PIXEL_ROWS, pixelPath } from "../../lib/pixelFont";

export const OG_SIZE = { width: 1200, height: 630 };

export const C = {
  ground: "#0b0f0d",
  raised: "#141a17",
  ink: "#e9f1ea",
  muted: "#a3b4a8",
  accent: "#ff4b33",
  accentEdge: "#9e2414",
  casing: "#cfcdc8",
  casingDeep: "#b8b5ad",
  gold: "#ffcf3a",
  osd: "#5dff8a",
};

export type Stat = { label: string; value: string; gold?: boolean };

export type CardContent =
  | {
      layout: "profile";
      kicker: string;
      prefix?: string | null;
      name: string;
      slot: string;
      caption?: string | null;
      avatarUrl?: string | null;
      renderUrl?: string | null;
      stats: Stat[];
    }
  | {
      layout: "poster";
      kicker: string;
      title: string;
      accent?: string;
      subtitle?: string;
      games?: string[];
    };

export const DISPLAY = "DOSIyagiBoldface, DotGothic16";
export const TEXT = "Libre Franklin, DotGothic16";
const DISPLAY_ADVANCE = 0.5;

const svgUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
const pixelDataUri = (text: string, color: string, px: number) => {
  const { d, width, height } = pixelPath(text);
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width * px}" height="${height * px}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges"><path d="${d}" fill="${color}"/></svg>`,
  );
};
export const W = OG_SIZE.width;
export const H = OG_SIZE.height;

const GROUND = svgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>` +
    `<pattern id="c" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${C.raised}"/><rect x="24" y="24" width="24" height="24" fill="${C.raised}"/></pattern>` +
    `<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.ground}" stop-opacity="0"/><stop offset=".6" stop-color="${C.ground}" stop-opacity=".55"/><stop offset="1" stop-color="${C.ground}" stop-opacity=".92"/></linearGradient>` +
    `</defs><rect width="${W}" height="${H}" fill="${C.ground}"/><rect width="${W}" height="${H}" fill="url(#c)" opacity=".7"/><rect width="${W}" height="${H}" fill="url(#f)"/></svg>`,
);
const SCANLINES = svgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><pattern id="l" width="3" height="3" patternUnits="userSpaceOnUse"><rect y="2" width="3" height="1" fill="#000" fill-opacity=".22"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#l)"/></svg>`,
);

export const upper = (text: string) => text.replace(/[‘’]/g, "'").toUpperCase();

const columns = (text: string) => [...text].reduce((sum, ch) => sum + (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 2 : 1), 0);

export const fit = (text: string, max: number, width: number) =>
  Math.floor(Math.min(max, width / (Math.max(columns(text), 1) * DISPLAY_ADVANCE)));

export const edge = (size: number) => {
  const o = size >= 80 ? 4 : 3;
  return [
    `${o}px 0 0 ${C.accentEdge}`,
    `-${o}px 0 0 ${C.accentEdge}`,
    `0 ${o}px 0 ${C.accentEdge}`,
    `0 -${o}px 0 ${C.accentEdge}`,
    `${o * 2}px ${o * 2}px 0 ${C.accent}`,
  ].join(", ");
};

export const Frame = ({ children }: { children: React.ReactNode }) => (
  <div style={{ width: W, height: H, display: "flex", position: "relative", backgroundColor: C.ground }}>
    <img src={GROUND} width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }} />
    {children}
    <img src={SCANLINES} width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }} />
  </div>
);

export const Kicker = ({ text }: { text: string }) => (
  <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 22, letterSpacing: 1.5, color: C.osd }}>{upper(text)}</div>
);

export const Signature = ({ logo }: { logo: string }) => (
  <div style={{ position: "absolute", left: 64, bottom: 44, display: "flex", alignItems: "center", gap: 14 }}>
    <img src={logo} width={40} height={40} />
    <div style={{ fontFamily: DISPLAY, fontSize: 30, color: C.ink }}>StartRecap</div>
    <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 22, color: C.muted, marginLeft: 8 }}>startrecap.gg</div>
  </div>
);

const StatBox = ({ label, value, gold }: Stat) => {
  const px = value.length > 5 ? 7 : 10;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 18, letterSpacing: 1.2, color: C.muted }}>
        {upper(label)}
      </div>
      <div
        style={{
          display: "flex",
          padding: "14px 18px 18px",
          backgroundColor: gold ? C.gold : C.casing,
          boxShadow: `inset 0 -6px 0 ${gold ? "#c99a12" : C.casingDeep}`,
        }}
      >
        <img src={pixelDataUri(value, C.ground, px)} width={pixelPath(value).width * px} height={PIXEL_ROWS * px} />
      </div>
    </div>
  );
};

const Portrait = ({ slot, caption, avatarUrl, renderUrl }: { slot: string; caption?: string | null; avatarUrl?: string | null; renderUrl?: string | null }) => (
  <div style={{ position: "absolute", right: 70, top: 58, width: 340, height: 420, display: "flex", transform: "rotate(3deg)" }}>
    <div
      style={{
        width: 340,
        height: 420,
        display: "flex",
        flexDirection: "column",
        padding: "14px 14px 0",
        backgroundColor: C.casing,
        boxShadow: `inset 0 -6px 0 ${C.casingDeep}, 12px 12px 0 ${C.accent}`,
      }}
    >
      <div style={{ width: 312, height: 340, display: "flex", backgroundColor: C.raised, overflow: "hidden" }}>
        {avatarUrl ? <img src={avatarUrl} width={312} height={340} style={{ objectFit: "cover" }} /> : null}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, height: 60 }}>
        <div style={{ fontFamily: DISPLAY, fontSize: 24, color: C.accent }}>{slot}</div>
        {caption ? (
          <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 22, color: C.ground, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis", maxWidth: 260 }}>
            {caption}
          </div>
        ) : null}
      </div>
    </div>
    {renderUrl ? (
      <img src={renderUrl} width={260} height={260} style={{ position: "absolute", left: -175, bottom: 96, objectFit: "contain" }} />
    ) : null}
  </div>
);

function Profile({ logo, ...card }: Extract<CardContent, { layout: "profile" }> & { logo: string }) {
  const name = upper(card.name);
  const size = fit(name, 150, card.renderUrl ? 530 : 620);
  return (
    <Frame>
      <div style={{ position: "absolute", left: 64, top: 56, width: 660, display: "flex", flexDirection: "column", gap: 26 }}>
        <Kicker text={card.kicker} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 14 }}>
          {card.prefix ? (
            <div style={{ display: "flex", padding: "6px 12px", backgroundColor: C.casing, fontFamily: DISPLAY, fontSize: 24, color: C.ground }}>
              {upper(card.prefix)}
            </div>
          ) : null}
          <div style={{ fontFamily: DISPLAY, fontSize: size, lineHeight: 1.05, color: C.ink, textShadow: edge(size), whiteSpace: "nowrap" }}>
            {name}
          </div>
        </div>
        <div style={{ display: "flex", gap: 28, marginTop: 10 }}>
          {card.stats.map((stat) => (
            <StatBox key={stat.label} {...stat} />
          ))}
        </div>
      </div>
      <Portrait slot={card.slot} caption={card.caption} avatarUrl={card.avatarUrl} renderUrl={card.renderUrl} />
      <Signature logo={logo} />
    </Frame>
  );
}

export const VideoFrame = ({ children, size, progress }: { children: React.ReactNode; size: number; progress: number }) => (
  <div style={{ width: size, height: size, display: "flex", position: "relative", overflow: "hidden" }}>
    {children}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 44,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "0 14px",
        backgroundColor: "rgba(11, 15, 13, 0.72)",
      }}
    >
      <img src={svgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="14" height="16"><path d="M0 0L14 8L0 16Z" fill="${C.ink}"/></svg>`)} width={14} height={16} />
      <div style={{ flex: 1, height: 5, display: "flex", backgroundColor: "rgba(233, 241, 234, 0.25)" }}>
        <div style={{ width: `${progress}%`, height: 5, backgroundColor: C.accent }} />
      </div>
    </div>
  </div>
);

export const SHADOW = `10px 10px 0 rgba(0, 0, 0, 0.5)`;

export const SCREEN = 236;
export const GAP = 22;
const COLUMNS = [
  { left: 30, top: 40, screens: [0, 1] },
  { left: 30 + SCREEN + GAP, top: -132, screens: [2, 3, 4] },
];

const Wall = ({ screens }: { screens: React.ReactNode[] }) => (
  <div style={{ position: "absolute", left: 660, top: 0, width: 540, height: H, display: "flex", overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 540, height: H, display: "flex", transform: "rotate(-8deg)" }}>
      {COLUMNS.map((column) =>
        column.screens.map((screen, i) => (
          <div
            key={screen}
            style={{ position: "absolute", left: column.left, top: column.top + i * (SCREEN + GAP), display: "flex", boxShadow: SHADOW }}
          >
            <VideoFrame size={SCREEN} progress={20 + ((i * 17 + column.left) % 50)}>
              {screens[screen]}
            </VideoFrame>
          </div>
        )),
      )}
    </div>
  </div>
);

function Poster({ logo, screens, ...card }: Extract<CardContent, { layout: "poster" }> & { logo: string; screens: React.ReactNode[] }) {
  const title = upper(card.title);
  const accent = card.accent ? upper(card.accent) : null;
  const longest = Math.max(...[...title.split("\n"), accent ?? ""].map((line) => line.length));
  const size = fit("x".repeat(longest), card.games ? 80 : 92, 600);
  return (
    <Frame>
      <div style={{ position: "absolute", left: 64, top: 56, width: 620, display: "flex", flexDirection: "column", gap: card.games ? 22 : 26 }}>
        <Kicker text={card.kicker} />
        <div style={{ display: "flex", flexDirection: "column", fontFamily: DISPLAY, fontSize: size, lineHeight: 1.08 }}>
          {title.split("\n").map((line) => (
            <div key={line} style={{ color: C.ink }}>
              {line}
            </div>
          ))}
          {accent ? <div style={{ color: C.ink, textShadow: edge(size) }}>{accent}</div> : null}
        </div>
        {card.subtitle ? (
          <div style={{ fontFamily: TEXT, fontWeight: 400, fontSize: card.games ? 26 : 28, lineHeight: 1.35, color: C.muted, maxWidth: 580 }}>
            {card.subtitle}
          </div>
        ) : null}
        {card.games ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, maxWidth: 600, marginTop: 4 }}>
            {card.games.map((game) => (
              <div
                key={game}
                style={{
                  display: "flex",
                  padding: "7px 12px 11px",
                  backgroundColor: C.casing,
                  boxShadow: `inset 0 -5px 0 ${C.casingDeep}`,
                  fontFamily: DISPLAY,
                  fontSize: 22,
                  color: C.ground,
                }}
              >
                {upper(game)}
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <Wall screens={screens} />
      <Signature logo={logo} />
    </Frame>
  );
}

export type OgCardProps = CardContent & {
  logo: string;
  screens: React.ReactNode[];
};

export const OgCard = ({ logo, screens, ...card }: OgCardProps) =>
  card.layout === "profile" ? <Profile {...card} logo={logo} /> : <Poster {...card} logo={logo} screens={screens} />;

const seriesLabels = () =>
  [...new Set(GAMES.map((game) => game.series))].map((series) => {
    const games = GAMES.filter((game) => game.series === series);
    return games.length === 1 ? games[0]!.name : series;
  });

export const siteCard = (year: number): CardContent => ({
  layout: "poster",
  kicker: "Players & TOs on start.gg",
  title: "Replay your",
  accent: `${year} season`,
  subtitle: "Every set you played or bracket you ran on start.gg, as a video and a card to post.",
  games: seriesLabels(),
});
