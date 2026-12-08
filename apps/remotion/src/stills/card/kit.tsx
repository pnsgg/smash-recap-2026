import { useEffect, useRef, useState } from "react";
import { AbsoluteFill, staticFile, useDelayRender } from "remotion";
import {
  PixelText,
  pixelWidth,
} from "../../compositions/PlayerRecapArcade/components/Pixel";
import { PixelImage } from "../../compositions/PlayerRecapArcade/components/PixelImage";
import { SITE } from "../../compositions/PlayerRecapArcade/acts/Continue";
import {
  color,
  display,
  fitDisplay,
  font,
  uncapped,
} from "../../compositions/PlayerRecapArcade/theme";
import { pixelPath } from "../../lib/pixelFont";
import { rings } from "../../lib/pixelRings";


export const CARD = { width: 810, height: 574, scale: 2 } as const;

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

/**
 * A picture from start.gg, drawn as is. Holds the render until it has loaded or failed, and draws
 * nothing (or `fallback`) when it fails, so one missing logo never breaks the whole card.
 */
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

  useEffect(() => {
    if (!src || handle === null) return;
    const release = () => {
      if (pending.current) {
        pending.current = false;
        continueRender(handle);
      }
    };
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setState("ok");
      release();
    };
    img.onerror = () => {
      setState("failed");
      release();
    };
    img.src = src;
    return release;
  }, [src, handle, continueRender]);

  if (state === "failed") return <>{fallback}</>;
  if (state === "loading" || !src) return null;
  return (
    // eslint-disable-next-line @remotion/warn-native-media-tag
    <img
      src={src}
      crossOrigin="anonymous"
      alt=""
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

export const TUBE = { left: 14, top: 14, right: 796, bottom: 526 } as const;
export const IN = 34;
export const INFO_RIGHT = 480;
export const PHOTO = { left: 500, right: 776, top: 58, bottom: 482 } as const;
export const STRAP = 28;
export const ROW = { height: 40, gap: 6 } as const;
export const PANEL = { top: 426, height: 84 } as const;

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
    <div style={{ marginLeft: "auto", display: "flex", gap: 3 }}>
      {Array.from({ length: 7 }, (_, i) => (
        <div
          key={i}
          style={{ width: 14, height: 3, backgroundColor: color.casingDeep }}
        />
      ))}
    </div>
    <div style={{ display: "flex", gap: 10, marginLeft: 8 }}>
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
      right: CARD.width - PHOTO.right,
      top: 28,
      height: 22,
      display: "flex",
      alignItems: "center",
    }}
  >
    <div style={display(16, color.ink)}>{text}</div>
  </div>
);

export const Name: React.FC<{ text: string; prefix?: string | null }> = ({
  text,
  prefix = null,
}) => {
  const width = INFO_RIGHT - IN;
  const size = fitDisplay(text, prefix ? 64 : 80, width);
  const layer = (
    fill: string,
    dx: number,
    dy: number,
  ): React.CSSProperties => ({
    ...display(size, fill),
    position: "absolute",
    left: dx,
    top: dy,
  });
  return (
    <div
      style={{
        position: "absolute",
        left: IN,
        top: 56,
        width,
        height: 82,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 6,
      }}
    >
      {prefix ? <div style={display(16, color.muted)}>{prefix}</div> : null}
      <div style={{ position: "relative", height: size }}>
        <div style={{ ...layer(SITE_COLOR.red, -3, 0), opacity: 0.9 }}>
          {text}
        </div>
        <div style={{ ...layer(SITE_COLOR.blue, 3, 1), opacity: 0.9 }}>
          {text}
        </div>
        <div style={layer(color.ink, 0, 0)}>{text}</div>
      </div>
    </div>
  );
};

