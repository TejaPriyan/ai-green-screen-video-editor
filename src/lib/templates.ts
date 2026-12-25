import {
  DEFAULT_GRADE,
  DeepPartial,
  Settings,
  StickerLayer,
  TextLayer,
  defaultSettings,
  deepMerge,
  uid,
} from "./types";

export interface Template {
  id: string;
  name: string;
  category: string;
  emoji: string;
  hot?: boolean;
  desc: string;
  sceneId: string; // used for the animated thumbnail
  patch: DeepPartial<Settings>;
}

const txt = (p: Partial<TextLayer> & { text: string }): TextLayer => ({
  id: uid(),
  font: "Impact",
  size: 9,
  color: "#ffffff",
  stroke: "#000000",
  strokeWidth: 0,
  x: 0.5,
  y: 0.2,
  rotation: 0,
  anim: "pop",
  behind: false,
  shadow: true,
  start: 0,
  end: 0,
  ...p,
});

const stk = (p: Partial<StickerLayer> & { emoji: string }): StickerLayer => ({
  id: uid(),
  size: 9,
  x: 0.5,
  y: 0.5,
  rotation: 0,
  anim: "float",
  behind: false,
  ...p,
});

export const CATEGORIES = ["All", "Trending", "Neon", "Cinematic", "Retro", "Cute", "Hype", "Photo"];

