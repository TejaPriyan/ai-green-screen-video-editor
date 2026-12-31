"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getMemoryPresets } from "@/lib/memoryPresets";
import type { Settings } from "@/lib/types";
import { SceneThumb } from "./TemplateCard";

export interface PresetDTO {
  id: number;
  name: string;
  author: string;
  category: string;
  emoji: string;
  settings: Settings;
  likes: number;
  uses: number;
}

export function CommunityLooks({
  onApply,
  refreshKey = 0,
  linkToStudio,
}: {
  onApply?: (p: PresetDTO) => void;
  refreshKey?: number;
  linkToStudio?: boolean;
}) {
  const [items, setItems] = useState<PresetDTO[]>([]);
  const [sort, setSort] = useState<"likes" | "new">("likes");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [liked, setLiked] = useState<number[]>([]);

  useEffect(() => {
    try {
      setLiked(JSON.parse(localStorage.getItem("cf-liked") ?? "[]"));
    } catch {
      /* ignore */
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`/api/presets?sort=${sort}`, { cache: "no-store" });
      if (!r.ok) throw new Error("static");
      const j = await r.json();
      setItems(j.presets ?? []);
      setErr(j.error ?? "");
    } catch {
      const local = getMemoryPresets().map((p) => ({ ...p, settings: p.settings as Settings }));
      local.sort((a, b) => (sort === "likes" ? b.likes - a.likes : b.id - a.id));
      setItems(local);
      setErr("");
    }
    setLoading(false);
  }, [sort]);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const toggleLike = async (p: PresetDTO) => {
    const has = liked.includes(p.id);
    const next = has ? liked.filter((x) => x !== p.id) : [...liked, p.id];
    setLiked(next);
    localStorage.setItem("cf-liked", JSON.stringify(next));
    setItems((arr) => arr.map((x) => (x.id === p.id ? { ...x, likes: Math.max(0, x.likes + (has ? -1 : 1)) } : x)));
    fetch(`/api/presets/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: has ? "unlike" : "like" }),
    }).catch(() => {});
  };

  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        {(["likes", "new"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setSort(s)}
            className={`rounded-full px-3 py-1 text-xs ${sort === s ? "bg-lime-400 text-zinc-950" : "bg-white/5 text-zinc-300"}`}
          >
            {s === "likes" ? "🔥 Top" : "🆕 New"}
          </button>
        ))}
      </div>
      {loading && <p className="text-xs text-zinc-500">Loading looks…</p>}
      {err && <p className="text-xs text-red-300">{err}</p>}
      {!loading && !items.length && !err && <p className="text-xs text-zinc-500">No looks yet – publish the first one!</p>}
      <div className={`grid gap-3 ${linkToStudio ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6" : "grid-cols-2"}`}>
        {items.map((p) => {
          const body = (
            <div className="relative aspect-[9/13] overflow-hidden rounded-xl bg-zinc-900">
              <SceneThumb sceneId={p.settings?.bg?.sceneId ?? "synthwave"} />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10" />
              <div className="pointer-events-none absolute left-1/2 top-[45%] -translate-x-1/2 text-4xl">{p.emoji}</div>
              <div className="pointer-events-none absolute bottom-2 left-2 right-2">
                <p className="truncate text-xs font-semibold text-white">{p.name}</p>
                <p className="truncate text-[10px] text-zinc-300">{p.author}</p>
              </div>
            </div>
          );
          return (
            <div key={p.id}>
              {linkToStudio ? (
                <Link href={`/studio?preset=${p.id}`} className="block transition hover:-translate-y-1">
                  {body}
                </Link>
              ) : (
                <button className="block w-full text-left transition hover:-translate-y-1" onClick={() => onApply?.(p)}>
                  {body}
                </button>
              )}
              <div className="mt-1.5 flex items-center justify-between px-0.5 text-[11px] text-zinc-400">
                <button onClick={() => toggleLike(p)} className={liked.includes(p.id) ? "text-pink-400" : "hover:text-pink-300"}>
                  {liked.includes(p.id) ? "♥" : "♡"} {p.likes}
                </button>
                <span>▶ {p.uses}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
