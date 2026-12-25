"use client";

import { useState } from "react";
import { PARTICLES } from "@/lib/overlays";
import { LOOKS, STICKER_EMOJIS, lookGrade } from "@/lib/templates";
import { DEFAULT_FX, FONTS, StickerAnim, StickerLayer, TextAnim, TextLayer, uid } from "@/lib/types";
import { Button, Section, Slider, Toggle } from "../ui";
import type { PanelProps } from "./ctl";

const pct = (v: number) => `${Math.round(v * 100)}%`;

export function LookPanel({ s, update }: PanelProps) {
  const g = s.grade;
  return (
    <div>
      <Section title="Color looks">
        <div className="grid grid-cols-3 gap-2">
          {LOOKS.map((l) => (
            <button
              key={l.id}
              onClick={() => update((d) => { d.grade = lookGrade(l.grade); })}
              className="rounded-lg bg-white/5 px-2 py-2 text-[11px] text-zinc-200 ring-1 ring-white/10 transition hover:bg-lime-300/15 hover:ring-lime-300/50"
            >
              {l.name}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Fine tune" right={<button className="text-[10px] text-zinc-500 hover:text-white" onClick={() => update((d) => { d.grade = lookGrade({}); })}>reset</button>}>
        <Slider label="Brightness" value={g.brightness} min={-0.5} max={0.5} onChange={(v) => update((d) => { d.grade.brightness = v; })} />
        <Slider label="Contrast" value={g.contrast} min={0.5} max={1.8} onChange={(v) => update((d) => { d.grade.contrast = v; })} />
        <Slider label="Saturation" value={g.saturation} min={0} max={2} onChange={(v) => update((d) => { d.grade.saturation = v; })} />
        <Slider label="Temperature (cool ↔ warm)" value={g.temperature} min={-1} max={1} onChange={(v) => update((d) => { d.grade.temperature = v; })} />
        <Slider label="Tint (magenta ↔ green)" value={g.tint} min={-1} max={1} onChange={(v) => update((d) => { d.grade.tint = v; })} />
        <Slider label="Hue shift" value={g.hue} min={-180} max={180} step={1} format={(v) => `${v}°`} onChange={(v) => update((d) => { d.grade.hue = v; })} />
        <Slider label="Film fade" value={g.fade} min={0} max={1} onChange={(v) => update((d) => { d.grade.fade = v; })} />
        <Slider label="Vignette" value={g.vignette} min={0} max={1} onChange={(v) => update((d) => { d.grade.vignette = v; })} />
        <Slider label="Film grain" value={g.grain} min={0} max={1} onChange={(v) => update((d) => { d.grade.grain = v; })} />
      </Section>
    </div>
  );
}

export function EffectsPanel({ s, update }: PanelProps) {
  const f = s.fx;
  return (
    <div>
      <Section title="Beat sync" right={<button className="text-[10px] text-zinc-500 hover:text-white" onClick={() => update((d) => { d.fx = { ...DEFAULT_FX }; })}>reset all</button>}>
        <p className="text-[10px] text-zinc-500">Set the BPM of your music – zoom, flash and shake hit on every beat.</p>
        <Slider label="BPM" value={f.bpm} min={60} max={200} step={1} format={(v) => `${v}`} onChange={(v) => update((d) => { d.fx.bpm = v; })} />
        <Slider label="Beat zoom punch" value={f.beatZoom} min={0} max={1.5} onChange={(v) => update((d) => { d.fx.beatZoom = v; })} />
        <Slider label="Beat flash" value={f.flash} min={0} max={1} onChange={(v) => update((d) => { d.fx.flash = v; })} />
        <Slider label="Camera shake" value={f.shake} min={0} max={1} onChange={(v) => update((d) => { d.fx.shake = v; })} />
      </Section>
      <Section title="Glitch & retro">
        <Slider label="RGB split" value={f.rgbSplit} min={0} max={1} onChange={(v) => update((d) => { d.fx.rgbSplit = v; })} />
        <Slider label="Digital glitch" value={f.glitch} min={0} max={1} onChange={(v) => update((d) => { d.fx.glitch = v; })} />
        <Slider label="Scanlines (CRT)" value={f.scanlines} min={0} max={1} onChange={(v) => update((d) => { d.fx.scanlines = v; })} />
        <Slider label="Pixelate" value={f.pixelate} min={0} max={1} onChange={(v) => update((d) => { d.fx.pixelate = v; })} />
        <Slider label="Cinema bars" value={f.bars} min={0} max={0.18} format={pct} onChange={(v) => update((d) => { d.fx.bars = v; })} />
      </Section>
      <Section title="Particles">
        <div className="grid grid-cols-4 gap-1.5">
          {PARTICLES.map((p) => (
            <button
              key={p.id}
              onClick={() => update((d) => { d.particles.id = p.id; if (p.id !== "none" && d.particles.amount < 0.1) d.particles.amount = 0.5; })}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-1 py-2 text-[10px] ring-1 transition ${
                s.particles.id === p.id ? "bg-lime-300/20 text-lime-200 ring-lime-300/60" : "bg-white/5 text-zinc-300 ring-white/10 hover:bg-white/10"
              }`}
            >
              <span className="text-lg">{p.emoji}</span>
              {p.name}
            </button>
          ))}
        </div>
        {s.particles.id !== "none" && (
          <Slider label="Amount" value={s.particles.amount} min={0.05} max={1} format={pct} onChange={(v) => update((d) => { d.particles.amount = v; })} />
        )}
      </Section>
    </div>
  );
}

const TEXT_ANIMS: TextAnim[] = ["none", "pop", "pulse", "slide", "type", "glow", "shake", "bounce"];
const STICKER_ANIMS: StickerAnim[] = ["none", "float", "bounce", "spin", "pulse"];

const selectCls = "w-full rounded-lg bg-zinc-900 px-2 py-1.5 text-xs text-zinc-200 ring-1 ring-white/10";

export function TextPanel({ s, update, ctl }: PanelProps) {
  const [selT, setSelT] = useState<string | null>(null);
  const [selS, setSelS] = useState<string | null>(null);
  const t = s.texts.find((x) => x.id === selT);
  const st = s.stickers.find((x) => x.id === selS);
  const dur = Math.max(1, ctl.duration);

  const setText = (fn: (l: TextLayer) => void) =>
    update((d) => {
      const l = d.texts.find((x) => x.id === selT);
      if (l) fn(l);
    });
  const setSticker = (fn: (l: StickerLayer) => void) =>
    update((d) => {
      const l = d.stickers.find((x) => x.id === selS);
      if (l) fn(l);
    });

  const addText = (behind: boolean) => {
    const id = uid();
    update((d) => {
      d.texts.push({
        id,
        text: behind ? "BEHIND\nME" : "Your text",
        font: "Impact",
        size: behind ? 22 : 9,
        color: "#ffffff",
        stroke: "#000000",
        strokeWidth: behind ? 0 : 8,
        x: 0.5,
        y: behind ? 0.4 : 0.2,
        rotation: 0,
        anim: behind ? "none" : "pop",
        behind,
        shadow: !behind,
        start: 0,
        end: 0,
      });
    });
    setSelT(id);
  };

  const addSticker = (emoji: string) => {
    const id = uid();
    update((d) => {
      d.stickers.push({ id, emoji, size: 11, x: 0.2 + Math.random() * 0.6, y: 0.2 + Math.random() * 0.6, rotation: 0, anim: "float", behind: false });
    });
    setSelS(id);
  };

  return (
    <div>
      <Section title="Text layers">
        <div className="flex gap-2">
          <Button variant="primary" className="flex-1" onClick={() => addText(false)}>＋ Text</Button>
          <Button className="flex-1" onClick={() => addText(true)}>＋ Text behind me</Button>
        </div>
        {s.texts.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {s.texts.map((l) => (
              <button
                key={l.id}
                onClick={() => setSelT(l.id)}
                className={`max-w-full truncate rounded-full px-2.5 py-1 text-[11px] ring-1 ${
                  selT === l.id ? "bg-lime-300 text-zinc-950 ring-lime-300" : "bg-white/5 text-zinc-300 ring-white/10"
                }`}
              >
                {l.behind ? "⬇ " : ""}
                {l.text.split("\n")[0] || "…"}
              </button>
            ))}
          </div>
        )}
        {t && (
          <div className="space-y-3 rounded-xl bg-black/25 p-3 ring-1 ring-white/5">
            <textarea
              value={t.text}
              rows={2}
              onChange={(e) => setText((l) => { l.text = e.target.value; })}
              className="w-full resize-none rounded-lg bg-zinc-900 px-2 py-1.5 text-sm text-white ring-1 ring-white/10"
              aria-label="Text"
            />
            <div className="grid grid-cols-2 gap-2">
              <select value={t.font} onChange={(e) => setText((l) => { l.font = e.target.value; })} className={selectCls} aria-label="Font">
                {FONTS.map((f) => <option key={f.label}>{f.label}</option>)}
              </select>
              <select value={t.anim} onChange={(e) => setText((l) => { l.anim = e.target.value as TextAnim; })} className={selectCls} aria-label="Animation">
                {TEXT_ANIMS.map((a) => <option key={a} value={a}>{a === "none" ? "No animation" : `Anim: ${a}`}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-zinc-400">
              <label className="flex items-center gap-1.5">Fill <input type="color" value={t.color} onChange={(e) => setText((l) => { l.color = e.target.value; })} className="h-6 w-8 rounded border border-white/10 bg-transparent" /></label>
              <label className="flex items-center gap-1.5">Outline <input type="color" value={t.stroke} onChange={(e) => setText((l) => { l.stroke = e.target.value; })} className="h-6 w-8 rounded border border-white/10 bg-transparent" /></label>
            </div>
            <Slider label="Size" value={t.size} min={2} max={40} step={0.5} format={(v) => `${v}%`} onChange={(v) => setText((l) => { l.size = v; })} />
            <Slider label="Outline width" value={t.strokeWidth} min={0} max={20} step={0.5} format={(v) => `${v}`} onChange={(v) => setText((l) => { l.strokeWidth = v; })} />
            <Slider label="Position X" value={t.x} min={0} max={1} onChange={(v) => setText((l) => { l.x = v; })} />
            <Slider label="Position Y" value={t.y} min={0} max={1} onChange={(v) => setText((l) => { l.y = v; })} />
            <Slider label="Rotation" value={t.rotation} min={-45} max={45} step={1} format={(v) => `${v}°`} onChange={(v) => setText((l) => { l.rotation = v; })} />
            <Toggle label="Place behind subject" hint="Text hides behind you – the viral depth look" checked={t.behind} onChange={(v) => setText((l) => { l.behind = v; })} />
            <Toggle label="Drop shadow" checked={t.shadow} onChange={(v) => setText((l) => { l.shadow = v; })} />
            <Slider label="Appears at" value={t.start} min={0} max={dur} step={0.1} format={(v) => `${v.toFixed(1)}s`} onChange={(v) => setText((l) => { l.start = v; })} />
            <Slider label="Disappears at" value={t.end} min={0} max={dur} step={0.1} format={(v) => (v === 0 ? "end" : `${v.toFixed(1)}s`)} onChange={(v) => setText((l) => { l.end = v; })} />
            <Button
              variant="danger"
              className="w-full"
              onClick={() => { update((d) => { d.texts = d.texts.filter((x) => x.id !== t.id); }); setSelT(null); }}
            >
              Delete text
            </Button>
          </div>
        )}
      </Section>

      <Section title="Stickers & emoji">
        <div className="grid grid-cols-8 gap-1">
          {STICKER_EMOJIS.map((e) => (
            <button key={e} onClick={() => addSticker(e)} className="rounded-md py-1 text-xl transition hover:scale-125 hover:bg-white/10">
              {e}
            </button>
          ))}
        </div>
        {s.stickers.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {s.stickers.map((l) => (
              <button
                key={l.id}
                onClick={() => setSelS(l.id)}
                className={`rounded-full px-2.5 py-1 text-base ring-1 ${selS === l.id ? "bg-lime-300/30 ring-lime-300" : "bg-white/5 ring-white/10"}`}
              >
                {l.emoji}
              </button>
            ))}
          </div>
        )}
        {st && (
          <div className="space-y-3 rounded-xl bg-black/25 p-3 ring-1 ring-white/5">
            <select value={st.anim} onChange={(e) => setSticker((l) => { l.anim = e.target.value as StickerAnim; })} className={selectCls} aria-label="Sticker animation">
              {STICKER_ANIMS.map((a) => <option key={a} value={a}>{a === "none" ? "No animation" : `Anim: ${a}`}</option>)}
            </select>
            <Slider label="Size" value={st.size} min={3} max={40} step={0.5} format={(v) => `${v}%`} onChange={(v) => setSticker((l) => { l.size = v; })} />
            <Slider label="Position X" value={st.x} min={0} max={1} onChange={(v) => setSticker((l) => { l.x = v; })} />
            <Slider label="Position Y" value={st.y} min={0} max={1} onChange={(v) => setSticker((l) => { l.y = v; })} />
            <Slider label="Rotation" value={st.rotation} min={-180} max={180} step={1} format={(v) => `${v}°`} onChange={(v) => setSticker((l) => { l.rotation = v; })} />
            <Toggle label="Place behind subject" checked={st.behind} onChange={(v) => setSticker((l) => { l.behind = v; })} />
            <Button
              variant="danger"
              className="w-full"
              onClick={() => { update((d) => { d.stickers = d.stickers.filter((x) => x.id !== st.id); }); setSelS(null); }}
            >
              Delete sticker
            </Button>
          </div>
        )}
      </Section>
    </div>
  );
}

export function AudioPanel({ s, update, ctl }: PanelProps) {
  return (
    <div>
      <Section title="Video sound">
        <Slider label="Original audio volume" value={s.audio.fgVolume} min={0} max={1.5} format={pct} onChange={(v) => update((d) => { d.audio.fgVolume = v; })} />
      </Section>
      <Section title="Music track">
        <label className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-white/20 bg-white/[0.03] px-4 py-5 text-center hover:border-lime-300/70">
          <span className="text-2xl">🎵</span>
          <span className="text-xs font-semibold text-zinc-100">{ctl.musicName ?? "Add a song / sound"}</span>
          <span className="text-[10px] text-zinc-500">MP3, WAV, M4A · mixed into your export</span>
          <input
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) ctl.loadMusic(f);
              e.target.value = "";
            }}
          />
        </label>
        {ctl.musicName && (
          <>
            <Slider label="Music volume" value={s.audio.musicVolume} min={0} max={1.5} format={pct} onChange={(v) => update((d) => { d.audio.musicVolume = v; })} />
            <Button variant="danger" className="w-full" onClick={ctl.clearMusic}>Remove music</Button>
          </>
        )}
        <p className="text-[10px] text-zinc-500">Music starts at the beginning of your trimmed clip. Match the BPM under Effects → Beat sync.</p>
      </Section>
    </div>
  );
}
