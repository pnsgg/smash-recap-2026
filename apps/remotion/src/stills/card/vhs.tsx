import { useEffect, useState } from "react";
import { AbsoluteFill, Img, staticFile, useDelayRender } from "remotion";
import { loadFonts } from "../../lib/fonts";
import { CardImg, shorten, wrapTwo } from "./kit";

loadFonts();

export const VHS = { width: 836, height: 1460, scale: 1.5 } as const;

export const SLEEVE = { width: 813, height: 1456 } as const;
const INK = "#1b0015";
const PAPER = "#e5e5e5";
const LINE = 0.75;
const DROP = 0.03;
const NAME = { left: -9, top: 113.91, angle: 12, size: 178, prefix: 56, width: 640 } as const;
const STATS = { left: 32, top: 906, width: 718, rows: [0, 177], totals: 354 } as const;
const NOTCH_GAP = 24;
const ROW = { height: 121, number: 80, gap: 21 } as const;

const FACES = {
  medium: { family: "Futura", weight: 500, style: "normal" },
  light: { family: "Futura Condensed", weight: 300, style: "normal" },
  bold: { family: "Futura Condensed", weight: 700, style: "normal" },
  name: { family: "Futura Condensed", weight: 500, style: "italic" },
  prefix: { family: "Futura Condensed", weight: 800, style: "italic" },
} as const;

type Face = keyof typeof FACES;

const font = (face: Face, size: number) => {
  const { family, weight, style } = FACES[face];
  return `${style} ${weight} ${size}px "${family}", Jost`;
};

let measurer: CanvasRenderingContext2D | null = null;

const measure = (text: string, face: Face, size: number) => {
  measurer ??= document.createElement("canvas").getContext("2d");
  if (!measurer) return text.length * size * 0.5;
  measurer.font = font(face, size);
  return measurer.measureText(text).width;
};

const useFutura = (texts: string[]) => {
  const [ready, setReady] = useState(false);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading Futura"));
  const sample = texts.join("");

  useEffect(() => {
    let live = true;
    loadFonts()
      .then(() =>
        Promise.all(
          (Object.keys(FACES) as Face[]).map((face) =>
            document.fonts.load(font(face, 16), sample),
          ),
        ),
      )
      .then(
        () => {
          if (!live) return;
          setReady(true);
          continueRender(handle);
        },
        (error: unknown) => cancelRender(error),
      );
    return () => {
      live = false;
    };
  }, [sample, handle, continueRender, cancelRender]);

  return ready;
};

const Text: React.FC<{
  text: string;
  face: Face;
  size: number;
  tone?: string;
  maxWidth?: number;
}> = ({
  text,
  face,
  size,
  tone = "#000000",
  maxWidth,
}) => {
  const natural = measure(text, face, size);
  const fit = maxWidth ? Math.min(1, maxWidth / natural) : 1;
  const px = size * fit;
  return (
    <div
      style={{
        position: "relative",
        flex: "none",
        width: natural * fit,
        height: px * LINE,
      }}
    >
      <span
        style={{
          position: "absolute",
          left: 0,
          top: px * DROP,
          font: font(face, px),
          lineHeight: `${px * LINE}px`,
          color: tone,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
    </div>
  );
};

export const ordinal = (n: number) => {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
};

const Name: React.FC<{ tag: string; prefix: string | null; ink: string }> = ({
  tag,
  prefix,
  ink,
}) => (
  <div
    style={{
      position: "absolute",
      left: NAME.left,
      top: NAME.top,
      transform: `rotate(-${NAME.angle}deg)`,
      transformOrigin: "0 0",
    }}
  >
    {prefix ? (
      <div style={{ position: "absolute", left: 28, top: 0 }}>
        <Text
          text={prefix}
          face="prefix"
          size={NAME.prefix}
          tone={ink}
          maxWidth={NAME.width - 28}
        />
      </div>
    ) : null}
    <div style={{ position: "absolute", left: 0, top: 60 }}>
      <Text
        text={tag}
        face="name"
        size={NAME.size}
        tone={ink}
        maxWidth={NAME.width}
      />
    </div>
  </div>
);

export type Highlight = {
  number: string | null;
  label: string;
  value: string;
  sub: string | null;
  image?: string | null;
};

const VALUE_GAP = 14;

const rowLayout = ({ number, value, sub, image }: Highlight, thumb: number) => {
  const lead = image ? thumb : number === null ? null : ROW.number;
  const column =
    (lead === null ? STATS.width : STATS.width - lead - ROW.gap) - NOTCH_GAP;
  const lines = wrapTwo(value, font("medium", 46), column);
  const content =
    35 * LINE +
    20 +
    lines.length * 46 * LINE +
    (lines.length - 1) * VALUE_GAP +
    (sub ? 20 + 26 * LINE : 0);
  return { column, lines, height: Math.max(ROW.height, content) };
};

const Row: React.FC<
  Highlight & { top: number; height: number; ink: string; thumb: number; column: number; lines: string[] }
> = ({ top, height, ink, thumb, column, lines, number, label, sub, image }) => {
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top,
        width: STATS.width,
        height,
        display: "flex",
        alignItems: "center",
        gap: ROW.gap,
      }}
    >
      {image ? (
        <div style={{ width: thumb, height: thumb, flex: "none" }}>
          <CardImg
            src={image}
            style={{ width: thumb, height: thumb, objectFit: "cover" }}
          />
        </div>
      ) : number === null ? null : (
        <div style={{ width: ROW.number, flex: "none" }}>
          <Text text={number} face="medium" size={52} maxWidth={ROW.number} tone={ink} />
        </div>
      )}
      <div
        style={{
          width: column,
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <Text
          text={label.toUpperCase()}
          face="light"
          size={35}
          tone={ink}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: VALUE_GAP }}>
          {lines.map((line) => (
            <Text key={line} text={line} face="medium" size={46} tone={ink} />
          ))}
        </div>
        {sub ? (
          <Text text={shorten(sub, font("medium", 26), column)} face="medium" size={26} tone={ink} />
        ) : null}
      </div>
    </div>
  );
};