export const TEMPLATES: Template[] = [
  {
    id: "text-behind",
    name: "Text Behind Me",
    category: "Trending",
    emoji: "🔠",
    hot: true,
    desc: "The viral look: giant title hiding behind your subject.",
    sceneId: "sunset",
    patch: {
      bg: { kind: "scene", sceneId: "sunset" },
      grade: { vignette: 0.3, contrast: 1.08, saturation: 1.1 },
      texts: [
        txt({ text: "SUMMER", font: "Arial Black", size: 24, y: 0.32, behind: true, anim: "none", shadow: false }),
        txt({ text: "VIBES", font: "Arial Black", size: 24, y: 0.5, behind: true, anim: "none", shadow: false, color: "#ffd27a" }),
      ],
      particles: { id: "sparkles", amount: 0.25 },
    },
  },
  {
    id: "sticker-cutout",
    name: "Sticker Cutout",
    category: "Trending",
    emoji: "✂️",
    hot: true,
    desc: "White die-cut outline around you, like an Instagram sticker.",
    sceneId: "popart",
    patch: {
      bg: { kind: "scene", sceneId: "popart" },
      outline: { width: 7, glow: 0, color: "#ffffff" },
      grade: { contrast: 1.1, saturation: 1.2 },
      texts: [txt({ text: "OMG!!", size: 13, y: 0.14, color: "#ffffff", stroke: "#ff3d81", strokeWidth: 12, rotation: -6 })],
      stickers: [
        stk({ emoji: "💥", x: 0.2, y: 0.78, size: 14, anim: "pulse" }),
        stk({ emoji: "✨", x: 0.82, y: 0.3, size: 10, anim: "spin" }),
      ],
    },
  },
  {
    id: "beat-drop",
    name: "Beat Drop Zoom",
    category: "Trending",
    emoji: "🥁",
    hot: true,
    desc: "Punch-in zoom, RGB split and white flash on every beat.",
    sceneId: "disco",
    patch: {
      bg: { kind: "scene", sceneId: "disco" },
      fx: { beatZoom: 1, bpm: 128, flash: 0.5, rgbSplit: 0.35, shake: 0.2 },
      grade: { saturation: 1.25, contrast: 1.1, vignette: 0.35 },
      particles: { id: "sparkles", amount: 0.4 },
    },
  },
  {
    id: "glitch-cyber",
    name: "Glitch Cyberpunk",
    category: "Neon",
    emoji: "🤖",
    hot: true,
    desc: "Digital tear glitches, scanlines and a neon cyan HUD.",
    sceneId: "city",
    patch: {
      bg: { kind: "scene", sceneId: "city" },
      fx: { glitch: 0.6, rgbSplit: 0.55, scanlines: 0.5 },
      grade: { saturation: 1.25, contrast: 1.15, hue: 12, vignette: 0.4 },
      outline: { width: 0, glow: 14, color: "#00ffe1" },
      texts: [txt({ text: "SYSTEM//ONLINE", font: "Typewriter", size: 5, y: 0.08, color: "#00ffe1", anim: "type", strokeWidth: 0 })],
    },
  },
  {
    id: "neon-nights",
    name: "Neon Nights",
    category: "Neon",
    emoji: "🌆",
    hot: true,
    desc: "Synthwave sun, pink rim-glow and a glowing sign.",
    sceneId: "synthwave",
    patch: {
      bg: { kind: "scene", sceneId: "synthwave" },
      outline: { width: 0, glow: 18, color: "#ff4fd8" },
      grade: { contrast: 1.1, saturation: 1.3, vignette: 0.4 },
      fx: { rgbSplit: 0.15 },
      texts: [txt({ text: "Neon\nNights", font: "Script", size: 11, y: 0.17, color: "#ffd1f6", anim: "glow", shadow: false })],
    },
  },
  {
    id: "y2k-pop",
    name: "Y2K Baby",
    category: "Cute",
    emoji: "💿",
    hot: true,
    desc: "Bubblegum glow, butterflies and chrome sparkle.",
    sceneId: "pastel",
    patch: {
      bg: { kind: "scene", sceneId: "pastel" },
      outline: { width: 0, glow: 14, color: "#ff7ad9" },
      grade: { saturation: 1.3, brightness: 0.03, contrast: 1.05 },
      texts: [txt({ text: "y2k baby", font: "Script", size: 12, y: 0.13, color: "#ff4fb8", stroke: "#ffffff", strokeWidth: 8, rotation: -5 })],
      stickers: [
        stk({ emoji: "🦋", x: 0.18, y: 0.3, size: 9 }),
        stk({ emoji: "💿", x: 0.84, y: 0.72, size: 11, anim: "spin" }),
        stk({ emoji: "⭐", x: 0.8, y: 0.24, size: 8, anim: "pulse" }),
      ],
      particles: { id: "sparkles", amount: 0.6 },
    },
  },
  {
    id: "dreamy",
    name: "Dreamy Glow",
    category: "Cute",
    emoji: "☁️",
    desc: "Soft-focus pastel clouds with a hazy film fade.",
    sceneId: "pastel",
    patch: {
      bg: { kind: "scene", sceneId: "pastel", blur: 6 },
      grade: { fade: 0.3, brightness: 0.05, saturation: 1.1, vignette: 0.25, temperature: 0.1 },
      outline: { width: 0, glow: 10, color: "#ffffff" },
      texts: [txt({ text: "dreamy ☁", font: "Script", size: 10, y: 0.9, color: "#ffffff", anim: "pulse" })],
      particles: { id: "sparkles", amount: 0.45 },
    },
  },
  {
    id: "money-rain",
    name: "Money Rain Flex",
    category: "Hype",
    emoji: "💸",
    hot: true,
    desc: "Cash falls, gold title shakes. Pure flex energy.",
    sceneId: "stage",
    patch: {
      bg: { kind: "scene", sceneId: "stage" },
      grade: { contrast: 1.15, saturation: 1.1, vignette: 0.4 },
      particles: { id: "money", amount: 0.8 },
      texts: [txt({ text: "RICH MODE", size: 11, y: 0.12, color: "#ffd700", stroke: "#3b2a00", strokeWidth: 10, anim: "shake" })],
      stickers: [stk({ emoji: "💰", x: 0.82, y: 0.85, size: 12, anim: "bounce" })],
    },
  },
  {
    id: "vhs-98",
    name: "VHS Camcorder",
    category: "Retro",
    emoji: "📼",
    hot: true,
    desc: "Grainy tape, tracking lines and a REC timestamp.",
    sceneId: "vhs",
    patch: {
      bg: { kind: "scene", sceneId: "vhs" },
      fx: { rgbSplit: 0.4, scanlines: 0.6, glitch: 0.15 },
      grade: { saturation: 1.15, fade: 0.2, grain: 0.6, vignette: 0.5, temperature: 0.1 },
      texts: [
        txt({ text: "● REC  12.03.1999", font: "Typewriter", size: 3.2, x: 0.34, y: 0.05, color: "#ffffff", anim: "none", shadow: false }),
      ],
    },
  },
  {
    id: "teal-orange",
    name: "Blockbuster",
    category: "Cinematic",
    emoji: "🎬",
    desc: "Teal & orange grade with letterbox bars and a trailer title.",
    sceneId: "city",
    patch: {
      bg: { kind: "scene", sceneId: "city", blur: 2 },
      grade: { contrast: 1.18, saturation: 1.15, temperature: 0.22, tint: -0.15, vignette: 0.5, grain: 0.18 },
      fx: { bars: 0.09 },
      texts: [txt({ text: "COMING SOON", font: "Serif", size: 4.2, y: 0.93, anim: "type", shadow: false, color: "#f5e7c8" })],
    },
  },
  {
    id: "aurora-dream",
    name: "Aurora Dream",
    category: "Cinematic",
    emoji: "🌌",
    desc: "Northern lights with a mint rim light and drifting stars.",
    sceneId: "aurora",
    patch: {
      bg: { kind: "scene", sceneId: "aurora" },
      outline: { width: 0, glow: 12, color: "#7dffd0" },
      grade: { saturation: 1.2, contrast: 1.08, vignette: 0.3 },
      particles: { id: "stars", amount: 0.3 },
    },
  },
  {
    id: "space-voyager",
    name: "Space Voyager",
    category: "Cinematic",
    emoji: "🪐",
    desc: "Float through deep space with a slow pulsing zoom.",
    sceneId: "space",
    patch: {
      bg: { kind: "scene", sceneId: "space" },
      fx: { beatZoom: 0.25, bpm: 60 },
      grade: { contrast: 1.12, saturation: 1.15, vignette: 0.4 },
      texts: [txt({ text: "TO INFINITY", font: "Modern", size: 7, y: 0.9, anim: "slide", color: "#cfe3ff", shadow: true })],
      stickers: [stk({ emoji: "🚀", x: 0.82, y: 0.2, size: 10, anim: "float" })],
    },
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    category: "Cinematic",
    emoji: "🌅",
    hot: true,
    desc: "Warm sunset beach tones, birds and sun-dust sparkle.",
    sceneId: "sunset",
    patch: {
      bg: { kind: "scene", sceneId: "sunset" },
      grade: { temperature: 0.3, fade: 0.1, vignette: 0.35, contrast: 1.05, saturation: 1.1 },
      particles: { id: "sparkles", amount: 0.25 },
      texts: [txt({ text: "golden hour", font: "Script", size: 10, y: 0.9, color: "#fff1c9", anim: "pop" })],
    },
  },
  {
    id: "matrix",
    name: "Code Rain Hacker",
    category: "Neon",
    emoji: "💻",
    desc: "Falling green code, scanlines and a glowing green rim.",
    sceneId: "matrix",
    patch: {
      bg: { kind: "scene", sceneId: "matrix" },
      outline: { width: 0, glow: 10, color: "#00ff5a" },
      fx: { scanlines: 0.3, glitch: 0.25 },
      grade: { contrast: 1.15, saturation: 0.9, tint: 0.2 },
      texts: [txt({ text: "WAKE UP, NEO", font: "Typewriter", size: 5.5, y: 0.1, color: "#00ff5a", anim: "type", shadow: false })],
    },
  },
  {
    id: "disco-fever",
    name: "Disco Fever",
    category: "Hype",
    emoji: "🪩",
    desc: "Spinning light beams and a bouncing disco ball.",
    sceneId: "disco",
    patch: {
      bg: { kind: "scene", sceneId: "disco" },
      fx: { beatZoom: 0.6, bpm: 118, rgbSplit: 0.1 },
      grade: { saturation: 1.3, vignette: 0.3 },
      stickers: [stk({ emoji: "🪩", x: 0.5, y: 0.1, size: 14, anim: "float" })],
      particles: { id: "sparkles", amount: 0.5 },
    },
  },
  {
    id: "comic-pop",
    name: "Comic Pop Art",
    category: "Hype",
    emoji: "💥",
    desc: "Halftone dots, thick ink outline and a POW! burst.",
    sceneId: "popart",
    patch: {
      bg: { kind: "scene", sceneId: "popart" },
      outline: { width: 5, glow: 0, color: "#000000" },
      grade: { contrast: 1.25, saturation: 1.3 },
      texts: [txt({ text: "POW!", size: 16, y: 0.15, color: "#ffe600", stroke: "#000000", strokeWidth: 14, rotation: 8, anim: "pop" })],
      stickers: [stk({ emoji: "💥", x: 0.8, y: 0.8, size: 15, anim: "pulse" })],
    },
  },
  {
    id: "anime-speed",
    name: "Anime Power-Up",
    category: "Hype",
    emoji: "⚡",
    hot: true,
    desc: "Speed lines, screen shake and flash on the beat.",
    sceneId: "speed",
    patch: {
      bg: { kind: "scene", sceneId: "speed" },
      outline: { width: 4, glow: 0, color: "#000000" },
      fx: { shake: 0.7, flash: 0.3, beatZoom: 0.5, bpm: 140 },
      grade: { contrast: 1.2 },
      texts: [txt({ text: "DRAMATIC", size: 10, y: 0.88, color: "#111111", stroke: "#ffffff", strokeWidth: 10, anim: "shake", shadow: false })],
    },
  },
  {
    id: "lofi-rain",
    name: "Lo-fi Rain",
    category: "Retro",
    emoji: "🌧️",
    desc: "Moody rainy window, faded film and lo-fi headphones.",
    sceneId: "rainy",
    patch: {
      bg: { kind: "scene", sceneId: "rainy" },
      particles: { id: "rain", amount: 0.55 },
      grade: { saturation: 0.85, temperature: -0.1, fade: 0.25, grain: 0.3, vignette: 0.5 },
      texts: [txt({ text: "lo-fi nights", font: "Typewriter", size: 5, y: 0.1, color: "#c9d8ff", anim: "type", shadow: false })],
      stickers: [stk({ emoji: "🎧", x: 0.84, y: 0.82, size: 11, anim: "float" })],
    },
  },
  {
    id: "party",
    name: "Confetti Party",
    category: "Hype",
    emoji: "🥳",
    desc: "Stage lights, confetti blast and bouncing party title.",
    sceneId: "stage",
    patch: {
      bg: { kind: "scene", sceneId: "stage" },
      particles: { id: "confetti", amount: 0.9 },
      fx: { beatZoom: 0.4, bpm: 124 },
      grade: { saturation: 1.25, vignette: 0.3 },
      texts: [txt({ text: "PARTY TIME", size: 11, y: 0.12, color: "#ffffff", stroke: "#ff3dd0", strokeWidth: 10, anim: "bounce" })],
      stickers: [stk({ emoji: "🥳", x: 0.18, y: 0.82, size: 12, anim: "bounce" }), stk({ emoji: "🎈", x: 0.85, y: 0.6, size: 12 })],
    },
  },
  {
    id: "sakura",
    name: "Cherry Blossom",
    category: "Cute",
    emoji: "🌸",
    desc: "Falling petals on a soft pink haze.",
    sceneId: "pastel",
    patch: {
      bg: { kind: "scene", sceneId: "pastel", blur: 4 },
      particles: { id: "petals", amount: 0.6 },
      grade: { temperature: 0.1, saturation: 1.1, fade: 0.12, vignette: 0.2 },
      texts: [txt({ text: "sakura", font: "Script", size: 12, y: 0.12, color: "#ff5fa2", stroke: "#ffffff", strokeWidth: 8, anim: "pop" })],
    },
  },
  {
    id: "love",
    name: "Love Story",
    category: "Cute",
    emoji: "💖",
    desc: "Floating hearts over a warm, glowing lava backdrop.",
    sceneId: "lava",
    patch: {
      bg: { kind: "scene", sceneId: "lava", blur: 3 },
      particles: { id: "hearts", amount: 0.55 },
      outline: { width: 0, glow: 10, color: "#ff8fb8" },
      grade: { temperature: 0.15, saturation: 1.15, vignette: 0.3 },
      texts: [txt({ text: "love you", font: "Script", size: 12, y: 0.88, color: "#ffffff", anim: "pulse" })],
      stickers: [stk({ emoji: "💘", x: 0.82, y: 0.2, size: 11, anim: "pulse" })],
    },
  },
  {
    id: "yt-reaction",
    name: "YouTube Reaction",
    category: "Hype",
    emoji: "😱",
    desc: "16:9 thumbnail-style cutout with bold outline and emoji.",
    sceneId: "lava",
    patch: {
      aspect: "16:9",
      bg: { kind: "scene", sceneId: "lava" },
      outline: { width: 6, glow: 0, color: "#ffffff" },
      grade: { contrast: 1.15, saturation: 1.3 },
      fg: { fit: "contain", scale: 1.05 },
      texts: [txt({ text: "WAIT FOR IT…", size: 13, x: 0.27, y: 0.5, color: "#ffe600", stroke: "#000000", strokeWidth: 12, rotation: -5 })],
      stickers: [stk({ emoji: "😱", x: 0.84, y: 0.25, size: 22, anim: "bounce" })],
    },
  },
  {
    id: "photo-film",
    name: "Your Photo • Film Look",
    category: "Photo",
    emoji: "🎞️",
    desc: "Keeps YOUR uploaded photo/video as backdrop with a slow Ken-Burns and warm film grade.",
    sceneId: "sunset",
    patch: {
      bg: { kind: "media", sceneId: "sunset", kenBurns: true },
      grade: { fade: 0.2, grain: 0.35, temperature: 0.15, vignette: 0.35, contrast: 1.08 },
    },
  },
  {
    id: "photo-cutout",
    name: "Your Photo • Cutout",
    category: "Photo",
    emoji: "🖼️",
    desc: "Your backdrop, softly blurred, with a bright sticker outline on you.",
    sceneId: "studio",
    patch: {
      bg: { kind: "media", sceneId: "studio", blur: 5 },
      outline: { width: 5, glow: 0, color: "#ffffff" },
      grade: { contrast: 1.06, saturation: 1.15 },
    },
  },
  {
    id: "photo-glitch",
    name: "Your Photo • Glitch",
    category: "Photo",
    emoji: "📺",
    desc: "Your backdrop with RGB-split and scan glitch overlay.",
    sceneId: "city",
    patch: {
      bg: { kind: "media", sceneId: "city" },
      fx: { glitch: 0.5, rgbSplit: 0.45, scanlines: 0.35 },
      grade: { saturation: 1.2, contrast: 1.1 },
    },
  },
  {
    id: "clean-studio",
    name: "Clean Studio",
    category: "Cinematic",
    emoji: "📸",
    desc: "Neutral studio backdrop – the pure, professional swap.",
    sceneId: "studio",
    patch: {
      bg: { kind: "scene", sceneId: "studio" },
      grade: { vignette: 0.2, contrast: 1.04 },
    },
  },
];

