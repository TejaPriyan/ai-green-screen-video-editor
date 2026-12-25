"use client";

import { useRef } from "react";
import { getScene, SCENES } from "@/lib/scenes";
import { rgbToHex, hexToRgb } from "@/lib/types";
import { Button, Section, Segmented, Slider, Toggle } from "../ui";
import { SceneThumb } from "../TemplateCard";
import type { PanelProps } from "./ctl";

function FileDrop({
  accept,
  multiple,
  onFiles,
  icon,
  title,
  sub,
}: {
  accept: string;
  multiple?: boolean;
  onFiles: (f: File[]) => void;
  icon: string;
  title: string;
  sub: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onFiles(files);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => ref.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const files = Array.from(e.dataTransfer.files);
          if (files.length) onFiles(files);
        }}
        className="group flex w-full flex-col items-center gap-1 rounded-xl border border-dashed border-white/20 bg-white/[0.03] px-4 py-5 text-center transition hover:border-lime-300/70 hover:bg-lime-300/5"
      >
        <span className="text-2xl transition group-hover:scale-110">{icon}</span>
        <span className="text-xs font-semibold text-zinc-100">{title}</span>
        <span className="text-[10px] text-zinc-500">{sub}</span>
      </button>
    </>
  );
}

export function MediaPanel({ s, update, ctl }: PanelProps) {
  const dur = ctl.duration || 1;
  const tEnd = ctl.trim[1] > 0 ? ctl.trim[1] : dur;
  return (
    <div>
      <Section title="1 · Green / blue screen video">
        <FileDrop
          accept="video/*"
          onFiles={(f) => ctl.loadFg(f[0])}
          icon="🎬"
          title={ctl.fg?.kind === "video" ? "Replace screen video" : "Upload your green / blue screen video"}
          sub="MP4, MOV, WebM · screen color is detected automatically"
        />
        <div className="rounded-lg bg-black/30 p-2.5 text-xs text-zinc-300">
          <p className="truncate font-medium text-white">{ctl.fg?.name ?? "No video"}</p>
          {ctl.fg && (
            <p className="mt-0.5 text-[11px] text-zinc-500">
              {ctl.fg.kind === "demo" ? "Built-in demo – try templates right away" : `${ctl.fg.w}×${ctl.fg.h} · ${ctl.fg.duration.toFixed(1)}s`}
            </p>
          )}
          {ctl.detectMsg && <p className="mt-1.5 text-[11px] text-lime-300">{ctl.detectMsg}</p>}
        </div>
        <div className="flex gap-2">
          <Button onClick={ctl.autoDetect} className="flex-1">🎯 Auto-detect screen</Button>
          {ctl.fg?.kind === "video" && <Button onClick={ctl.useDemo}>Demo</Button>}
        </div>
      </Section>

      <Section title="2 · Backdrop photos & videos">
        <FileDrop
          accept="image/*,video/*"
          multiple
          onFiles={ctl.addBg}
          icon="🖼️"
          title="Add photos or videos"
          sub="They appear BEHIND your subject · add several for a slideshow"
        />
        {ctl.bgItems.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {ctl.bgItems.map((b) => (
              <div
                key={b.id}
                className={`group relative aspect-square overflow-hidden rounded-lg ring-2 transition ${
                  ctl.activeBgId === b.id && s.bg.kind === "media" ? "ring-lime-300" : "ring-transparent hover:ring-white/30"
                }`}
              >
                <button className="absolute inset-0" onClick={() => ctl.selectBg(b.id)} aria-label={`Use ${b.name}`}>
                  {b.kind === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.url} alt={b.name} className="h-full w-full object-cover" />
                  ) : (
                    <video src={b.url} muted preload="metadata" className="h-full w-full object-cover" />
                  )}
                </button>
                <span className="pointer-events-none absolute bottom-0.5 left-0.5 rounded bg-black/70 px-1 text-[9px]">
                  {b.kind === "video" ? "▶ video" : "photo"}
                </span>
                <button
                  onClick={() => ctl.removeBg(b.id)}
                  className="absolute right-0.5 top-0.5 hidden h-5 w-5 rounded-full bg-black/80 text-[10px] text-white group-hover:block"
                  aria-label="Remove"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
        {ctl.bgItems.length > 1 && (
          <Slider
            label="Slideshow – switch every"
            value={s.bg.cycle}
            min={0}
            max={10}
            step={0.5}
            format={(v) => (v === 0 ? "off" : `${v}s`)}
            onChange={(v) => update((d) => { d.bg.cycle = v; d.bg.kind = "media"; })}
          />
        )}
      </Section>

      <Section title="3 · Clip trim & speed">
        <Slider
          label="Start"
          value={ctl.trim[0]}
          min={0}
          max={Math.max(0.1, tEnd - 0.2)}
          step={0.05}
          format={(v) => `${v.toFixed(1)}s`}
          onChange={(v) => ctl.setTrim([v, ctl.trim[1]])}
        />
        <Slider
          label="End"
          value={tEnd}
          min={Math.min(dur, ctl.trim[0] + 0.2)}
          max={dur}
          step={0.05}
          format={(v) => `${v.toFixed(1)}s`}
          onChange={(v) => ctl.setTrim([ctl.trim[0], v >= dur - 0.02 ? 0 : v])}
        />
        <Slider
          label="Playback speed"
          value={s.fg.speed}
          min={0.25}
          max={2}
          step={0.05}
          format={(v) => `${v.toFixed(2)}×`}
          onChange={(v) => update((d) => { d.fg.speed = v; })}
        />
      </Section>
    </div>
  );
}

export function KeyPanel({ s, update, ctl }: PanelProps) {
  const k = s.key;
  return (
    <div>
      <Section title="Screen detection">
        <Button variant="primary" onClick={ctl.autoDetect} className="w-full py-2.5">🎯 Auto-detect &amp; tune</Button>
        {ctl.detectMsg && <p className="text-[11px] text-lime-300">{ctl.detectMsg}</p>}
        <Toggle label="Chroma key enabled" checked={k.enabled} onChange={(v) => update((d) => { d.key.enabled = v; })} />
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={rgbToHex(k.color)}
            onChange={(e) => update((d) => { d.key.color = hexToRgb(e.target.value); })}
            className="h-9 w-12 cursor-pointer rounded-md border border-white/10 bg-transparent"
            aria-label="Key color"
          />
          <code className="flex-1 rounded-md bg-black/30 px-2 py-2 text-[11px] text-zinc-300">{rgbToHex(k.color)}</code>
          <Button variant={ctl.picking ? "primary" : "ghost"} onClick={() => ctl.setPicking(!ctl.picking)}>
            💧 Pick
          </Button>
        </div>
        <div className="flex gap-2">
          <Button className="flex-1" onClick={() => update((d) => { d.key.color = [0, 177, 64]; })}>🟢 Green</Button>
          <Button className="flex-1" onClick={() => update((d) => { d.key.color = [0, 71, 187]; })}>🔵 Blue</Button>
        </div>
        <p className="text-[10px] text-zinc-500">Tip: switch to the <b>Matte</b> view under the preview – the subject should be pure white, the backdrop pure black.</p>
      </Section>

      <Section title="Edge quality">
        <Slider label="Similarity (what gets removed)" value={k.similarity} min={0.02} max={0.5} onChange={(v) => update((d) => { d.key.similarity = v; })} />
        <Slider label="Smoothness (edge softness)" value={k.smoothness} min={0} max={0.4} onChange={(v) => update((d) => { d.key.smoothness = v; })} />
        <Slider label="Spill removal (green fringe)" value={k.spill} min={0} max={1} onChange={(v) => update((d) => { d.key.spill = v; })} />
        <Slider label="Edge choke (shrink matte)" value={k.choke} min={0} max={0.8} onChange={(v) => update((d) => { d.key.choke = v; })} />
        <Slider label="Light wrap (blend backdrop light)" value={k.wrap} min={0} max={1} onChange={(v) => update((d) => { d.key.wrap = v; })} />
      </Section>

      <Section title="Garbage matte (crop)" right={<button className="text-[10px] text-zinc-500 hover:text-white" onClick={() => update((d) => { d.key.crop = { l: 0, r: 0, t: 0, b: 0 }; })}>reset</button>}>
        <p className="text-[10px] text-zinc-500">Cut away mics, lights or screen edges outside the green area.</p>
        {(["l", "r", "t", "b"] as const).map((side) => (
          <Slider
            key={side}
            label={{ l: "Left", r: "Right", t: "Top", b: "Bottom" }[side]}
            value={k.crop[side]}
            min={0}
            max={0.45}
            onChange={(v) => update((d) => { d.key.crop[side] = v; })}
          />
        ))}
      </Section>

      <Section title="Subject placement" right={<button className="text-[10px] text-zinc-500 hover:text-white" onClick={() => update((d) => { d.fg.scale = 1; d.fg.x = 0; d.fg.y = 0; })}>reset</button>}>
        <Segmented
          options={[{ value: "cover", label: "Fill frame" }, { value: "contain", label: "Fit inside" }]}
          value={s.fg.fit}
          onChange={(v) => update((d) => { d.fg.fit = v; })}
        />
        <Slider label="Size" value={s.fg.scale} min={0.2} max={3} onChange={(v) => update((d) => { d.fg.scale = v; })} />
        <Slider label="Position X" value={s.fg.x} min={-1} max={1} onChange={(v) => update((d) => { d.fg.x = v; })} />
        <Slider label="Position Y" value={s.fg.y} min={-1} max={1} onChange={(v) => update((d) => { d.fg.y = v; })} />
        <Toggle label="Mirror subject" checked={s.fg.flip} onChange={(v) => update((d) => { d.fg.flip = v; })} />
      </Section>

      <Section title="Sticker outline & glow">
        <Slider label="Cutout outline" value={s.outline.width} min={0} max={16} step={0.5} format={(v) => `${v}px`} onChange={(v) => update((d) => { d.outline.width = v; })} />
        <Slider label="Rim glow" value={s.outline.glow} min={0} max={40} step={1} format={(v) => `${v}px`} onChange={(v) => update((d) => { d.outline.glow = v; })} />
        <div className="flex items-center gap-2">
          <input type="color" value={s.outline.color} onChange={(e) => update((d) => { d.outline.color = e.target.value; })} className="h-8 w-10 cursor-pointer rounded border border-white/10 bg-transparent" aria-label="Outline color" />
          <span className="text-xs text-zinc-400">Outline / glow color</span>
        </div>
      </Section>
    </div>
  );
}

export function BackgroundPanel({ s, update, ctl }: PanelProps) {
  const b = s.bg;
  return (
    <div>
      <Section title="Backdrop source">
        <Segmented
          options={[
            { value: "scene", label: "Animated" },
            { value: "media", label: "My media" },
            { value: "color", label: "Solid" },
          ]}
          value={b.kind}
          onChange={(v) => update((d) => { d.bg.kind = v; })}
        />
        {b.kind === "scene" && (
          <div className="grid grid-cols-3 gap-2">
            {SCENES.map((sc) => (
              <button
                key={sc.id}
                onClick={() => update((d) => { d.bg.sceneId = sc.id; })}
                className={`relative aspect-[9/14] overflow-hidden rounded-lg ring-2 transition ${b.sceneId === sc.id ? "ring-lime-300" : "ring-transparent hover:ring-white/30"}`}
                title={sc.name}
              >
                <SceneThumb sceneId={sc.id} />
                <span className="absolute inset-x-0 bottom-0 bg-black/60 px-1 py-0.5 text-center text-[9px] text-white">
                  {sc.emoji} {sc.name}
                </span>
              </button>
            ))}
          </div>
        )}
        {b.kind === "media" && (
          <>
            {ctl.bgItems.length === 0 ? (
              <FileDrop accept="image/*,video/*" multiple onFiles={ctl.addBg} icon="🖼️" title="Add a photo or video" sub="It will fill the area behind your subject" />
            ) : (
              <div className="grid grid-cols-4 gap-1.5">
                {ctl.bgItems.map((it) => (
                  <button
                    key={it.id}
                    onClick={() => ctl.selectBg(it.id)}
                    className={`aspect-square overflow-hidden rounded-md ring-2 ${ctl.activeBgId === it.id ? "ring-lime-300" : "ring-transparent"}`}
                  >
                    {it.kind === "image" ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={it.url} alt={it.name} className="h-full w-full object-cover" />
                    ) : (
                      <video src={it.url} muted preload="metadata" className="h-full w-full object-cover" />
                    )}
                  </button>
                ))}
              </div>
            )}
            <Segmented
              options={[{ value: "cover", label: "Fill" }, { value: "contain", label: "Fit + blur" }]}
              value={b.fit}
              onChange={(v) => update((d) => { d.bg.fit = v; })}
            />
            <Slider label="Zoom" value={b.zoom} min={1} max={3} onChange={(v) => update((d) => { d.bg.zoom = v; })} />
            <Slider label="Pan X" value={b.x} min={-1} max={1} onChange={(v) => update((d) => { d.bg.x = v; })} />
            <Slider label="Pan Y" value={b.y} min={-1} max={1} onChange={(v) => update((d) => { d.bg.y = v; })} />
            <Toggle label="Ken Burns slow zoom" hint="Cinematic drift on photos" checked={b.kenBurns} onChange={(v) => update((d) => { d.bg.kenBurns = v; })} />
            {ctl.bgItems.length > 1 && (
              <Slider
                label="Slideshow – switch every"
                value={b.cycle}
                min={0}
                max={10}
                step={0.5}
                format={(v) => (v === 0 ? "off" : `${v}s`)}
                onChange={(v) => update((d) => { d.bg.cycle = v; })}
              />
            )}
            <FileDrop accept="image/*,video/*" multiple onFiles={ctl.addBg} icon="➕" title="Add more" sub="photos or videos" />
          </>
        )}
        {b.kind === "color" && (
          <div className="flex items-center gap-3">
            <input type="color" value={b.color} onChange={(e) => update((d) => { d.bg.color = e.target.value; })} className="h-10 w-14 cursor-pointer rounded border border-white/10 bg-transparent" aria-label="Backdrop color" />
            <span className="text-xs text-zinc-400">{b.color}</span>
          </div>
        )}
        {b.kind === "scene" && <p className="text-[10px] text-zinc-500">Current: {getScene(b.sceneId).name}</p>}
      </Section>
      <Section title="Backdrop blur">
        <Slider label="Depth-of-field blur" value={b.blur} min={0} max={30} step={1} format={(v) => `${v}px`} onChange={(v) => update((d) => { d.bg.blur = v; })} />
        <p className="text-[10px] text-zinc-500">Blur the backdrop so your subject pops – like portrait mode.</p>
      </Section>
    </div>
  );
}
