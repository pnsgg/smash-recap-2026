import { pixelGrid } from "./pixelFont";

export const rings = (text: string, k: number, radii: readonly number[]) => {
  const glyphs = pixelGrid(text);
  const pad = Math.ceil(Math.max(...radii)) + 1;
  const h = glyphs.length * k + pad * 2;
  const w = (glyphs[0]?.length ?? 1) * k + pad * 2;
  const lit = (x: number, y: number) => {
    const gx = Math.floor((x - pad) / k);
    const gy = Math.floor((y - pad) / k);
    return gy >= 0 && gy < glyphs.length && gx >= 0 && gx < (glyphs[0]?.length ?? 0) && glyphs[gy]![gx]!;
  };
  const outside = Array.from({ length: h }, () => Array.from({ length: w }, () => false));
  const queue: Array<[number, number]> = [];
  for (let x = 0; x < w; x++) queue.push([x, 0], [x, h - 1]);
  for (let y = 0; y < h; y++) queue.push([0, y], [w - 1, y]);
  while (queue.length > 0) {
    const [x, y] = queue.pop()!;
    if (x < 0 || y < 0 || x >= w || y >= h || outside[y]![x] || lit(x, y)) continue;
    outside[y]![x] = true;
    queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && !outside[y]![x];
  let holes = "";
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y) && !lit(x, y)) holes += `M${x} ${y}h1v1h-1z`;
  const paths = radii.map((radius) => {
    const r = Math.ceil(radius);
    let d = "";
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (inside(x, y)) continue;
        let near = false;
        for (let dy = -r; dy <= r && !near; dy++) {
          for (let dx = -r; dx <= r && !near; dx++) {
            if (dx * dx + dy * dy <= radius * radius && inside(x + dx, y + dy)) near = true;
          }
        }
        if (near) d += `M${x} ${y}h1v1h-1z`;
      }
    }
    return d;
  });
  return { paths, holes, w, h, pad };
};
