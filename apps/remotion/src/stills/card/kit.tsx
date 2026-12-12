import { useCallback, useEffect, useRef, useState } from "react";
import { AbsoluteFill, Img, staticFile, useDelayRender } from "remotion";
import {
  PixelText,
  pixelWidth,
} from "../../compositions/PlayerRecapArcade/components/Pixel";
import { PixelImage } from "../../compositions/PlayerRecapArcade/components/PixelImage";
import { SITE } from "../../compositions/PlayerRecapArcade/acts/Continue";
import {
  color,
  display,
  font,
  uncapped,
} from "../../compositions/PlayerRecapArcade/theme";

export const CARD = { width: 540, height: 675, scale: 2 } as const;

export const SITE_COLOR = {
  cardInk: "#121212",
  cardMuted: "#45443f",
  accentInk: color.ground,
  red: "#ff2a3c",
  blue: "#22d3ff",
} as const;

/**
 * "ARK | TZ | Raven" → "Raven", "SSL | | Fybusss" → "Fybusss": start.gg writes an entrant's sponsor
 * prefixes before the tag, split by "|", sometimes with an empty one.
 */
export const tagOnly = (name: string) =>
  name
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean)
    .pop() ?? name;

export const thousands = (n: number) => n.toLocaleString("en-US");

export const counted = (n: number, one: string, many: string) =>
  `${thousands(n)} ${n === 1 ? one : many}`;

/**
 * A picture from start.gg, drawn as is. Holds the render until it has loaded or failed, and draws
 * nothing (or `fallback`) when it fails, so one missing logo never breaks the whole card.
 */
const ATTEMPTS = 3;
const RETRY_MS = 400;

export const loadImage = (src: string, attempt = 1): Promise<HTMLImageElement> =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  }).catch((error: unknown) =>
    attempt < ATTEMPTS
      ? new Promise<HTMLImageElement>((resolve) => setTimeout(resolve, RETRY_MS * attempt)).then(() =>
          loadImage(src, attempt + 1),
        )
      : Promise.reject(error),
  );

export const CardImg: React.FC<{
  src: string | null;
  style?: React.CSSProperties;
  fallback?: React.ReactNode;
}> = ({ src, style, fallback = null }) => {
  const [state, setState] = useState<"loading" | "ok" | "failed">(
    src ? "loading" : "failed",
  );
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => (src ? delayRender(`Loading ${src}`) : null));
  const pending = useRef(handle !== null);

  const release = useCallback(() => {
    if (pending.current && handle !== null) {
      pending.current = false;
      continueRender(handle);
    }
  }, [handle, continueRender]);

  useEffect(() => {
    if (!src || handle === null) return;
    let live = true;
    loadImage(src).then(
      () => live && setState("ok"),
      () => live && setState("failed"),
    );
    return () => {
      live = false;
      release();
    };
  }, [src, handle, release]);

  useEffect(() => {
    if (state === "failed") release();
  }, [state, release]);

  if (state === "failed") return <>{fallback}</>;
  if (state === "loading" || !src) return null;
  return (
    <Img
      src={src}
      crossOrigin="anonymous"
      alt=""
      onLoad={release}
      onError={release}
      style={{ display: "block", ...uncapped, ...style }}
    />
  );
};

let measurer: CanvasRenderingContext2D | null = null;

/**
 * `text`, cut and ended with "…" when it is wider than `width` in `cssFont`. Measured on a canvas: the
 * in-browser image renderer clips overflowing text without drawing CSS's text-overflow ellipsis.
 */
export const shorten = (text: string, cssFont: string, width: number) => {
  if (typeof document === "undefined") return text;
  measurer ??= document.createElement("canvas").getContext("2d");
  if (!measurer) return text;
  measurer.font = cssFont;
  if (measurer.measureText(text).width <= width) return text;
  const chars = [...text];
  let lo = 0;
  let hi = chars.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (
      measurer.measureText(`${chars.slice(0, mid).join("").trimEnd()}…`)
        .width <= width
    )
      lo = mid;
    else hi = mid - 1;
  }
  return `${chars.slice(0, lo).join("").trimEnd()}…`;
};

export const wrapTwo = (text: string, cssFont: string, width: number) => {
  if (typeof document === "undefined") return [text];
  measurer ??= document.createElement("canvas").getContext("2d");
  if (!measurer) return [text];
  measurer.font = cssFont;
  if (measurer.measureText(text).width <= width) return [text];
  const words = text.split(/\s+/);
  let count = 0;
  while (
    count < words.length &&
    measurer.measureText(words.slice(0, count + 1).join(" ")).width <= width
  )
    count++;
  if (count === 0) return [shorten(text, cssFont, width)];
  return [
    words.slice(0, count).join(" "),
    shorten(words.slice(count).join(" "), cssFont, width),
  ];
};

