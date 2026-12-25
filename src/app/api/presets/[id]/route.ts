import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { presets } from "@/db/schema";
import { getMemoryPresets } from "@/lib/memoryPresets";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const n = Number(id);
  if (!Number.isInteger(n)) return NextResponse.json({ error: "Bad id" }, { status: 400 });
  if (!db) {
    const row = getMemoryPresets().find((p) => p.id === n);
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ preset: row });
  }
  const [row] = await db.select().from(presets).where(eq(presets.id, n));
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ preset: row });
}

// PATCH { action: "like" | "unlike" | "use" }
export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const n = Number(id);
  if (!Number.isInteger(n)) return NextResponse.json({ error: "Bad id" }, { status: 400 });
  const body = await req.json().catch(() => ({}));
  const action = body.action as string;
  if (action !== "like" && action !== "unlike" && action !== "use") {
    return NextResponse.json({ error: "Bad action" }, { status: 400 });
  }
  if (!db) {
    const row = getMemoryPresets().find((p) => p.id === n);
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (action === "like") row.likes += 1;
    else if (action === "unlike") row.likes = Math.max(0, row.likes - 1);
    else row.uses += 1;
    return NextResponse.json({ preset: row });
  }
  const set =
    action === "like"
      ? { likes: sql`${presets.likes} + 1` }
      : action === "unlike"
        ? { likes: sql`greatest(${presets.likes} - 1, 0)` }
        : { uses: sql`${presets.uses} + 1` };
  const [row] = await db.update(presets).set(set).where(eq(presets.id, n)).returning();
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ preset: row });
}