const TotalsRow: React.FC<{ items: { value: string; label: string }[]; ink: string }> = ({
  items,
  ink,
}) => {
  const widths = items.map(
    (item) =>
      measure(item.value, "medium", 52) +
      11 +
      measure(item.label.toUpperCase(), "light", 35),
  );
  const total =
    widths.reduce((sum, w) => sum + w, 0) + 36 * (items.length - 1);
  const fit = Math.min(1, STATS.width / total);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: STATS.totals,
        display: "flex",
        alignItems: "flex-end",
        gap: 36 * fit,
      }}
    >
      {items.map((item) => (
        <div
          key={item.label}
          style={{ display: "flex", alignItems: "flex-end", gap: 11 * fit }}
        >
          <Text text={item.value} face="medium" size={52 * fit} tone={ink} />
          <Text
            text={item.label.toUpperCase()}
            face="light"
            size={35 * fit}
            tone={ink}
          />
        </div>
      ))}
    </div>
  );
};

const Footer: React.FC<{ dark?: boolean }> = ({ dark = false }) => (
  <div
    style={{
      position: "absolute",
      left: 29,
      top: 1376,
      width: 752,
      height: 48.25,
    }}
  >
    <Img
      src={staticFile(dark ? "media/vhs-logo-dark.png" : "media/vhs-logo.png")}
      style={{ position: "absolute", left: 0, top: 0, width: 264, height: 48.25 }}
    />
    <div style={{ position: "absolute", right: 0, top: 16 }}>
      <Text
        text="STARTRECAP.GG"
        face="bold"
        size={42}
        tone={dark ? PAPER : INK}
      />
    </div>
  </div>
);

const Stats: React.FC<{
  highlights: Highlight[];
  totals: { value: string; label: string }[];
  ink?: string;
}> = ({ highlights, totals, ink = "#000000" }) => {
  const thumb = highlights.some((r) => r.number !== null) ? ROW.number : ROW.height;
  const rows = highlights.map((h) => ({ h, ...rowLayout(h, thumb) }));
  const pitch = STATS.rows[1]! - ROW.height;
  const end = rows.reduce((sum, r, i) => sum + r.height + (i > 0 ? pitch : 0), 0);
  const limit = STATS.rows[1]! + ROW.height;
  let top = -Math.max(0, end - limit);
  return (
    <div
      style={{
        position: "absolute",
        left: STATS.left,
        top: STATS.top,
        width: STATS.width,
      }}
    >
      {rows.map(({ h, column, lines, height }) => {
        const at = top;
        top += height + pitch;
        return (
          <Row
            key={h.label}
            top={at}
            height={height}
            column={column}
            lines={lines}
            ink={ink}
            thumb={thumb}
            {...h}
          />
        );
      })}
      <TotalsRow items={totals} ink={ink} />
    </div>
  );
};

export const HERO = { left: 120, top: 252, size: 628 } as const;

export const VhsCard: React.FC<{
  tag: string;
  prefix: string | null;
  hero: React.ReactNode;
  highlights: Highlight[];
  totals: { value: string; label: string }[];
  dark?: boolean;
}> = ({ tag, prefix, hero, highlights, totals, dark = false }) => {
  const ready = useFutura([
    tag,
    prefix ?? "",
    ...highlights.flatMap((h) => [h.number ?? "", h.label.toUpperCase(), h.value, h.sub ?? ""]),
    ...totals.flatMap((t) => [t.value, t.label.toUpperCase()]),
    "STARTRECAP.GG",
  ]);

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: VHS.width,
          height: VHS.height,
          transform: `scale(${VHS.scale})`,
          transformOrigin: "0 0",
        }}
      >
        <Img
          src={staticFile(dark ? "media/vhs-sleeve-dark.png" : "media/vhs-sleeve.png")}
          style={{ position: "absolute", left: 0, top: 0, width: VHS.width, height: VHS.height }}
        />
        <div
          style={{
            position: "absolute",
            left: HERO.left,
            top: HERO.top,
            width: HERO.size,
            height: HERO.size,
          }}
        >
          {hero}
        </div>
        {ready ? (
          <>
            <Name tag={tag} prefix={prefix} ink={dark ? PAPER : INK} />
            <Stats highlights={highlights} totals={totals} ink={dark ? PAPER : "#000000"} />
            <Footer dark={dark} />
          </>
        ) : null}
        <Img
          src={staticFile("media/vhs-vignette.png")}
          style={{ position: "absolute", left: 0, top: 0, width: SLEEVE.width, height: SLEEVE.height }}
        />
        <Img
          src={staticFile("media/vhs-wear.png")}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: VHS.width,
            height: VHS.height,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
