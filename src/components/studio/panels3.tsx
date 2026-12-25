"use client";

import { useState } from "react";
import { CATEGORIES, TEMPLATES } from "@/lib/templates";
import { Button, Section, Segmented } from "../ui";
import { CommunityLooks } from "../CommunityLooks";
import { TemplateCard } from "../TemplateCard";
import type { PanelProps } from "./ctl";

export function TemplatesPanel({ ctl }: PanelProps) {
  const [tab, setTab] = useState<"builtin" | "community">("builtin");
  const [cat, setCat] = useState("All");
  const [name, setName] = useState("");
  const [author, setAuthor] = useState("");
  const [emoji, setEmoji] = useState("✨");
  const [pub, setPub] = useState(false);
  const [posting, setPosting] = useState(false);

  const list = TEMPLATES.filter((t) => cat === "All" || t.category === cat || (cat === "Trending" && t.hot));

  const submit = async () => {
    setPosting(true);
    const ok = await ctl.publish({ name, author, emoji, category: "Community" });
    setPosting(false);
    if (ok) {
      setPub(false);
      setName("");
      setTab("community");
    }
  };

  return (
    <div>
      <Section title="One-tap templates">
        <Segmented
          options={[{ value: "builtin", label: "Trending" }, { value: "community", label: "Community" }]}
          value={tab}
          onChange={setTab}
        />
        {tab === "builtin" && (
          <>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`rounded-full px-2.5 py-1 text-[11px] ${cat === c ? "bg-lime-300 text-zinc-950" : "bg-white/5 text-zinc-300 hover:bg-white/10"}`}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {list.map((t) => (
                <TemplateCard key={t.id} t={t} compact onClick={() => ctl.applyTpl(t.patch, t.name)} />
              ))}
            </div>
            <p className="text-[10px] text-zinc-500">Templates keep your key settings and subject – they swap the backdrop, look, text, stickers and effects.</p>
          </>
        )}
        {tab === "community" && <CommunityLooks onApply={ctl.applyPreset} refreshKey={ctl.refreshKey} />}
      </Section>

      <Section title="Share your look">
        {!pub ? (
          <Button onClick={() => setPub(true)} className="w-full">🚀 Publish current look to community</Button>
        ) : (
          <div className="space-y-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Look name (e.g. Midnight Drive)"
              maxLength={60}
              className="w-full rounded-lg bg-zinc-900 px-3 py-2 text-xs text-white ring-1 ring-white/10 placeholder:text-zinc-600"
            />
            <div className="flex gap-2">
              <input
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="@yourname"
                maxLength={40}
                className="min-w-0 flex-1 rounded-lg bg-zinc-900 px-3 py-2 text-xs text-white ring-1 ring-white/10 placeholder:text-zinc-600"
              />
              <input
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                maxLength={4}
                className="w-14 rounded-lg bg-zinc-900 px-2 py-2 text-center text-sm ring-1 ring-white/10"
                aria-label="Emoji"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="primary" className="flex-1" disabled={!name.trim() || posting} onClick={submit}>
                {posting ? "Publishing…" : "Publish"}
              </Button>
              <Button onClick={() => setPub(false)}>Cancel</Button>
            </div>
            <p className="text-[10px] text-zinc-500">Only settings are shared (backdrop style, grade, text, effects) – never your videos or photos.</p>
          </div>
        )}
      </Section>
    </div>
  );
}

export function ExportPanel({ ctl }: PanelProps) {
  const [fps, setFps] = useState<"24" | "30" | "60">("30");
  const [quality, setQuality] = useState<"standard" | "high" | "max">("high");
  const e = ctl.exportState;
  const bitrate = { standard: 4_000_000, high: 8_000_000, max: 16_000_000 }[quality];

  return (
    <div>
      <Section title="Render video">
        <p className="text-[11px] leading-relaxed text-zinc-400">
          Your video is rendered right in the browser – nothing is uploaded. Export plays your clip in real time, so keep this tab visible until it finishes.
        </p>
        <div>
          <p className="mb-1 text-xs text-zinc-300">Frame rate</p>
          <Segmented options={[{ value: "24", label: "24 fps" }, { value: "30", label: "30 fps" }, { value: "60", label: "60 fps" }]} value={fps} onChange={setFps} />
        </div>
        <div>
          <p className="mb-1 text-xs text-zinc-300">Quality</p>
          <Segmented options={[{ value: "standard", label: "Standard" }, { value: "high", label: "High" }, { value: "max", label: "Max" }]} value={quality} onChange={setQuality} />
        </div>
        {!e.running ? (
          <Button variant="primary" className="w-full py-3 text-sm" onClick={() => ctl.startExport({ fps: Number(fps), bitrate })}>
            ⏺ Export video
          </Button>
        ) : (
          <Button variant="danger" className="w-full py-3" onClick={ctl.cancelExport}>■ Cancel ({Math.round(e.progress * 100)}%)</Button>
        )}
        {e.error && <p className="rounded-lg bg-red-500/10 p-2 text-xs text-red-300">{e.error}</p>}
      </Section>

      {e.url && (
        <Section title="Your video is ready 🎉">
          <video src={e.url} controls playsInline className="max-h-72 w-full rounded-lg bg-black" />
          <a
            href={e.url}
            download={`chromaforge-edit.${e.ext}`}
            className="flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-lime-300 via-emerald-300 to-cyan-300 py-3 text-sm font-bold text-zinc-950 hover:brightness-110"
          >
            ⬇ Download .{e.ext}
          </a>
          {e.ext === "webm" && (
            <p className="text-[10px] text-zinc-500">Your browser exports WebM. Use Chrome/Edge 126+ or Safari for MP4 output, or convert the file for Instagram.</p>
          )}
        </Section>
      )}

      <Section title="Other">
        <Button onClick={ctl.snapshot} className="w-full">📷 Save current frame as PNG</Button>
      </Section>
    </div>
  );
}
