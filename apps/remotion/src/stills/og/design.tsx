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


const columns = (text: string) => [...text].reduce((sum, ch) => sum + (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 2 : 1), 0);

export const fit = (text: string, max: number, width: number) =>
  Math.floor(Math.min(max, width / (Math.max(columns(text), 1) * DISPLAY_ADVANCE)));


const CARD_INK = "#121212";
const CARD_MUTED = "#45443f";
export const RAISED_2 = "#1f2823";
const TUBE = { left: 18, top: 18, width: W - 36, height: 520 } as const;
export const IN = 60;
export const PHOTO = { left: 800, top: 112, size: 340, height: 386 } as const;
const STRAP = 46;
const STAGE = 170;
export const SCREEN_TOP = 18 + (520 - 340) / 2;

const CABINET_SCANLINES = svgUri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><pattern id="l" width="3" height="3" patternUnits="userSpaceOnUse"><rect y="2" width="3" height="1" fill="#000" fill-opacity=".12"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#l)"/></svg>`,
);
const stripesUri = (w: number, h: number) =>
  svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><pattern id="s" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="16" fill="#fff" fill-opacity=".05"/></pattern></defs><rect width="${w}" height="${h}" fill="${RAISED_2}"/><rect width="${w}" height="${h}" fill="url(#s)"/></svg>`,
  );

const Jack = ({ tone, label }: { tone: string; label: string }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
    <div style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: C.casingDeep, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: tone, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: CARD_INK }} />
      </div>
    </div>
    <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 13, color: CARD_MUTED }}>{label}</div>
  </div>
);

export const Cabinet = ({ logo, children, led = true }: { logo: string; children: React.ReactNode; led?: boolean }) => (
  <div style={{ width: W, height: H, display: "flex", position: "relative", backgroundColor: C.casing }}>
    <div style={{ position: "absolute", ...TUBE, display: "flex", backgroundColor: C.ground, borderRadius: 36 }} />
    {children}
    <div style={{ position: "absolute", left: IN, right: IN, top: TUBE.top + TUBE.height, bottom: 0, display: "flex", alignItems: "center", gap: 22 }}>
      <img src={logo} width={34} height={34} />
      <div style={{ fontFamily: DISPLAY, fontSize: 30, color: CARD_INK }}>StartRecap</div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 16px", backgroundColor: C.casingDeep, marginLeft: 10 }}>
        <div style={{ width: 9, height: 9, backgroundColor: led ? C.accent : C.casing }} />
        <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 22, color: CARD_INK }}>startrecap.gg</div>
      </div>
      <div style={{ display: "flex", gap: 5, marginLeft: "auto" }}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} style={{ width: 26, height: 6, backgroundColor: C.casingDeep }} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 16, marginLeft: 10 }}>
        <Jack tone="#f2c318" label="Video" />
        <Jack tone="#f4f2ec" label="L" />
        <Jack tone="#d0321c" label="R" />
      </div>
    </div>
    <img src={CABINET_SCANLINES} width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }} />
  </div>
);

export const TopLine = ({ kicker }: { kicker: string }) => (
  <>
    <div style={{ position: "absolute", left: IN, top: 52, display: "flex", padding: "6px 14px", backgroundColor: C.accent }}>
      <div style={{ fontFamily: DISPLAY, fontSize: 26, color: C.ground }}>StartRecap</div>
    </div>
    <div style={{ position: "absolute", right: IN, top: 58, display: "flex", fontFamily: DISPLAY, fontSize: 26, color: C.ink }}>{kicker}</div>
  </>
);

export const Misconverged = ({ text, size, offset }: { text: string; size: number; offset?: number }) => {
  const layer = (color: string, dx: number, dy: number) => (
    <div style={{ position: "absolute", left: dx, top: dy, display: "flex", fontFamily: DISPLAY, fontSize: size, lineHeight: 1, color, whiteSpace: "nowrap" }}>{text}</div>
  );
  const o = offset ?? Math.max(3, Math.round(size / 26));
  return (
    <div style={{ position: "relative", display: "flex", height: size * 1.05 }}>
      {layer("#ff2a3c", -o, 0)}
      {layer("#22d3ff", o, 1)}
      {layer(C.ink, 0, 0)}
    </div>
  );
};

export const LowerThird = ({ tab, children, width }: { tab: string; children?: React.ReactNode; width: number }) => (
  <div style={{ display: "flex", width, height: STRAP }}>
    <div style={{ display: "flex", alignItems: "center", padding: "0 14px", backgroundColor: C.accent, fontFamily: DISPLAY, fontSize: 26, color: C.ground }}>{tab}</div>
    {children ? (
      <div style={{ flex: 1, display: "flex", alignItems: "center", padding: "0 14px", backgroundColor: C.ink, overflow: "hidden" }}>{children}</div>
    ) : null}
  </div>
);

export const bandText = (text: string, size = 22) => (
  <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: size, color: C.ground, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{text}</div>
);

const SiteStat = ({ label, value }: Stat) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 20, color: C.muted }}>{label}</div>
    <img src={pixelDataUri(value, C.accent, 7)} width={pixelPath(value).width * 7} height={PIXEL_ROWS * 7} />
  </div>
);

function Profile({ logo, ...card }: Extract<CardContent, { layout: "profile" }> & { logo: string }) {
  const size = fit(card.name, card.prefix ? 112 : 128, 690);
  const panelTop = 404;
  return (
    <Cabinet logo={logo}>
      <TopLine kicker={card.kicker} />
      <div style={{ position: "absolute", left: IN, top: 118, width: 700, display: "flex", flexDirection: "column", gap: 10 }}>
        {card.prefix ? <div style={{ fontFamily: DISPLAY, fontSize: 26, color: C.muted }}>{card.prefix}</div> : null}
        <Misconverged text={card.name} size={size} />
      </div>
      <div style={{ position: "absolute", left: IN, top: 290, display: "flex", gap: 48 }}>
        {card.stats.map((stat) => (
          <SiteStat key={stat.label} {...stat} />
        ))}
      </div>

      {card.renderUrl ? (
        <>
          <div style={{ position: "absolute", left: IN, top: panelTop, width: 690, height: 92, display: "flex", backgroundColor: C.raised }}>
            <div style={{ position: "absolute", left: 28, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 6 }}>
              <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 16, letterSpacing: 1, color: C.accent }}>MAIN</div>
              <div style={{ fontFamily: TEXT, fontWeight: 700, fontSize: 34, color: C.ink }}>{card.caption ?? ""}</div>
            </div>
            <img src={stripesUri(STAGE, 92)} width={STAGE} height={92} style={{ position: "absolute", right: 0, top: 0 }} />
          </div>
          <img src={card.renderUrl} width={170} height={170} style={{ position: "absolute", left: IN + 690 - STAGE / 2 - 85, top: panelTop + 92 - 170 - 12, objectFit: "contain" }} />
          <div
            style={{
              position: "absolute",
              left: IN + 690 - STAGE + 12,
              top: panelTop + 92 - 32,
              width: STAGE - 24,
              height: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: C.accent,
              transform: "skewX(-8deg)",
              fontFamily: TEXT,
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: 1,
              color: C.ground,
            }}
          >
            {card.slot}
          </div>
        </>
      ) : (
        <div style={{ position: "absolute", left: IN, top: panelTop + 46, display: "flex" }}>
          <LowerThird tab={card.slot} width={690}>
            {bandText(card.caption ?? "")}
          </LowerThird>
        </div>
      )}

      <div style={{ position: "absolute", left: PHOTO.left, top: PHOTO.top, width: PHOTO.size, height: PHOTO.height, display: "flex", backgroundColor: C.raised, overflow: "hidden" }}>
        {card.avatarUrl ? (
          <img src={card.avatarUrl} width={PHOTO.size} height={PHOTO.height} style={{ objectFit: "cover" }} />
        ) : (
          <div style={{ width: PHOTO.size, height: PHOTO.height, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: DISPLAY, fontSize: 200, color: C.ink }}>
            {[...card.name.trim()][0]?.toUpperCase() ?? "?"}
          </div>
        )}
      </div>
    </Cabinet>
  );
}

export const SCREEN = 236;
const WALL = { left: 742, pad: 20, tile: 196, gap: 14, columns: [[0, 3], [4, 1, 2]] } as const;
function Poster({ logo, screens, ...card }: Extract<CardContent, { layout: "poster" }> & { logo: string; screens: React.ReactNode[] }) {
  const lines = card.title.split("\n");
  const longest = Math.max(...[...lines, card.accent ?? ""].map((line) => line.length));
  const size = fit("x".repeat(longest), card.games ? 76 : 88, 640);
  const scale = WALL.tile / SCREEN;
  return (
    <Cabinet logo={logo}>
      <div style={{ position: "absolute", left: IN, top: 52, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ display: "flex", padding: "6px 14px", backgroundColor: C.accent }}>
          <div style={{ fontFamily: DISPLAY, fontSize: 26, color: C.ground }}>StartRecap</div>
        </div>
        <div style={{ display: "flex", fontFamily: DISPLAY, fontSize: 26, color: C.ink }}>{card.kicker}</div>
      </div>
      <div style={{ position: "absolute", left: IN, top: 122, width: 690, display: "flex", flexDirection: "column", gap: card.games ? 18 : 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {lines.map((line) => (
            <div key={line} style={{ display: "flex", fontFamily: DISPLAY, fontSize: size, lineHeight: 1.05, color: C.ink }}>
              {line}
            </div>
          ))}
          {card.accent ? <Misconverged text={card.accent} size={size} /> : null}
        </div>
        {card.subtitle ? (
          <div style={{ fontFamily: TEXT, fontWeight: 400, fontSize: card.games ? 24 : 27, lineHeight: 1.35, color: C.muted, maxWidth: 640 }}>{card.subtitle}</div>
        ) : null}
        {card.games ? (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, maxWidth: 680 }}>
            {card.games.map((game, i) => (
              <div
                key={game}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 14px",
                  backgroundColor: i === 0 ? C.ink : RAISED_2,
                  fontFamily: TEXT,
                  fontWeight: 700,
                  fontSize: 19,
                  color: i === 0 ? C.ground : C.muted,
                }}
              >
                <div style={{ width: 8, height: 8, backgroundColor: i === 0 ? C.accent : C.muted }} />
                {game}
              </div>
            ))}
          </div>
        ) : null}
      </div>
      <div
        style={{
          position: "absolute",
          left: WALL.left,
          top: TUBE.top,
          width: TUBE.left + TUBE.width - WALL.left,
          height: TUBE.height,
          display: "flex",
          overflow: "hidden",
          borderTopRightRadius: 36,
          borderBottomRightRadius: 36,
        }}
      >
        {WALL.columns.map((column, c) => (
          <div
            key={c}
            style={{
              position: "absolute",
              left: WALL.pad + c * (WALL.tile + WALL.gap),
              top: (TUBE.height - (column.length * WALL.tile + (column.length - 1) * WALL.gap)) / 2,
              display: "flex",
              flexDirection: "column",
              gap: WALL.gap,
            }}
          >
            {column.map((i) => (
              <div key={i} style={{ width: WALL.tile, height: WALL.tile, display: "flex", overflow: "hidden", backgroundColor: C.raised }}>
                <div style={{ display: "flex", width: SCREEN, height: SCREEN, transform: `scale(${scale})`, transformOrigin: "0 0" }}>{screens[i]}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Cabinet>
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