export const Stats: React.FC<{
  items: ReadonlyArray<{ label: string; value: string; note?: string }>;
}> = ({ items }) => (
  <div
    style={{
      position: "absolute",
      left: IN,
      top: 146,
      display: "flex",
      gap: 26,
    }}
  >
    {items.map((item) => (
      <div
        key={item.label}
        style={{ display: "flex", flexDirection: "column", gap: 6 }}
      >
        <div style={{ fontWeight: 700, fontSize: 9, color: color.muted }}>
          {item.label}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6 }}>
          <PixelText text={item.value} px={2} fill={color.accent} />
          {item.note ? (
            <OneLine
              text={item.note}
              width={110}
              size={10}
              weight={700}
              tone={color.ink}
              style={{ lineHeight: 1 }}
            />
          ) : null}
        </div>
      </div>
    ))}
  </div>
);

export const LowerThird: React.FC<{
  tab: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ tab, children, style }) => (
  <div
    style={{
      position: "absolute",
      left: IN,
      width: INFO_RIGHT - IN,
      height: 28,
      display: "flex",
      ...style,
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        padding: "0 10px",
        backgroundColor: color.accent,
      }}
    >
      <div style={display(16, SITE_COLOR.accentInk)}>{tab}</div>
    </div>
    {children ? (
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "0 10px",
          backgroundColor: color.ink,
        }}
      >
        {children}
      </div>
    ) : null}
  </div>
);

const LOUD_TIERS = new Set(["SP", "P+", "P", "S+", "S"]);

export const Row: React.FC<{
  best: boolean;
  tier?: string | null;
  figure: React.ReactNode;
  figureWidth?: number;
  name: string;
  nameWidth: number;
  right?: React.ReactNode;
}> = ({
  best,
  tier = null,
  figure,
  figureWidth = 64,
  name,
  nameWidth,
  right,
}) => (
  <div style={{ height: ROW.height, display: "flex" }}>
    <div
      style={{
        width: figureWidth,
        flex: "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: best ? color.accent : color.raised2,
      }}
    >
      {figure}
    </div>
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "0 4px 0 10px",
        backgroundColor: color.ink,
      }}
    >
      {tier ? (
        <div
          style={{
            flex: "none",
            padding: "3px 5px",
            backgroundColor: LOUD_TIERS.has(tier) ? color.accent : color.casing,
            fontWeight: 800,
            fontSize: 8,
            lineHeight: 1,
            color: SITE_COLOR.cardInk,
          }}
        >
          {tier}
        </div>
      ) : null}
      <div
        style={{
          width: nameWidth - (tier ? 30 : 0),
          flex: "none",
          fontFamily: font.display,
          fontSize: 16,
          lineHeight: "17px",
          maxHeight: 34,
          overflow: "hidden",
          color: color.ground,
          wordBreak: "break-word",
        }}
      >
        {name}
      </div>
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          justifyContent: "flex-end",
          gap: 4,
        }}
      >
        {right}
      </div>
    </div>
  </div>
);

export const Placement: React.FC<{ place: number; tone: string }> = ({
  place,
  tone,
}) => {
  const suffix =
    place % 100 >= 11 && place % 100 <= 13
      ? "th"
      : (["th", "st", "nd", "rd"][place % 10] ?? "th");
  const digits = String(place);
  const px = pixelWidth(digits, 4) <= 40 ? 4 : 3;
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 3 }}>
      <PixelText text={digits} px={px} fill={tone} />
      <div
        style={{ fontWeight: 800, fontSize: 10, lineHeight: 1, color: tone }}
      >
        {suffix}
      </div>
    </div>
  );
};

export const WinTile: React.FC<{
  renderUrl: string | null;
  stockIconUrl: string | null;
  tag: string;
}> = ({ renderUrl, stockIconUrl, tag }) => (
  <div
    style={{
      position: "relative",
      width: 42,
      height: 34,
      flex: "none",
      overflow: "hidden",
      backgroundColor: color.raised,
    }}
  >
    {renderUrl ? (
      <CardImg
        src={renderUrl}
        style={{
          position: "absolute",
          left: -14,
          top: -2,
          width: 70,
          height: 92,
          objectFit: "cover",
          objectPosition: "50% 0%",
        }}
      />
    ) : (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 5,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <CardImg
          src={stockIconUrl}
          style={{ width: 20, height: 20, objectFit: "contain" }}
        />
      </div>
    )}
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 2px",
        backgroundColor: color.raised2,
      }}
    >
      <OneLine
        text={tag}
        width={38}
        size={7.5}
        weight={800}
        style={{ lineHeight: 1 }}
      />
    </div>
  </div>
);

