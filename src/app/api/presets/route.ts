import { NextResponse } from "next/server";
import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { presets } from "@/db/schema";
import { applyTemplate, getTemplate } from "@/lib/templates";
import { defaultSettings } from "@/lib/types";
import { getMemoryPresets, SEEDS } from "@/lib/memoryPresets";

export const dynamic = "force-dynamic";

async function seedIfEmpty() {
  if (!db) return;
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(presets);
  if (count > 0) return;
  const base = defaultSettings();
  const rows = SEEDS.flatMap((s) => {
    const t = getTemplate(s.from);
    if (!t) return [];
    return [
      {
        name: s.name,
        author: s.author,
        category: t.category,
        emoji: s.emoji,
        settings: applyTemplate(base, t.patch),
        likes: s.likes,
        uses: s.uses,
      },
    ];
  });
  if (rows.length) await db.insert(presets).values(rows);
}

export async function GET(req: Request) {
  const sort = new URL(req.url).searchParams.get("sort");
  if (!db) {
    const list = [...getMemoryPresets()].sort((a, b) =>
      sort === "new" ? b.id - a.id : b.likes - a.likes
    );
    return NextResponse.json({ presets: list.slice(0, 60) });
  }
  try {
    await seedIfEmpty();
    const rows = await db
      .select()
      .from(presets)
      .orderBy(sort === "new" ? desc(presets.createdAt) : desc(presets.likes))
      .limit(60);
    return NextResponse.json({ presets: rows });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ presets: getMemoryPresets() });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name ?? "").trim().slice(0, 60);
    const author = String(body.author ?? "").trim().slice(0, 40) || "Anonymous";
    const emoji = String(body.emoji ?? "✨").slice(0, 8) || "✨";
    const category = String(body.category ?? "Community").slice(0, 24);
    const settings = body.settings;
    if (!name) return NextResponse.json({ error: "Please give your look a name" }, { status: 400 });
    if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
      return NextResponse.json({ error: "Invalid settings" }, { status: 400 });
    }
    if (JSON.stringify(settings).length > 40000) {
      return NextResponse.json({ error: "Look is too large" }, { status: 413 });
    }
    if (!db) {
      const store = getMemoryPresets();
      const row = {
        id: (store.reduce((m, p) => Math.max(m, p.id), 0) || 0) + 1,
        name,
        author,
        category,
        emoji,
        settings,
        likes: 1,
        uses: 1,
        createdAt: new Date().toISOString(),
      };
      store.unshift(row);
      if (store.length > 60) store.pop();
      return NextResponse.json({ preset: row }, { status: 201 });
    }
    const [row] = await db.insert(presets).values({ name, author, emoji, category, settings }).returning();
    return NextResponse.json({ preset: row }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not publish your look" }, { status: 500 });
  }
}
