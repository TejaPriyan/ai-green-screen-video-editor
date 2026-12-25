export interface DetectResult {
  type: "green" | "blue" | "none";
  color: [number, number, number];
  coverage: number; // 0..1 share of the frame that looks like a screen
  similarity: number;
  smoothness: number;
}

const luma = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;
const cbcr = (r: number, g: number, b: number): [number, number] => [
  -0.168736 * r - 0.331264 * g + 0.5 * b,
  0.5 * r - 0.418688 * g - 0.081312 * b,
];

function hueOf(r: number, g: number, b: number) {
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const d = mx - mn;
  if (d === 0) return 0;
  let h: number;
  if (mx === r) h = ((g - b) / d) % 6;
  else if (mx === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h *= 60;
  return h < 0 ? h + 360 : h;
}

/** Looks at a frame and finds the dominant green / blue backdrop, weighting the edges
 *  of the frame (where the screen almost always is) more than the middle (the subject). */
export function detectKey(source: CanvasImageSource, srcW: number, srcH: number): DetectResult {
  const W = 128;
  const H = Math.max(16, Math.round((W * srcH) / srcW));
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(source, 0, 0, W, H);
  const data = ctx.getImageData(0, 0, W, H).data;

  type Px = { r: number; g: number; b: number; w: number };
  const greens: Px[] = [];
  const blues: Px[] = [];
  let total = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const r = data[i] / 255;
      const g = data[i + 1] / 255;
      const b = data[i + 2] / 255;
      const edge = x < W * 0.14 || x > W * 0.86 || y < H * 0.1 || y > H * 0.9;
      const w = edge ? 2.5 : 1;
      total += w;
      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      const s = mx === 0 ? 0 : (mx - mn) / mx;
      if (s < 0.28 || mx < 0.15) continue;
      const h = hueOf(r, g, b);
      if (h >= 75 && h <= 170 && g > r * 1.1 && g > b * 1.1) greens.push({ r, g, b, w });
      else if (h >= 180 && h <= 265 && b > r * 1.1 && b > g * 1.05) blues.push({ r, g, b, w });
    }
  }
  const wsum = (a: Px[]) => a.reduce((s, p) => s + p.w, 0);
  const gw = wsum(greens);
  const bw = wsum(blues);
  const cand = gw >= bw ? greens : blues;
  const cw = Math.max(gw, bw);
  const coverage = total ? cw / total : 0;
  if (coverage < 0.04 || cand.length < 12) {
    return { type: "none", color: [0, 177, 64], coverage, similarity: 0.18, smoothness: 0.12 };
  }
  const mean = (a: Px[]) => {
    let r = 0, g = 0, b = 0, w = 0;
    a.forEach((p) => { r += p.r * p.w; g += p.g * p.w; b += p.b * p.w; w += p.w; });
    return [r / w, g / w, b / w];
  };
  let m = mean(cand);
  // second pass: only pixels close to the mean (rejects clothing, props etc.)
  const close = cand.filter((p) => Math.hypot(p.r - m[0], p.g - m[1], p.b - m[2]) < 0.28);
  if (close.length > 8) m = mean(close);

  // Auto-tune similarity from the spread of the backdrop colour.
  const kc = cbcr(m[0], m[1], m[2]);
  const lk = Math.max(luma(m[0], m[1], m[2]), 0.04);
  const ds = (close.length > 8 ? close : cand)
    .map((p) => {
      const lc = Math.max(luma(p.r, p.g, p.b), 0.04);
      const sc = Math.min(3, Math.max(0.6, Math.pow(lk / lc, 0.6)));
      const c = cbcr(Math.min(1, p.r * sc), Math.min(1, p.g * sc), Math.min(1, p.b * sc));
      return Math.hypot(c[0] - kc[0], c[1] - kc[1]);
    })
    .sort((a, b) => a - b);
  const p90 = ds[Math.floor(ds.length * 0.92)] ?? 0.1;
  const similarity = Math.min(0.38, Math.max(0.09, p90 * 1.2 + 0.03));
  return {
    type: gw >= bw ? "green" : "blue",
    color: [Math.round(m[0] * 255), Math.round(m[1] * 255), Math.round(m[2] * 255)],
    coverage,
    similarity: Math.round(similarity * 100) / 100,
    smoothness: 0.12,
  };
}
