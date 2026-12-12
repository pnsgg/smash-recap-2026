import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

type Face = {
  family: string;
  weight: string;
  file: string;
  style?: "normal" | "italic";
  unicodeRange?: string;
};

const FACES: Face[] = [
  { family: "DOSIyagiBoldface", weight: "400", file: "dos-iyagi-boldface.woff2" },
  ...["500", "700", "800"].flatMap((weight) => [
    { family: "Libre Franklin", weight, file: `libre-franklin-latin-${weight}-normal.woff2` },
    {
      family: "Libre Franklin",
      weight,
      file: `libre-franklin-latin-ext-${weight}-normal.woff2`,
      unicodeRange: "U+0100-024F, U+1E00-1EFF, U+2020, U+20A0-20AB, U+20AD-20CF, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ]),
  ...["300", "400", "500", "700", "800"].flatMap((weight) => [
    { family: "Jost", weight, file: `jost-latin-${weight}-normal.woff2` },
    {
      family: "Jost",
      weight,
      file: `jost-latin-ext-${weight}-normal.woff2`,
      unicodeRange: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ]),
  { family: "Futura", weight: "500", file: "futura-medium.woff2" },
  { family: "Futura Condensed", weight: "300", file: "futura-condensed-light.woff2" },
  { family: "Futura Condensed", weight: "700", file: "futura-condensed-bold.woff2" },
  { family: "Futura Condensed", weight: "500", style: "italic", file: "futura-condensed-medium-oblique.woff2" },
  { family: "Futura Condensed", weight: "800", style: "italic", file: "futura-condensed-extrabold-oblique.woff2" },
];

const requested = new Map<string, Promise<void>>();

export const loadFonts = (): Promise<void> => {
  if (typeof document === "undefined") return Promise.resolve();
  return Promise.all(
    FACES.map(({ file, ...face }) => {
      const existing = requested.get(file);
      if (existing) return existing;
      const loading = loadFont({ ...face, url: staticFile(`fonts/${file}`) });
      requested.set(file, loading);
      return loading;
    }),
  ).then(() => undefined);
};
