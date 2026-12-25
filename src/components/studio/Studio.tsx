"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Engine, BgItem, FgInfo, UiState, ViewMode } from "@/lib/engine";
import { ASPECTS, DeepPartial, Settings, clone, defaultSettings } from "@/lib/types";
import { applyTemplate, getTemplate } from "@/lib/templates";
import type { PresetDTO } from "../CommunityLooks";
import { Segmented } from "../ui";
import type { Ctl, ExportState } from "./ctl";
import { BackgroundPanel, KeyPanel, MediaPanel } from "./panels1";
import { AudioPanel, EffectsPanel, LookPanel, TextPanel } from "./panels2";
import { ExportPanel, TemplatesPanel } from "./panels3";

const TOOLS = [
  { id: "media", icon: "📁", label: "Media" },
  { id: "key", icon: "🎯", label: "Key" },
  { id: "bg", icon: "🖼️", label: "Backdrop" },
  { id: "templates", icon: "✨", label: "Templates" },
  { id: "look", icon: "🎨", label: "Look" },
  { id: "fx", icon: "⚡", label: "Effects" },
  { id: "text", icon: "🔤", label: "Text" },
  { id: "audio", icon: "🎵", label: "Audio" },
  { id: "export", icon: "⬇️", label: "Export" },
] as const;
type ToolId = (typeof TOOLS)[number]["id"];

const fmtTime = (t: number) => {
  const m = Math.floor(t / 60);
  const s = Math.floor(t % 60);
  const d = Math.floor((t % 1) * 10);
  return `${m}:${String(s).padStart(2, "0")}.${d}`;
};

