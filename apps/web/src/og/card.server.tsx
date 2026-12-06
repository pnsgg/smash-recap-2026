import franklin400 from "@fontsource/libre-franklin/files/libre-franklin-latin-400-normal.woff?base64";
import franklin700 from "@fontsource/libre-franklin/files/libre-franklin-latin-700-normal.woff?base64";
import { initWasm, Resvg } from "@resvg/resvg-wasm";
import resvgWasm from "@resvg/resvg-wasm/index_bg.wasm?base64";
import satori from "satori";
import logo from "../../public/favicon.svg?base64";
import dosIyagi from "./fonts/DOSIyagiBoldface-latin.ttf?base64";
// Japanese tags (あcola, ドラ右…): a pixel face with kana and kanji, SIL Open Font License (fonts/DotGothic16-OFL.txt).
import dotGothic from "./fonts/DotGothic16-Regular.ttf?base64";
import organizerCrowdVideo from "./images/organizer-crowd-video.jpg?base64";
import organizerGamesVideo from "./images/organizer-games-video.jpg?base64";
import sf6SweepsVideo from "./images/sf6-sweeps-video.jpg?base64";
import sf6Video from "./images/sf6-video.jpg?base64";
import tekken8Video from "./images/tekken8-video.jpg?base64";
import { OG_SIZE, OgCard, SCREEN, type CardContent } from "@video/stills/og/design";

const fromBase64 = (base64: string) => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
};

let wasmReady: Promise<void> | null = null;
let fonts: { name: string; data: ArrayBuffer; weight: 400 | 700; style: "normal" }[] | null = null;

function setup() {
  wasmReady ??= initWasm(fromBase64(resvgWasm)).catch((error: Error) => {
    if (!error.message.includes("Already initialized")) throw error;
  });
  fonts ??= [
    { name: "DOSIyagiBoldface", data: fromBase64(dosIyagi).buffer as ArrayBuffer, weight: 400, style: "normal" },
    { name: "Libre Franklin", data: fromBase64(franklin400).buffer as ArrayBuffer, weight: 400, style: "normal" },
    { name: "Libre Franklin", data: fromBase64(franklin700).buffer as ArrayBuffer, weight: 700, style: "normal" },
    { name: "DotGothic16", data: fromBase64(dotGothic).buffer as ArrayBuffer, weight: 400, style: "normal" },
  ];
  return wasmReady;
}

const SCREENS = [tekken8Video, sf6SweepsVideo, sf6Video, organizerCrowdVideo, organizerGamesVideo].map((frame) => (
  <img key={frame.slice(0, 32)} src={`data:image/jpeg;base64,${frame}`} width={SCREEN} height={SCREEN} />
));

const IMAGE_TIMEOUT_MS = 2500;

export async function inlineImage(url: string | null | undefined): Promise<string | null> {
  if (!url) return null;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(IMAGE_TIMEOUT_MS) });
    const type = response.headers.get("content-type")?.split(";")[0] ?? "";
    if (!response.ok || !["image/png", "image/jpeg"].includes(type)) return null;
    const bytes = new Uint8Array(await response.arrayBuffer());
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return `data:${type};base64,${btoa(binary)}`;
  } catch {
    return null;
  }
}

export async function renderCard(content: CardContent): Promise<Uint8Array> {
  await setup();
  const svg = await satori(<OgCard {...content} logo={`data:image/svg+xml;base64,${logo}`} screens={SCREENS} />, {
    ...OG_SIZE,
    fonts: fonts!,
  });
  return new Resvg(svg, { fitTo: { mode: "width", value: OG_SIZE.width } }).render().asPng();
}

/**
 * How a card is served. `final`: real data, cached by previews and CDNs for a week (the recap itself
 * is kept a day; numbers on a shared card may lag behind by up to a week). `pending`: the recap is
 * still being computed, so the fallback card is only cached for a minute. `not-found`: unknown account.
 */
export type CardKind = "final" | "pending" | "not-found";

const CACHE_CONTROL: Record<CardKind, string> = {
  final: `public, max-age=${7 * 24 * 60 * 60}`,
  pending: "public, max-age=60",
  "not-found": "public, max-age=3600",
};

export async function cardResponse(content: CardContent, kind: CardKind) {
  const png = await renderCard(content);
  return new Response(new Uint8Array(png), {
    status: kind === "not-found" ? 404 : 200,
    headers: { "Content-Type": "image/png", "Cache-Control": CACHE_CONTROL[kind] },
  });
}
