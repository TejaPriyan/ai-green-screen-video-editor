"use client";

import { useState } from "react";
import { CATEGORIES, TEMPLATES } from "@/lib/templates";
import { CommunityLooks } from "./CommunityLooks";
import { TemplateCard } from "./TemplateCard";

export function TemplatesGallery() {
  const [cat, setCat] = useState("All");
  const list = TEMPLATES.filter((t) => cat === "All" || t.category === cat || (cat === "Trending" && t.hot));
  return (
    <div className="space-y-16">
      <div>
        <div className="mb-6 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full px-4 py-1.5 text-sm transition ${
                cat === c ? "bg-lime-300 font-semibold text-zinc-950" : "bg-white/5 text-zinc-300 hover:bg-white/10"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {list.map((t) => (
            <TemplateCard key={t.id} t={t} href={`/studio?template=${t.id}`} />
          ))}
        </div>
      </div>
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Community looks</h2>
        <p className="mb-5 mt-1 text-sm text-zinc-400">Published by editors – tap one to open it in the studio.</p>
        <CommunityLooks linkToStudio />
      </div>
    </div>
  );
}
