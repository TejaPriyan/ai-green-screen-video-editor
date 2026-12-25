import { db } from "@/db";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!db) {
    return Response.json({ ok: true, mode: "local", database: "unconfigured" });
  }
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true, mode: "full", database: "connected" });
  } catch {
    return Response.json({ ok: false, mode: "local", database: "unreachable" }, { status: 503 });
  }
}
