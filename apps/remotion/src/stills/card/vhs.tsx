import { useEffect, useState } from "react";
import { AbsoluteFill, Img, staticFile, useDelayRender } from "remotion";
import { loadFonts } from "../../lib/fonts";
import { CardImg, shorten } from "./kit";

loadFonts();

export const VHS = { width: 836, height: 1460, scale: 1.5 } as const;

export const SLEEVE = { width: 813, height: 1456 } as const;
const INK = "#1b0015";
const PAPER = "#e5e5e5";
const LINE = 0.75;
const DROP = 0.03;
const BASELINE = 0.72;
const SQUEEZE = { name: 0.69, prefix: 0.81, label: 0.65, link: 0.72 } as const;
const NAME = { left: -9, top: 113.91, angle: 12, size: 178, prefix: 56, width: 640 } as const;
const STATS = { left: 32, top: 906, width: 718, rows: [0, 177], totals: 354 } as const;
const ROW = { height: 121, number: 80, gap: 21 } as const;

const jost = (weight: number, size: number) => `${weight} ${size}px Jost`;

let measurer: CanvasRenderingContext2D | null = null;

const measure = (text: string, weight: number, size: number) => {
  measurer ??= document.createElement("canvas").getContext("2d");
  if (!measurer) return text.length * size * 0.5;
  measurer.font = jost(weight, size);
  return measurer.measureText(text).width;
};

const useJost = (texts: string[]) => {
  const [ready, setReady] = useState(false);
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Loading Jost"));
  const sample = texts.join("");

  useEffect(() => {
    Promise.all(
      [300, 400, 500, 700, 800].map((weight) =>
        document.fonts.load(jost(weight, 16), sample),
      ),
    ).finally(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [sample, handle, continueRender]);

  return ready;
};

const Text: React.FC<{
  text: string;
  weight: number;
  size: number;
  squeeze?: number;
  slant?: number;
  tone?: string;
  maxWidth?: number;
}> = ({
  text,
  weight,
  size,
  squeeze = 1,
  slant = 0,
  tone = "#000000",
  maxWidth,
}) => {
  const natural = measure(text, weight, size) * squeeze;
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
          fontFamily: "Jost",
          fontWeight: weight,
          fontSize: px,
          lineHeight: `${px * LINE}px`,
          color: tone,
          whiteSpace: "nowrap",
          transform: `skewX(-${slant}deg) scaleX(${squeeze})`,
          transformOrigin: `0 ${px * BASELINE}px`,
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
          weight={800}
          size={NAME.prefix}
          squeeze={SQUEEZE.prefix}
          slant={NAME.angle}
          tone={ink}
          maxWidth={NAME.width - 28}
        />
      </div>
    ) : null}
    <div style={{ position: "absolute", left: 0, top: 60 }}>
      <Text
        text={tag}
        weight={500}
        size={NAME.size}
        squeeze={SQUEEZE.name}
        slant={NAME.angle}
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

const Row: React.FC<Highlight & { top: number; ink: string }> = ({
  top,
  ink,
  number,
  label,
  value,
  sub,
  image,
}) => {
  const lead = image ? ROW.height : number === null ? null : ROW.number;
  const column = lead === null ? STATS.width : STATS.width - lead - ROW.gap;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top,
        width: STATS.width,
        height: ROW.height,
        display: "flex",
        alignItems: "center",
        gap: ROW.gap,
      }}
    >
      {image ? (
        <div style={{ width: ROW.height, height: ROW.height, flex: "none" }}>
          <CardImg
            src={image}
            style={{ width: ROW.height, height: ROW.height, objectFit: "cover" }}
          />
        </div>
      ) : number === null ? null : (
        <div style={{ width: ROW.number, flex: "none" }}>
          <Text text={number} weight={400} size={52} maxWidth={ROW.number} tone={ink} />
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
          weight={300}
          size={35}
          squeeze={SQUEEZE.label}
          tone={ink}
        />
        <Text
          text={shorten(value, jost(400, 46), column)}
          weight={400}
          size={46}
          tone={ink}
        />
        {sub ? (
          <Text text={shorten(sub, jost(400, 26), column)} weight={400} size={26} tone={ink} />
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
      measure(item.value, 400, 52) +
      11 +
      measure(item.label.toUpperCase(), 300, 35) * SQUEEZE.label,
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
          <Text text={item.value} weight={400} size={52 * fit} tone={ink} />
          <Text
            text={item.label.toUpperCase()}
            weight={300}
            size={35 * fit}
            squeeze={SQUEEZE.label}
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
        weight={700}
        size={42}
        squeeze={SQUEEZE.link}
        tone={dark ? PAPER : INK}
      />
    </div>
  </div>
);

const Stats: React.FC<{
  highlights: Highlight[];
  totals: { value: string; label: string }[];
  ink?: string;
}> = ({ highlights, totals, ink = "#000000" }) => (
  <div
    style={{
      position: "absolute",
      left: STATS.left,
      top: STATS.top,
      width: STATS.width,
    }}
  >
    {highlights.map((h, i) => (
      <Row key={h.label} top={STATS.rows[i]!} ink={ink} {...h} />
    ))}
    <TotalsRow items={totals} ink={ink} />
  </div>
);

export const HERO = { left: 120, top: 252, size: 628 } as const;

export const VhsCard: React.FC<{
  tag: string;
  prefix: string | null;
  hero: React.ReactNode;
  highlights: Highlight[];
  totals: { value: string; label: string }[];
  dark?: boolean;
}> = ({ tag, prefix, hero, highlights, totals, dark = false }) => {
  const ready = useJost([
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