export function getTemplate(id: string) {
  return TEMPLATES.find((t) => t.id === id);
}

/** Applies a template (or a community preset) while keeping the user's key/audio setup. */
export function applyTemplate(cur: Settings, patch: DeepPartial<Settings> | Settings): Settings {
  const merged = deepMerge(defaultSettings(), patch) as Settings;
  merged.key = cur.key;
  merged.audio = cur.audio;
  merged.aspect = (patch.aspect as Settings["aspect"] | undefined) ?? cur.aspect;
  merged.fg = { ...cur.fg, ...((patch.fg as Partial<Settings["fg"]>) ?? {}) };
  merged.texts = ((patch.texts as TextLayer[] | undefined) ?? []).map((t) => ({ ...t, id: uid() }));
  merged.stickers = ((patch.stickers as StickerLayer[] | undefined) ?? []).map((s) => ({ ...s, id: uid() }));
  return merged;
}

export const LOOKS: { id: string; name: string; grade: Partial<Settings["grade"]> }[] = [
  { id: "none", name: "Original", grade: {} },
  { id: "cine", name: "Cinematic", grade: { contrast: 1.15, saturation: 1.1, temperature: 0.12, vignette: 0.4, grain: 0.12 } },
  { id: "teal", name: "Teal & Orange", grade: { contrast: 1.18, saturation: 1.2, temperature: 0.22, tint: -0.15, vignette: 0.3 } },
  { id: "warm", name: "Warm Film", grade: { temperature: 0.3, fade: 0.15, grain: 0.3, contrast: 1.05, vignette: 0.25 } },
  { id: "cool", name: "Cool Frost", grade: { temperature: -0.3, saturation: 0.95, brightness: 0.03, contrast: 1.05 } },
  { id: "noir", name: "Noir", grade: { saturation: 0, contrast: 1.3, vignette: 0.55, grain: 0.3 } },
  { id: "pastel", name: "Pastel", grade: { saturation: 0.85, brightness: 0.08, fade: 0.25, contrast: 0.92 } },
  { id: "vivid", name: "Vivid Pop", grade: { saturation: 1.55, contrast: 1.15 } },
  { id: "moody", name: "Moody", grade: { saturation: 0.8, contrast: 1.2, brightness: -0.05, vignette: 0.55, temperature: -0.1 } },
  { id: "cyber", name: "Cyber", grade: { saturation: 1.4, contrast: 1.15, hue: 18, tint: 0.15, vignette: 0.3 } },
  { id: "sepia", name: "Vintage", grade: { saturation: 0.6, temperature: 0.4, fade: 0.25, grain: 0.35, vignette: 0.4 } },
];

export function lookGrade(g: Partial<Settings["grade"]>): Settings["grade"] {
  return { ...DEFAULT_GRADE, ...g };
}

export const STICKER_EMOJIS = [
  "🔥", "💖", "✨", "⭐", "😎", "😂", "🤩", "🥳", "💯", "👑", "🚀", "🎉", "🎧", "💸", "🦋", "🌈",
  "⚡", "💥", "❄️", "🌸", "🍕", "👀", "🫶", "🤯", "😱", "🎬", "📸", "🪩", "🎤", "🏆", "💎", "🌙",
];