/**
 * One line of text, shortened with "…" to fit `width` design units. Waits for its face to load before
 * measuring, so the cut is made with the real letter widths, and holds the render until then.
 */
export const OneLine: React.FC<{
  text: string;
  width: number;
  size: number;
  weight?: number;
  tone?: string;
  style?: React.CSSProperties;
}> = ({ text, width, size, weight = 800, tone = color.ink, style }) => {
  const cssFont = `${weight} ${size}px "Libre Franklin"`;
  const loaded = () =>
    typeof document === "undefined" || document.fonts.check(cssFont, text);
  const [ready, setReady] = useState(loaded);
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() =>
    ready ? null : delayRender(`Loading the face for "${text}"`),
  );

  useEffect(() => {
    if (ready) return;
    let live = true;
    document.fonts
      .load(cssFont, text)
      .catch(() => null)
      .then(() => live && setReady(true));
    return () => {
      live = false;
    };
  }, [ready, cssFont, text]);

  // Released once the shortened text has been committed with the real face, not before.
  useEffect(() => {
    if (ready && handle !== null) continueRender(handle);
  }, [ready, handle, continueRender]);

  return (
    <div
      style={{
        fontFamily: font.text,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.15,
        color: tone,
        whiteSpace: "nowrap",
        overflow: "hidden",
        ...style,
      }}
    >
      {ready ? shorten(text, cssFont, width) : text}
    </div>
  );
};

export const TUBE = { left: 12, top: 12, right: 528, bottom: 624 } as const;
export const IN = 36;
export const WIDTH = CARD.width - IN * 2;
const COLUMNS = { gap: 20 } as const;

const Scanlines: React.FC = () => (
  <svg
    width={CARD.width}
    height={CARD.height}
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      pointerEvents: "none",
      ...uncapped,
    }}
  >
    <defs>
      <pattern
        id="site-scanlines"
        width={3}
        height={3}
        patternUnits="userSpaceOnUse"
      >
        <rect y={2} width={3} height={1} fill="#000000" opacity={0.12} />
      </pattern>
    </defs>
    <rect width={CARD.width} height={CARD.height} fill="url(#site-scanlines)" />
  </svg>
);

const Jack: React.FC<{ tone: string; label: string }> = ({ tone, label }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 3,
    }}
  >
    <div
      style={{
        position: "relative",
        width: 20,
        height: 20,
        borderRadius: "50%",
        backgroundColor: color.casingDeep,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 2.5,
          borderRadius: "50%",
          backgroundColor: tone,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 7,
          borderRadius: "50%",
          backgroundColor: SITE_COLOR.cardInk,
        }}
      />
    </div>
    <div
      style={{
        fontWeight: 700,
        fontSize: 7,
        lineHeight: 1,
        color: SITE_COLOR.cardMuted,
      }}
    >
      {label}
    </div>
  </div>
);

const FrontPanel: React.FC<{ year: number }> = ({ year }) => (
  <div
    style={{
      position: "absolute",
      left: IN,
      right: IN,
      top: TUBE.bottom,
      bottom: 0,
      display: "flex",
      alignItems: "center",
      gap: 14,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <CardImg
        src={staticFile("favicon-32.png")}
        style={{ width: 16, height: 16, imageRendering: "pixelated" }}
      />
      <div style={display(16, SITE_COLOR.cardInk)}>StartRecap</div>
    </div>
    <div
      style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: 10 }}
    >
      <div
        style={{ fontWeight: 700, fontSize: 9, color: SITE_COLOR.cardMuted }}
      >
        Get your {year} recap
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "5px 9px",
          backgroundColor: color.casingDeep,
        }}
      >
        <div style={{ width: 5, height: 5, backgroundColor: color.accent }} />
        <div
          style={{
            fontWeight: 800,
            fontSize: 10,
            lineHeight: 1,
            color: SITE_COLOR.cardInk,
          }}
        >
          {SITE}
        </div>
      </div>
    </div>
    <div style={{ display: "flex", gap: 10, marginLeft: "auto" }}>
      <Jack tone="#f2c318" label="Video" />
      <Jack tone="#f4f2ec" label="L" />
      <Jack tone="#d0321c" label="R" />
    </div>
  </div>
);

export const SitePage: React.FC<{
  year: number;
  children: React.ReactNode;
}> = ({ year, children }) => (
  <AbsoluteFill style={{ backgroundColor: color.casing }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: CARD.width,
        height: CARD.height,
        transform: `scale(${CARD.scale})`,
        transformOrigin: "0 0",
        overflow: "hidden",
        fontFamily: font.text,
        color: color.ink,
        backgroundColor: color.casing,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: TUBE.left,
          top: TUBE.top,
          width: TUBE.right - TUBE.left,
          height: TUBE.bottom - TUBE.top,
          backgroundColor: color.ground,
          borderRadius: "24px / 20px",
        }}
      />
      {children}
      <FrontPanel year={year} />
      <Scanlines />
    </div>
  </AbsoluteFill>
);
export const Bug: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      left: IN,
      top: 28,
      padding: "3px 8px",
      backgroundColor: color.accent,
    }}
  >
    <div style={display(16, SITE_COLOR.accentInk)}>{text}</div>
  </div>
);