export default function Studio() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [glError, setGlError] = useState("");
  const [s, setS] = useState<Settings>(defaultSettings);
  const [tool, setTool] = useState<ToolId>("templates");
  const [ui, setUi] = useState<UiState>({ time: 0, playing: false, duration: 10 });
  const [fg, setFg] = useState<FgInfo | null>({ name: "Demo clip", w: 540, h: 960, duration: 10, kind: "demo" });
  const [bgItems, setBgItems] = useState<BgItem[]>([]);
  const [activeBgId, setActiveBgId] = useState<string | null>(null);
  const [musicName, setMusicName] = useState<string | null>(null);
  const [trim, setTrimState] = useState<[number, number]>([0, 0]);
  const [view, setViewState] = useState<ViewMode>("result");
  const [picking, setPicking] = useState(false);
  const [detectMsg, setDetectMsg] = useState("");
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");
  const [box, setBox] = useState({ w: 300, h: 500 });
  const [dragOver, setDragOver] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [exportState, setExportState] = useState<ExportState>({ running: false, progress: 0, url: null, ext: "", error: "" });
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const booted = useRef(false);

  const notify = useCallback((m: string) => {
    setToast(m);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3200);
  }, []);

  const update = useCallback((fn: (d: Settings) => void) => {
    setS((prev) => {
      const n = clone(prev);
      fn(n);
      return n;
    });
  }, []);

  // ---- engine lifecycle ----
  useEffect(() => {
    if (!canvasRef.current) return;
    let eng: Engine;
    try {
      eng = new Engine(canvasRef.current);
    } catch (e) {
      setGlError(e instanceof Error ? e.message : "WebGL failed to start");
      return;
    }
    eng.onUi = setUi;
    setEngine(eng);
    return () => {
      eng.destroy();
      setEngine(null);
    };
  }, []);

  useEffect(() => {
    engine?.setSettings(s);
  }, [engine, s]);

  useEffect(() => {
    if (engine) engine.view = view;
  }, [engine, view]);

  // ---- canvas sizing ----
  const asp = ASPECTS.find((a) => a.id === s.aspect) ?? ASPECTS[0];
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const calc = () => {
      const pad = 24;
      const aw = el.clientWidth - pad * 2;
      const ah = el.clientHeight - pad * 2;
      const ar = asp.w / asp.h;
      let w = aw;
      let h = w / ar;
      if (h > ah) {
        h = ah;
        w = h * ar;
      }
      setBox({ w: Math.max(80, Math.floor(w)), h: Math.max(80, Math.floor(h)) });
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    return () => ro.disconnect();
  }, [asp.w, asp.h]);

  // ---- actions ----
  const autoDetect = useCallback(() => {
    if (!engine) return;
    const r = engine.detect();
    if (!r) {
      setDetectMsg("Load a video first, then detect.");
      return;
    }
    if (r.type === "none") {
      setDetectMsg("No clear green/blue screen found – use the eyedropper on the backdrop.");
      return;
    }
    update((d) => {
      d.key.enabled = true;
      d.key.color = r.color;
      d.key.similarity = r.similarity;
      d.key.smoothness = r.smoothness;
    });
    setDetectMsg(`${r.type === "green" ? "🟢 Green" : "🔵 Blue"} screen detected · ${Math.round(Math.min(1, r.coverage) * 100)}% of frame · settings auto-tuned`);
  }, [engine, update]);

  const loadFg = useCallback(
    async (f: File) => {
      if (!engine) return;
      if (!f.type.startsWith("video")) {
        notify("Please choose a video file for the green screen clip.");
        return;
      }
      setBusy("Loading video…");
      try {
        const info = await engine.loadFg(f);
        setFg(info);
        setTrimState([0, 0]);
        setPicking(false);
        // run detection on the first frame
        const r = engine.detect();
        if (r && r.type !== "none") {
          update((d) => {
            d.key.enabled = true;
            d.key.color = r.color;
            d.key.similarity = r.similarity;
            d.key.smoothness = r.smoothness;
          });
          setDetectMsg(`${r.type === "green" ? "🟢 Green" : "🔵 Blue"} screen detected · ${Math.round(Math.min(1, r.coverage) * 100)}% of frame · settings auto-tuned`);
          notify(`${r.type === "green" ? "Green" : "Blue"} screen detected automatically ✔`);
        } else {
          setDetectMsg("No clear green/blue screen found – use the eyedropper on the backdrop.");
          notify("Couldn't find a clear screen. Try the eyedropper in the Key tab.");
        }
        const fit = info.w / info.h;
        const target = asp.w / asp.h;
        if (Math.abs(fit - target) > 0.2) {
          // keep full frame visible for odd aspect ratios
          update((d) => {
            d.fg.fit = "cover";
          });
        }
      } catch (e) {
        notify(e instanceof Error ? e.message : "Could not load video");
      }
      setBusy("");
    },
    [engine, notify, update, asp.w, asp.h],
  );

  const useDemo = useCallback(() => {
    if (!engine) return;
    engine.useDemo();
    setFg({ name: "Demo clip", w: 540, h: 960, duration: 10, kind: "demo" });
    setTrimState([0, 0]);
    setTimeout(() => autoDetect(), 50);
  }, [engine, autoDetect]);

  const addBg = useCallback(
    async (files: File[]) => {
      if (!engine) return;
      setBusy("Adding backdrop…");
      try {
        for (const f of files) {
          if (!f.type.startsWith("image") && !f.type.startsWith("video")) continue;
          await engine.addBg(f);
        }
        setBgItems([...engine.bgItems]);
        setActiveBgId(engine.activeBgId);
        update((d) => {
          d.bg.kind = "media";
        });
        notify("Backdrop added – it now sits behind your subject ✔");
      } catch (e) {
        notify(e instanceof Error ? e.message : "Could not add backdrop");
      }
      setBusy("");
    },
    [engine, notify, update],
  );

  const removeBg = useCallback(
    (id: string) => {
      if (!engine) return;
      engine.removeBg(id);
      setBgItems([...engine.bgItems]);
      setActiveBgId(engine.activeBgId);
    },
    [engine],
  );

  const selectBg = useCallback(
    (id: string) => {
      if (!engine) return;
      engine.activeBgId = id;
      setActiveBgId(id);
      update((d) => {
        d.bg.kind = "media";
        d.bg.cycle = 0;
      });
    },
    [engine, update],
  );

  const loadMusic = useCallback(
    async (f: File) => {
      if (!engine) return;
      setBusy("Loading audio…");
      try {
        await engine.loadMusic(f);
        setMusicName(f.name);
      } catch (e) {
        notify(e instanceof Error ? e.message : "Could not load audio");
      }
      setBusy("");
    },
    [engine, notify],
  );

  const clearMusic = useCallback(() => {
    engine?.clearMusic();
    setMusicName(null);
  }, [engine]);

  const setTrim = useCallback(
    (t: [number, number]) => {
      setTrimState(t);
      if (engine) {
        engine.trimStart = t[0];
        engine.trimEnd = t[1];
      }
    },
    [engine],
  );

  const applyTpl = useCallback(
    (patch: DeepPartial<Settings> | Settings, label?: string) => {
      setS((prev) => applyTemplate(prev, patch));
      if (label) notify(`Applied “${label}”`);
      if (patch.bg?.kind === "media" && !engine?.bgItems.length) {
        setTimeout(() => notify("Tip: add a photo or video in Media to use it as your backdrop"), 1600);
      }
    },
    [engine, notify],
  );

  const applyPreset = useCallback(
    (p: PresetDTO) => {
      applyTpl(p.settings, p.name);
      fetch(`/api/presets/${p.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "use" }),
      }).catch(() => {});
    },
    [applyTpl],
  );

  const startExport = useCallback(
    async (o: { fps: number; bitrate: number }) => {
      if (!engine) return;
      setExportState((e) => {
        if (e.url) URL.revokeObjectURL(e.url);
        return { running: true, progress: 0, url: null, ext: "", error: "" };
      });
      try {
        const { blob, ext } = await engine.export({
          ...o,
          onProgress: (p) => setExportState((e) => (e.running ? { ...e, progress: p } : e)),
        });
        setExportState({ running: false, progress: 1, url: URL.createObjectURL(blob), ext, error: "" });
      } catch (e) {
        const m = e instanceof Error ? e.message : "Export failed";
        setExportState({ running: false, progress: 0, url: null, ext: "", error: m === "cancelled" ? "" : m });
      }
    },
    [engine],
  );

  const cancelExport = useCallback(() => engine?.cancelExport(), [engine]);

  const snapshot = useCallback(async () => {
    const b = await engine?.snapshot();
    if (!b) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = "chromaforge-frame.png";
    a.click();
    notify("Frame saved as PNG");
  }, [engine, notify]);

  const publish = useCallback(
    async (d: { name: string; author: string; emoji: string; category: string }) => {
      try {
        const r = await fetch("/api/presets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...d, settings: s }),
        });
        const j = await r.json();
        if (!r.ok) {
          notify(j.error ?? "Could not publish");
          return false;
        }
        notify("Published to the community gallery 🎉");
        setRefreshKey((k) => k + 1);
        return true;
      } catch {
        notify("Network error while publishing");
        return false;
      }
    },
    [s, notify],
  );

  // ---- boot: demo detection + deep links (?template= / ?preset=) ----
  useEffect(() => {
    if (!engine || booted.current) return;
    booted.current = true;
    const q = new URLSearchParams(window.location.search);
    const tid = q.get("template");
    const pid = q.get("preset");
    if (tid) {
      const t = getTemplate(tid);
      if (t) applyTpl(t.patch, t.name);
    } else if (pid) {
      fetch(`/api/presets/${pid}`)
        .then((r) => r.json())
        .then((j) => j.preset && applyPreset(j.preset as PresetDTO))
        .catch(() => {});
    }
    setTimeout(() => {
      const r = engine.detect();
      if (r && r.type !== "none") {
        setDetectMsg("🟢 Demo screen detected · drop in your own video to replace it");
      }
    }, 100);
    engine.play();
  }, [engine, applyTpl, applyPreset]);

  // ---- keyboard ----
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        e.preventDefault();
        engine?.toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [engine]);

  // ---- canvas pointer ----
  const onCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!picking || !engine) return;
    const r = e.currentTarget.getBoundingClientRect();
    const c = engine.pickColor((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    if (c) {
      update((d) => {
        d.key.color = c;
        d.key.enabled = true;
      });
      setPicking(false);
      notify(`Picked rgb(${c.join(", ")})`);
    }
  };
  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (picking) return;
    drag.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drag.current) return;
    const dx = (e.clientX - drag.current.x) / box.w;
    const dy = (e.clientY - drag.current.y) / box.h;
    drag.current = { x: e.clientX, y: e.clientY };
    update((d) => {
      d.fg.x = Math.max(-1.5, Math.min(1.5, d.fg.x + dx * 2));
      d.fg.y = Math.max(-1.5, Math.min(1.5, d.fg.y + dy * 2));
    });
  };
  const onWheel = (e: React.WheelEvent) => {
    update((d) => {
      d.fg.scale = Math.max(0.2, Math.min(4, d.fg.scale * (e.deltaY < 0 ? 1.05 : 0.95)));
    });
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    const vids = files.filter((f) => f.type.startsWith("video"));
    const imgs = files.filter((f) => f.type.startsWith("image"));
    if (vids.length && fg?.kind === "demo") {
      loadFg(vids[0]);
      const rest = [...vids.slice(1), ...imgs];
      if (rest.length) addBg(rest);
    } else if (files.length) {
      addBg([...vids, ...imgs]);
    }
  };

  const ctl: Ctl = {
    engine,
    fg,
    busy,
    loadFg,
    useDemo,
    bgItems,
    activeBgId,
    addBg,
    removeBg,
    selectBg,
    musicName,
    loadMusic,
    clearMusic,
    autoDetect,
    detectMsg,
    picking,
    setPicking,
    trim,
    setTrim,
    duration: ui.duration,
    view,
    setView: setViewState,
    notify,
    applyTpl,
    applyPreset,
    exportState,
    startExport,
    cancelExport,
    snapshot,
    publish,
    refreshKey,
  };

  const panelProps = { s, update, ctl };
  const dur = ui.duration || 1;
  const tStart = trim[0];
  const tEnd = trim[1] > 0 ? trim[1] : dur;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-zinc-950 text-zinc-100">
      {/* header */}
      <header className="flex shrink-0 items-center gap-3 border-b border-white/5 bg-zinc-950/80 px-3 py-2 backdrop-blur">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-lime-300 to-cyan-300 text-sm font-black text-zinc-950">C</span>
          <span className="hidden text-sm font-bold tracking-tight sm:block">
            Chroma<span className="text-lime-300">Forge</span>
          </span>
        </Link>
        <div className="mx-auto flex gap-1 overflow-x-auto">
          {ASPECTS.map((a) => (
            <button
              key={a.id}
              onClick={() => update((d) => { d.aspect = a.id; })}
              className={`whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-medium transition ${
                s.aspect === a.id ? "bg-lime-300 text-zinc-950" : "bg-white/5 text-zinc-300 hover:bg-white/10"
              }`}
              title={a.label}
            >
              {a.id}
              <span className="ml-1 hidden opacity-60 md:inline">{a.label}</span>
            </button>
          ))}
        </div>
        <button
          onClick={() => setTool("export")}
          className="rounded-lg bg-gradient-to-r from-lime-300 via-emerald-300 to-cyan-300 px-4 py-1.5 text-xs font-bold text-zinc-950 hover:brightness-110"
        >
          Export ⬇
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* tool rail */}
        <nav className="order-2 flex shrink-0 gap-1 overflow-x-auto border-t border-white/5 bg-zinc-950 p-1.5 lg:order-1 lg:w-[74px] lg:flex-col lg:overflow-y-auto lg:border-r lg:border-t-0">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTool(t.id)}
              className={`flex min-w-[58px] flex-col items-center gap-0.5 rounded-xl px-2 py-2 text-[10px] font-medium transition lg:min-w-0 ${
                tool === t.id ? "bg-lime-300/15 text-lime-300 ring-1 ring-lime-300/40" : "text-zinc-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span className="text-lg leading-none">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </nav>

        {/* panel */}
        <aside className="order-3 h-[38vh] shrink-0 overflow-y-auto border-t border-white/5 bg-zinc-900/60 lg:order-2 lg:h-auto lg:w-[340px] lg:border-r lg:border-t-0">
          {tool === "media" && <MediaPanel {...panelProps} />}
          {tool === "key" && <KeyPanel {...panelProps} />}
          {tool === "bg" && <BackgroundPanel {...panelProps} />}
          {tool === "templates" && <TemplatesPanel {...panelProps} />}
          {tool === "look" && <LookPanel {...panelProps} />}
          {tool === "fx" && <EffectsPanel {...panelProps} />}
          {tool === "text" && <TextPanel {...panelProps} />}
          {tool === "audio" && <AudioPanel {...panelProps} />}
          {tool === "export" && <ExportPanel {...panelProps} />}
        </aside>

        {/* preview */}
        <main className="order-1 flex h-[46vh] min-h-0 flex-col lg:order-3 lg:h-auto lg:flex-1">
          <div
            ref={stageRef}
            className="relative min-h-0 flex-1 bg-[radial-gradient(circle_at_50%_30%,#1b1f2a,#09090b_70%)]"
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative shadow-[0_20px_80px_rgba(0,0,0,0.6)] ring-1 ring-white/10" style={{ width: box.w, height: box.h }}>
                <canvas
                  ref={canvasRef}
                  width={asp.w}
                  height={asp.h}
                  style={{ width: box.w, height: box.h, cursor: picking ? "crosshair" : "grab", touchAction: "none" }}
                  className="block bg-black"
                  onClick={onCanvasClick}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={() => (drag.current = null)}
                  onWheel={onWheel}
                />
                {picking && (
                  <div className="pointer-events-none absolute inset-x-0 top-2 mx-auto w-fit rounded-full bg-black/70 px-3 py-1 text-[11px] text-lime-300">
                    💧 Click on the green/blue backdrop
                  </div>
                )}
                {view !== "result" && (
                  <div className="pointer-events-none absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] uppercase tracking-wider text-white">
                    {view === "matte" ? "Matte view" : "Original"}
                  </div>
                )}
              </div>
            </div>

            {glError && (
              <div className="absolute inset-0 grid place-items-center bg-zinc-950/90 p-6 text-center text-sm text-red-300">
                {glError}. ChromaForge needs WebGL – try an up-to-date Chrome, Edge, Firefox or Safari.
              </div>
            )}
            {fg?.kind === "demo" && !glError && (
              <button
                onClick={() => setTool("media")}
                className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/70 px-4 py-1.5 text-[11px] text-zinc-200 ring-1 ring-white/15 backdrop-blur hover:bg-black/80"
              >
                🎬 Demo clip playing — <span className="text-lime-300">drop your green screen video here</span>
              </button>
            )}
            {dragOver && (
              <div className="absolute inset-3 grid place-items-center rounded-2xl border-2 border-dashed border-lime-300 bg-lime-300/10 text-lg font-semibold text-lime-200">
                Drop video / photos
              </div>
            )}
            {busy && (
              <div className="absolute right-3 top-3 rounded-full bg-black/70 px-3 py-1 text-[11px] text-lime-300">{busy}</div>
            )}
            {exportState.running && (
              <div className="absolute inset-x-6 top-3 rounded-xl bg-black/80 p-3 text-xs ring-1 ring-lime-300/30">
                <div className="mb-1.5 flex justify-between">
                  <span>🔴 Recording… keep this tab open</span>
                  <span className="text-lime-300">{Math.round(exportState.progress * 100)}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full bg-gradient-to-r from-lime-300 to-cyan-300" style={{ width: `${exportState.progress * 100}%` }} />
                </div>
              </div>
            )}
          </div>

          {/* transport */}
          <div className="shrink-0 space-y-2 border-t border-white/5 bg-zinc-950 px-4 py-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => engine?.toggle()}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-lime-300 text-zinc-950 hover:brightness-110"
                aria-label={ui.playing ? "Pause" : "Play"}
              >
                {ui.playing ? "❚❚" : "▶"}
              </button>
              <div className="relative flex-1">
                <div className="pointer-events-none absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-white/10">
                  <div
                    className="absolute h-full rounded-full bg-lime-300/30"
                    style={{ left: `${(tStart / dur) * 100}%`, width: `${((tEnd - tStart) / dur) * 100}%` }}
                  />
                  <div className="absolute h-full rounded-full bg-lime-300" style={{ left: `${(tStart / dur) * 100}%`, width: `${Math.max(0, ((ui.time - tStart) / dur) * 100)}%` }} />
                </div>
                <input
                  type="range"
                  min={0}
                  max={dur}
                  step={0.01}
                  value={Math.min(ui.time, dur)}
                  onChange={(e) => engine?.seek(parseFloat(e.target.value))}
                  className="cf-scrub relative w-full"
                  aria-label="Timeline"
                />
              </div>
              <span className="w-[92px] shrink-0 text-right text-[11px] tabular-nums text-zinc-400">
                {fmtTime(ui.time)} / {fmtTime(dur)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="w-[240px] max-w-full">
                <Segmented
                  options={[
                    { value: "result", label: "Result" },
                    { value: "matte", label: "Matte" },
                    { value: "original", label: "Original" },
                  ]}
                  value={view}
                  onChange={setViewState}
                />
              </div>
              <p className="hidden text-[10px] text-zinc-500 md:block">Drag preview to move subject · scroll to resize · Space = play</p>
              <button onClick={snapshot} className="rounded-lg bg-white/5 px-3 py-1.5 text-[11px] text-zinc-300 ring-1 ring-white/10 hover:bg-white/10">
                📷 Frame
              </button>
            </div>
          </div>
        </main>
      </div>

      {toast && (
        <div className="pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full bg-zinc-100 px-4 py-2 text-xs font-medium text-zinc-900 shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
