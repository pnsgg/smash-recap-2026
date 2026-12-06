import { Composition, staticFile, useCurrentFrame } from "remotion";
import {
  C,
  DISPLAY,
  edge,
  fit,
  Frame,
  GAP,
  H,
  Kicker,
  OG_SIZE,
  SCREEN,
  SHADOW,
  Signature,
  siteCard,
  TEXT,
  upper,
  VideoFrame,
} from "./design";
import { SCREENS, ScaledVideo, type Screen } from "./screens";

const YEAR = 2026;
const FPS = 30;
const DURATION = 10 * FPS;
const SPEED = 0.8;
const STEP = SCREEN + GAP;

const COLUMNS = [
  { left: 30, top: 40, direction: -1, screens: [0, 1, 3] },
  { left: 30 + STEP, top: -132, direction: 1, screens: [2, 4] },
];

const typed = (text: string, frame: number, start: number, perChar: number) =>
  text.slice(0, Math.max(0, Math.floor((frame - start) / perChar)));

const PlayingVideo: React.FC<{ screen: Screen; size: number }> = ({
  screen,
  size,
}) => <ScaledVideo screen={screen} size={size} />;

const Column: React.FC<{ column: (typeof COLUMNS)[number]; frame: number }> = ({
  column,
  frame,
}) => {
  const length = column.screens.length * STEP;
  const shift =
    (((column.direction * SPEED * frame) % length) + length) % length;
  const items = [];
  for (let k = -column.screens.length; k < column.screens.length * 3; k++) {
    const y = column.top + k * STEP + shift - length;
    if (y < -STEP * 2 || y > H + STEP) continue;
    const screen =
      SCREENS[
        column.screens[
          ((k % column.screens.length) + column.screens.length) %
            column.screens.length
        ]!
      ]!;
    items.push(
      <div
        key={k}
        style={{
          position: "absolute",
          left: column.left,
          top: y,
          display: "flex",
          boxShadow: SHADOW,
        }}
      >
        <VideoFrame
          size={SCREEN}
          progress={Math.min(
            100,
            20 + ((k * 17 + column.left) % 50) + frame / 6,
          )}
        >
          <PlayingVideo screen={screen} size={SCREEN} />
        </VideoFrame>
      </div>,
    );
  }
  return <>{items}</>;
};

const Wall: React.FC<{ frame: number }> = ({ frame }) => (
  <div
    style={{
      position: "absolute",
      left: 660,
      top: 0,
      width: 540,
      height: H,
      display: "flex",
      overflow: "hidden",
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 540,
        height: H,
        transform: "rotate(-8deg)",
      }}
    >
      {COLUMNS.map((column) => (
        <Column key={column.left} column={column} frame={frame} />
      ))}
    </div>
  </div>
);

const OgSiteVideoComponent: React.FC = () => {
  const frame = useCurrentFrame();
  const card = siteCard(YEAR);
  if (card.layout !== "poster") return null;
  const title = upper(card.title);
  const accent = upper(card.accent ?? "");
  const size = fit("x".repeat(Math.max(title.length, accent.length)), 80, 600);
  const wipe = Math.min(1, Math.max(0, Math.floor((frame - 38) / 2) / 6));
  const subtitle = frame < 54 ? 0 : frame < 57 ? 0.4 : frame < 60 ? 0.7 : 1;
  const signatureOn = frame >= 96 && !(frame >= 99 && frame < 101);

  return (
    <Frame>
      <div
        style={{
          position: "absolute",
          left: 64,
          top: 56,
          width: 620,
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        <div style={{ height: 27, display: "flex" }}>
          <Kicker text={typed(card.kicker, frame, 4, 0.8)} />
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: DISPLAY,
            fontSize: size,
            lineHeight: 1.08,
          }}
        >
          <div style={{ color: C.ink, minHeight: size * 1.08 }}>
            {typed(title, frame, 16, 2)}
          </div>
          <div
            style={{
              color: C.ink,
              textShadow: edge(size),
              clipPath: `inset(-20px ${(1 - wipe) * 100}% -20px -20px)`,
            }}
          >
            {accent}
          </div>
        </div>
        <div
          style={{
            fontFamily: TEXT,
            fontWeight: 400,
            fontSize: 26,
            lineHeight: 1.35,
            color: C.muted,
            maxWidth: 580,
            opacity: subtitle,
          }}
        >
          {card.subtitle}
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
            maxWidth: 600,
            marginTop: 4,
          }}
        >
          {(card.games ?? []).map((game, i) => {
            const at = 68 + i * 6;
            const lit = frame >= at;
            const flash = frame >= at && frame < at + 2;
            return (
              <div
                key={game}
                style={{
                  display: "flex",
                  padding: "7px 12px 11px",
                  backgroundColor: flash ? C.ink : C.casing,
                  boxShadow: `inset 0 -5px 0 ${C.casingDeep}`,
                  fontFamily: DISPLAY,
                  fontSize: 22,
                  color: C.ground,
                  opacity: lit ? 1 : 0,
                }}
              >
                {upper(game)}
              </div>
            );
          })}
        </div>
      </div>
      <Wall frame={frame} />
      <div style={{ opacity: signatureOn ? 1 : 0 }}>
        <Signature logo={staticFile("favicon.svg")} />
      </div>
    </Frame>
  );
};

export const OgSiteVideo: React.FC = () => (
  <Composition
    id="OgSiteVideo"
    component={OgSiteVideoComponent}
    width={OG_SIZE.width}
    height={OG_SIZE.height}
    fps={FPS}
    durationInFrames={DURATION}
  />
);
