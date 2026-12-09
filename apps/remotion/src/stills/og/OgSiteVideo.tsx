import { Composition, staticFile, useCurrentFrame } from "remotion";
import { Cabinet, C, DISPLAY, fit, H, IN, Misconverged, OG_SIZE, PHOTO, RAISED_2, SCREEN, SCREEN_TOP, siteCard, TEXT, TopLine, W } from "./design";
import { SCREENS, ScaledVideo } from "./screens";


const YEAR = 2026;
const FPS = 30;
const DURATION = 10 * FPS;

const POWER_ON = 8;
const POWER_OFF = 8;

const CHANNELS = [{ screen: 0 }, { screen: 1 }, { screen: 3 }, { screen: 2 }, { screen: 4 }] as const;
const CHANNEL_FRAMES = DURATION / CHANNELS.length;
const ZAP = 4;

const typed = (text: string, frame: number, start: number, perChar: number) => text.slice(0, Math.max(0, Math.floor((frame - start) / perChar)));

const Snow: React.FC<{ frame: number; size: number }> = ({ frame, size }) => (
  <svg width={size} height={size} style={{ position: "absolute", left: 0, top: 0 }}>
    <filter id={`snow-${frame}`}>
      <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="1" seed={frame} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width={size} height={size} filter={`url(#snow-${frame})`} />
  </svg>
);

const Power: React.FC<{ frame: number }> = ({ frame }) => {
  const tube = { left: 18, top: 18, width: W - 36, height: 520 };
  const on = Math.min(1, frame / POWER_ON);
  const off = Math.min(1, (DURATION - frame) / POWER_OFF);
  const open = Math.min(on, off);
  if (open >= 1) return null;
  const steps = [0.004, 0.02, 0.08, 0.2, 0.4, 0.65, 0.85, 1];
  const slot = steps[Math.min(steps.length - 1, Math.floor(open * (steps.length - 1)))]!;
  const gap = (tube.height * slot) / 2;
  const mid = tube.top + tube.height / 2;
  return (
    <>
      <div style={{ position: "absolute", left: tube.left, top: tube.top, width: tube.width, height: mid - gap - tube.top, backgroundColor: C.ground, borderRadius: "36px 36px 0 0" }} />
      <div style={{ position: "absolute", left: tube.left, top: mid + gap, width: tube.width, height: tube.top + tube.height - mid - gap, backgroundColor: C.ground, borderRadius: "0 0 36px 36px" }} />
      {slot < 0.1 ? <div style={{ position: "absolute", left: tube.left + 40, width: tube.width - 80, top: mid - 2, height: 4, backgroundColor: C.ink }} /> : null}
    </>
  );
};

const OgSiteVideoComponent: React.FC = () => {
  const frame = useCurrentFrame();
  const card = siteCard(YEAR);
  if (card.layout !== "poster") return null;
  const lines = card.title.split("\n");
  const accent = card.accent ?? "";
  const size = fit("x".repeat(Math.max(...lines.map((l) => l.length), accent.length)), 76, 640);

  const accentOn = frame >= 40;
  const converge = [26, 18, 12, 8, 5, 3];
  const offset = converge[Math.min(converge.length - 1, Math.floor(Math.max(0, frame - 40) / 2))]!;
  const drift = frame >= 190 && frame < 196 ? [8, -6, 4][Math.floor((frame - 190) / 2)]! : offset;

  const raster = Math.min(1, Math.max(0, Math.floor((frame - 58) / 2) / 5));

  const channel = Math.min(CHANNELS.length - 1, Math.floor(frame / CHANNEL_FRAMES));
  const inChannel = frame - channel * CHANNEL_FRAMES;
  const zapping = channel > 0 && inChannel < ZAP;
  const live = CHANNELS[channel]!;
  const scale = PHOTO.size / SCREEN;

  const led = frame < 96 || Math.floor((frame - 96) / 15) % 2 === 0;

  return (
    <Cabinet logo={staticFile("favicon.svg")} led={led}>
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, display: "flex", opacity: frame >= 4 ? 1 : 0 }}>
        <TopLine kicker={typed(card.kicker, frame, 6, 0.8)} />
      </div>
      <div style={{ position: "absolute", left: IN, top: 122, width: 690, display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {lines.map((line, i) => (
            <div key={line} style={{ display: "flex", fontFamily: DISPLAY, fontSize: size, lineHeight: 1.05, color: C.ink, minHeight: size * 1.05 }}>
              {typed(line, frame, 16 + i * 20, 2)}
            </div>
          ))}
          <div style={{ display: "flex", minHeight: size * 1.05, opacity: accentOn ? 1 : 0 }}>
            <Misconverged text={accent} size={size} offset={drift} />
          </div>
        </div>
        {card.subtitle ? (
          <div
            style={{
              fontFamily: TEXT,
              fontWeight: 400,
              fontSize: 24,
              lineHeight: 1.35,
              color: C.muted,
              maxWidth: 640,
              clipPath: `inset(0 0 ${(1 - raster) * 100}% 0)`,
            }}
          >
            {card.subtitle}
          </div>
        ) : null}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, maxWidth: 680 }}>
          {(card.games ?? []).map((game, i) => {
            const at = 72 + i * 6;
            const active = frame < 110 ? i === 0 : Math.floor((frame - 110) / 30) % (card.games ?? []).length === i;
            return (
              <div
                key={game}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 14px",
                  backgroundColor: active ? C.ink : RAISED_2,
                  fontFamily: TEXT,
                  fontWeight: 700,
                  fontSize: 19,
                  color: active ? C.ground : C.muted,
                  opacity: frame >= at ? 1 : 0,
                }}
              >
                <div style={{ width: 8, height: 8, backgroundColor: active ? C.accent : C.muted }} />
                {game}
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ position: "absolute", left: PHOTO.left, top: SCREEN_TOP, width: PHOTO.size, height: PHOTO.size, overflow: "hidden", backgroundColor: C.raised }}>
        {zapping ? (
          <Snow frame={frame} size={PHOTO.size} />
        ) : (
          <div style={{ position: "absolute", left: 0, top: 0, width: SCREEN, height: SCREEN, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
            <ScaledVideo screen={SCREENS[live.screen]!} size={SCREEN} />
          </div>
        )}
      </div>

      <Power frame={frame} />
    </Cabinet>
  );
};

export const OgSiteVideo: React.FC = () => (
  <Composition id="OgSiteVideo" component={OgSiteVideoComponent} width={OG_SIZE.width} height={OG_SIZE.height} fps={FPS} durationInFrames={DURATION} />
);
