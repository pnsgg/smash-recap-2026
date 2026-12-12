import { useEffect, useState } from "react";
import { Img, useDelayRender } from "remotion";
import { CardImg, loadImage } from "./kit";
import { HERO } from "./vhs";

const MAX_SIDE = 1000;
const WHITE = 40;
const SHADOW = 80;
const WHITE_BORDER = 0.9;

type Picture =
  | { kind: "loading" }
  | { kind: "failed" }
  | { kind: "cutout"; url: string }
  | { kind: "photo"; url: string };

const borderIndexes = (w: number, h: number) => {
  const out: number[] = [];
  for (let x = 0; x < w; x++) out.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) out.push(y * w, y * w + w - 1);
  return out;
};

const whiteness = (px: Uint8ClampedArray, i: number) =>
  255 - Math.min(px[i * 4]!, px[i * 4 + 1]!, px[i * 4 + 2]!);

const keyOutWhite = (px: Uint8ClampedArray, w: number, h: number) => {
  const seen = new Uint8Array(w * h);
  const stack = borderIndexes(w, h).filter((i) => whiteness(px, i) <= WHITE);
  for (const i of stack) seen[i] = 1;
  while (stack.length > 0) {
    const i = stack.pop()!;
    const shade = whiteness(px, i);
    px[i * 4] = 0;
    px[i * 4 + 1] = 0;
    px[i * 4 + 2] = 0;
    px[i * 4 + 3] = shade;
    const x = i % w;
    const next = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w];
    for (const n of next) {
      if (n < 0 || n >= w * h || seen[n]) continue;
      seen[n] = 1;
      if (whiteness(px, n) <= SHADOW) stack.push(n);
    }
  }
};

const prepare = (img: HTMLImageElement): Picture => {
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { kind: "failed" };
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  const border = borderIndexes(w, h);
  const opaque = border.every((i) => px[i * 4 + 3]! > 250);
  if (opaque) {
    const white = border.filter((i) => whiteness(px, i) <= WHITE).length;
    if (white < border.length * WHITE_BORDER) {
      return { kind: "photo", url: img.src };
    }
    keyOutWhite(px, w, h);
  }
  ctx.putImageData(data, 0, 0);
  return { kind: "cutout", url: canvas.toDataURL("image/png") };
};

const usePicture = (src: string) => {
  const [picture, setPicture] = useState<Picture>({ kind: "loading" });
  const { delayRender, continueRender } = useDelayRender();
  const [handle] = useState(() => delayRender(`Preparing ${src}`));

  useEffect(() => {
    let live = true;
    const done = (next: Picture) => {
      if (!live) return;
      setPicture(next);
    };
    loadImage(src).then(
      (img) => {
        try {
          done(prepare(img));
        } catch {
          done({ kind: "photo", url: src });
        }
      },
      () => done({ kind: "failed" }),
    );
    return () => {
      live = false;
    };
  }, [src]);

  useEffect(() => {
    if (picture.kind !== "loading") continueRender(handle);
  }, [picture.kind, handle, continueRender]);

  return picture;
};

export const PHOTO = 440;

export const Photo: React.FC<{ src: string; tilt?: number }> = ({
  src,
  tilt = 0,
}) => (
  <div
    style={{
      position: "absolute",
      left: (HERO.size - PHOTO) / 2,
      bottom: 30,
      width: PHOTO,
      height: PHOTO,
      transform: `rotate(${tilt}deg)`,
      boxShadow: "0 18px 32px rgba(27, 0, 21, 0.28)",
    }}
  >
    <CardImg
      src={src}
      style={{ width: PHOTO, height: PHOTO, objectFit: "cover" }}
    />
  </div>
);

const Prepared: React.FC<{ src: string }> = ({ src }) => {
  const picture = usePicture(src);
  if (picture.kind === "photo") return <Photo src={picture.url} tilt={-3} />;
  if (picture.kind !== "cutout") return null;
  return (
    <Img
      src={picture.url}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "contain",
        objectPosition: "center bottom",
      }}
    />
  );
};

export const Character: React.FC<{ src: string; untouched?: boolean }> = ({
  src,
  untouched = false,
}) =>
  untouched ? (
    <CardImg
      src={src}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "contain",
        objectPosition: "center bottom",
      }}
    />
  ) : (
    <Prepared src={src} />
  );