export const Panel: React.FC<{
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ style, children }) => (
  <div
    style={{
      position: "absolute",
      left: IN,
      top: PANEL.top,
      width: INFO_RIGHT - IN,
      height: PANEL.height,
      backgroundColor: color.raised,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Stripes: React.FC<{ width: number; height: number }> = ({
  width,
  height,
}) => (
  <svg
    width={width}
    height={height}
    style={{ position: "absolute", left: 0, top: 0, ...uncapped }}
  >
    <defs>
      <pattern
        id="site-stripes"
        width={10}
        height={10}
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width={4} height={10} fill="#ffffff" opacity={0.05} />
      </pattern>
    </defs>
    <rect width={width} height={height} fill={color.raised2} />
    <rect width={width} height={height} fill="url(#site-stripes)" />
  </svg>
);

export const Monitor: React.FC<{
  avatarUrl: string | null;
  fallback: React.ReactNode;
  tag: string;
  strap: React.ReactNode;
}> = ({ avatarUrl, fallback, tag, strap }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: PHOTO.left,
        top: PHOTO.top,
        width: PHOTO.right - PHOTO.left,
        height: PHOTO.bottom - PHOTO.top,
        overflow: "hidden",
        backgroundColor: color.raised,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {avatarUrl ? (
        <CardImg
          src={fullSize(avatarUrl)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          fallback={fallback}
        />
      ) : (
        fallback
      )}
    </div>
    <div
      style={{
        position: "absolute",
        left: PHOTO.left,
        top: PHOTO.bottom,
        width: PHOTO.right - PHOTO.left,
        height: STRAP,
        display: "flex",
      }}
    >
      <div
        style={{
          flex: "none",
          display: "flex",
          alignItems: "center",
          padding: "0 9px",
          backgroundColor: color.accent,
        }}
      >
        <div style={display(16, SITE_COLOR.accentInk)}>{tag}</div>
      </div>
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "0 9px",
          backgroundColor: color.ink,
        }}
      >
        {strap}
      </div>
    </div>
  </>
);

export const BigNumber: React.FC<{ value: string }> = ({ value }) => {
  const px =
    [16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6].find(
      (p) => pixelWidth(value, p) <= 190,
    ) ?? 6;
  const K = 3;
  const { paths, holes, w, h, pad } = rings(value, K, [3.6, 1.8]);
  const [dark, red] = paths as [string, string];
  const unit = px / K;
  return (
    <div
      style={{
        position: "absolute",
        right: CARD.width - PHOTO.right + 4,
        bottom: CARD.height - PHOTO.bottom + 2,
      }}
    >
      <svg
        width={w * unit}
        height={h * unit}
        viewBox={`0 0 ${w} ${h}`}
        shapeRendering="crispEdges"
        style={{ display: "block", ...uncapped }}
      >
        <path d={dark} fill={color.ground} />
        <path d={red} fill={color.accent} />
        <path d={holes} fill={color.ground} />
        <path
          d={pixelPath(value).d}
          fill={color.ink}
          transform={`translate(${pad} ${pad}) scale(${K})`}
        />
      </svg>
    </div>
  );
};

export const StrapText: React.FC<{ text: string; width: number }> = ({
  text,
  width,
}) => (
  <OneLine
    text={text}
    width={width}
    size={11}
    weight={800}
    tone={color.ground}
  />
);

export const fullSize = (url: string | null) =>
  url ? url.replace(/-optimized(\.\w+)(\?|$)/, "$1$2") : null;

export { PixelImage };