export const Corner: React.FC<{ text: string }> = ({ text }) => (
  <div
    style={{
      position: "absolute",
      right: IN,
      top: 28,
      height: 22,
      display: "flex",
      alignItems: "center",
    }}
  >
    <div style={display(16, color.muted)}>{text}</div>
  </div>
);

export const COLUMN_WIDTH = (WIDTH - COLUMNS.gap) / 2;

const ICON = 24;

const Thumb: React.FC<{ src: string | null; size: number }> = ({
  src,
  size,
}) => (
  <div
    style={{
      width: size,
      height: size,
      flex: "none",
      overflow: "hidden",
      backgroundColor: color.raised2,
    }}
  >
    <CardImg
      src={src}
      style={{ width: size, height: size, objectFit: "cover" }}
    />
  </div>
);

export const Index: React.FC<{ n: number }> = ({ n }) => (
  <PixelText text={String(n)} px={2} fill={color.accent} />
);

export const Ordinal: React.FC<{ place: number }> = ({ place }) => {
  const suffix =
    place % 100 >= 11 && place % 100 <= 13
      ? "th"
      : (["th", "st", "nd", "rd"][place % 10] ?? "th");
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
      <PixelText text={String(place)} px={2} fill={color.accent} />
      <div
        style={{
          fontWeight: 800,
          fontSize: 8,
          lineHeight: 1,
          color: color.accent,
        }}
      >
        {suffix}
      </div>
    </div>
  );
};

export const Series: React.FC<{
  name: string;
  count: number;
  imageUrl: string | null;
  width: number;
}> = ({ name, count, imageUrl, width }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
    <Thumb src={imageUrl} size={ICON} />
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      <OneLine text={name} width={width - ICON - 8} size={13} />
      <div style={{ fontWeight: 700, fontSize: 10, color: color.muted }}>
        {thousands(count)} editions
      </div>
    </div>
  </div>
);

export const Highlight: React.FC<{
  side: "left" | "right";
  top: number;
  label: string;
  children: React.ReactNode;
}> = ({ side, top, label, children }) => (
  <div
    style={{
      position: "absolute",
      left: side === "left" ? IN : IN + COLUMN_WIDTH + COLUMNS.gap,
      top,
      width: COLUMN_WIDTH,
      display: "flex",
      flexDirection: "column",
      gap: 8,
    }}
  >
    <div style={display(16, color.muted)}>{label}</div>
    {children}
  </div>
);

export const Upset: React.FC<{
  factor: number;
  opponent: string | null;
  tournament: string;
}> = ({ factor, opponent, tournament }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    <PixelText text={`+${factor}`} px={3} fill={color.accent} />
    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {opponent ? (
        <OneLine text={`vs ${opponent}`} width={COLUMN_WIDTH - 60} size={13} />
      ) : null}
      <OneLine
        text={tournament}
        width={COLUMN_WIDTH - 60}
        size={10}
        weight={700}
        tone={color.muted}
      />
    </div>
  </div>
);

const LABEL_EM = 5.6;

export const Totals: React.FC<{
  top: number;
  items: ReadonlyArray<{ label: string; value: string }>;
}> = ({ top, items }) => {
  const span = (p: number) =>
    items.reduce(
      (sum, item) =>
        sum + Math.max(item.label.length * LABEL_EM, pixelWidth(item.value, p)),
      0,
    ) +
    COLUMNS.gap * (items.length - 1);
  const px = [4, 3].find((p) => span(p) <= WIDTH) ?? 2;
  return (
    <div
      style={{
        position: "absolute",
        left: IN,
        top,
        width: WIDTH,
        display: "flex",
        justifyContent: "space-between",
        gap: COLUMNS.gap,
        paddingTop: 10,
        borderTop: `1px solid ${color.raised2}`,
      }}
    >
      {items.map((item) => (
        <div
          key={item.label}
          style={{
            flex: "none",
            display: "flex",
            flexDirection: "column",
            gap: 8,
          }}
        >
          <div
            style={{
              fontWeight: 700,
              fontSize: 10,
              lineHeight: 1.15,
              whiteSpace: "nowrap",
              color: color.muted,
            }}
          >
            {item.label}
          </div>
          <PixelText text={item.value} px={px} fill={color.ink} />
        </div>
      ))}
    </div>
  );
};

export const fullSize = (url: string | null) =>
  url ? url.replace(/-optimized(\.\w+)(\?|$)/, "$1$2") : null;

export { PixelImage };
