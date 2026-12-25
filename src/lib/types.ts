export type AspectId = "9:16" | "4:5" | "1:1" | "16:9";

export const ASPECTS: { id: AspectId; label: string; w: number; h: number }[] = [
  { id: "9:16", label: "Reel / Story", w: 720, h: 1280 },
  { id: "4:5", label: "Feed Portrait", w: 720, h: 900 },
  { id: "1:1", label: "Square", w: 720, h: 720 },
  { id: "16:9", label: "YouTube", w: 1280, h: 720 },
];

export type TextAnim = "none" | "pop" | "pulse" | "slide" | "type" | "glow" | "shake" | "bounce";
export type StickerAnim = "none" | "float" | "bounce" | "spin" | "pulse";
export type ParticleId =
  | "none"
  | "confetti"
  | "sparkles"
  | "hearts"
  | "snow"
  | "money"
  | "embers"
  | "stars"
  | "rain"
  | "bubbles"
  | "petals";

export interface TextLayer {
  id: string;
  text: string;
  font: string;
  size: number; // % of canvas height
  color: string;
  stroke: string;
  strokeWidth: number; // % of font size
  x: number; // 0..1
  y: number; // 0..1
  rotation: number;
  anim: TextAnim;
  behind: boolean; // behind the subject
  shadow: boolean;
  start: number;
  end: number; // 0 = until the end
}

export interface StickerLayer {
  id: string;
  emoji: string;
  size: number; // % of canvas height
  x: number;
  y: number;
  rotation: number;
  anim: StickerAnim;
  behind: boolean;
}

export interface Settings {
  aspect: AspectId;
  key: {
    enabled: boolean;
    color: [number, number, number];
    similarity: number;
    smoothness: number;
    spill: number;
    choke: number;
    wrap: number;
    crop: { l: number; r: number; t: number; b: number };
  };
  fg: { fit: "contain" | "cover"; scale: number; x: number; y: number; flip: boolean; speed: number };
  outline: { width: number; glow: number; color: string };
  bg: {
    kind: "scene" | "media" | "color";
    sceneId: string;
    color: string;
    fit: "cover" | "contain";
    zoom: number;
    x: number;
    y: number;
    blur: number;
    kenBurns: boolean;
    cycle: number;
  };
  grade: {
    brightness: number;
    contrast: number;
    saturation: number;
    temperature: number;
    tint: number;
    hue: number;
    fade: number;
    vignette: number;
    grain: number;
  };
  fx: {
    rgbSplit: number;
    glitch: number;
    scanlines: number;
    pixelate: number;
    beatZoom: number;
    bpm: number;
    shake: number;
    flash: number;
    bars: number;
  };
  texts: TextLayer[];
  stickers: StickerLayer[];
  particles: { id: ParticleId; amount: number };
  audio: { fgVolume: number; musicVolume: number };
}

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (infer U)[] ? U[] : T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export const DEFAULT_GRADE: Settings["grade"] = {
  brightness: 0,
  contrast: 1,
  saturation: 1,
  temperature: 0,
  tint: 0,
  hue: 0,
  fade: 0,
  vignette: 0,
  grain: 0,
};

export const DEFAULT_FX: Settings["fx"] = {
  rgbSplit: 0,
  glitch: 0,
  scanlines: 0,
  pixelate: 0,
  beatZoom: 0,
  bpm: 120,
  shake: 0,
  flash: 0,
  bars: 0,
};

export function defaultSettings(): Settings {
  return {
    aspect: "9:16",
    key: {
      enabled: true,
      color: [0, 177, 64],
      similarity: 0.18,
      smoothness: 0.12,
      spill: 0.7,
      choke: 0,
      wrap: 0.15,
      crop: { l: 0, r: 0, t: 0, b: 0 },
    },
    fg: { fit: "cover", scale: 1, x: 0, y: 0, flip: false, speed: 1 },
    outline: { width: 0, glow: 0, color: "#ffffff" },
    bg: {
      kind: "scene",
      sceneId: "synthwave",
      color: "#111827",
      fit: "cover",
      zoom: 1,
      x: 0,
      y: 0,
      blur: 0,
      kenBurns: false,
      cycle: 0,
    },
    grade: { ...DEFAULT_GRADE },
    fx: { ...DEFAULT_FX },
    texts: [],
    stickers: [],
    particles: { id: "none", amount: 0.5 },
    audio: { fgVolume: 1, musicVolume: 0.8 },
  };
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 9);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function deepMerge<T>(base: T, patch: any): T {
  if (patch === undefined || patch === null) return base;
  if (Array.isArray(patch) || typeof patch !== "object") return patch as T;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const out: any = { ...(base as object) };
  for (const k of Object.keys(patch)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    out[k] = deepMerge((base as any)?.[k], patch[k]);
  }
  return out as T;
}

export function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

export function rgbToHex(c: [number, number, number]): string {
  return "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export const FONTS: { label: string; css: string }[] = [
  { label: "Impact", css: "Impact, 'Arial Narrow Bold', sans-serif" },
  { label: "Arial Black", css: "'Arial Black', 'Helvetica Neue', sans-serif" },
  { label: "Modern", css: "'Trebuchet MS', 'Segoe UI', sans-serif" },
  { label: "Serif", css: "Georgia, 'Times New Roman', serif" },
  { label: "Script", css: "'Brush Script MT', 'Segoe Script', cursive" },
  { label: "Typewriter", css: "'Courier New', monospace" },
  { label: "Playful", css: "'Comic Sans MS', 'Chalkboard SE', cursive" },
];
