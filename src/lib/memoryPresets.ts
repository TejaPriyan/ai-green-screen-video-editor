import { applyTemplate, getTemplate } from "@/lib/templates";
import { defaultSettings } from "@/lib/types";

export interface PresetRecord {
  id: number;
  name: string;
  author: string;
  category: string;
  emoji: string;
  settings: unknown;
  likes: number;
  uses: number;
  createdAt: string;
}

export const SEEDS: { name: string; author: string; emoji: string; from: string; likes: number; uses: number }[] = [
  { name: "Midnight Drive", author: "@neon.kai", emoji: "🌃", from: "neon-nights", likes: 128, uses: 540 },
  { name: "Hype Reel Starter", author: "@editbyriya", emoji: "🥁", from: "beat-drop", likes: 96, uses: 410 },
  { name: "Soft Girl Era", author: "@mina.cuts", emoji: "🦋", from: "y2k-pop", likes: 87, uses: 330 },
  { name: "Camcorder Summer", author: "@retro.rohan", emoji: "📼", from: "vhs-98", likes: 74, uses: 260 },
  { name: "Cash App Intro", author: "@flexfactory", emoji: "💸", from: "money-rain", likes: 61, uses: 215 },
  { name: "Golden Wedding Reel", author: "@frames.by.dev", emoji: "🌅", from: "golden-hour", likes: 58, uses: 190 },
];

const globalStore = globalThis as typeof globalThis & { __chromaForgeMemoryPresets?: PresetRecord[] };

function buildSeedRows(): PresetRecord[] {
  const base = defaultSettings();
  const now = new Date().toISOString();
  let nextId = 1;
  return SEEDS.flatMap((s) => {
    const t = getTemplate(s.from);
    if (!t) return [];
    return [
      {
        id: nextId++,
        name: s.name,
        author: s.author,
        category: t.category,
        emoji: s.emoji,
        settings: applyTemplate(base, t.patch),
        likes: s.likes,
        uses: s.uses,
        createdAt: now,
      },
    ];
  });
}

export function getMemoryPresets(): PresetRecord[] {
  if (!globalStore.__chromaForgeMemoryPresets) {
    globalStore.__chromaForgeMemoryPresets = buildSeedRows();
  }
  return globalStore.__chromaForgeMemoryPresets;
}
