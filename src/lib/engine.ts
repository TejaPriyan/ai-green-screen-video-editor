import { GLKeyer } from "./gl";
import { getScene } from "./scenes";
import { drawParticles, drawStickers, drawTexts } from "./overlays";
import { detectKey, DetectResult } from "./detect";
import { ASPECTS, Settings, defaultSettings, hexToRgb, uid } from "./types";

export interface BgItem {
  id: string;
  name: string;
  kind: "image" | "video";
  url: string;
  el: HTMLImageElement | HTMLVideoElement;
}

export interface FgInfo {
  name: string;
  w: number;
  h: number;
  duration: number;
  kind: "video" | "demo";
}

export type ViewMode = "result" | "matte" | "original";

export interface UiState {
  time: number;
  playing: boolean;
  duration: number;
}

const DEMO_DURATION = 10;

type WebkitWindow = Window & typeof globalThis & { webkitAudioContext?: typeof AudioContext };

export class Engine {
  display: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private gl: GLKeyer;
  private bgCanvas = document.createElement("canvas");
  private bgCtx: CanvasRenderingContext2D;
  private tmpCanvas = document.createElement("canvas");
  private tmpCtx: CanvasRenderingContext2D;
  private demoCanvas = document.createElement("canvas");
  private demoCtx: CanvasRenderingContext2D;
  private pickCanvas = document.createElement("canvas");

  settings: Settings = defaultSettings();
  view: ViewMode = "result";

  fgVideo = document.createElement("video");
  fgKind: "video" | "demo" = "demo";
  private fgUrl: string | null = null;
  private demoT = 0;
  private demoPlaying = false;

  bgItems: BgItem[] = [];
  activeBgId: string | null = null;

  private musicEl = document.createElement("audio");
  hasMusic = false;
  private musicUrl: string | null = null;

  trimStart = 0;
  trimEnd = 0;

  private audioCtx: AudioContext | null = null;
  private fgGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private audioDest: MediaStreamAudioDestinationNode | null = null;

  private raf = 0;
  private startWall = performance.now();
  private lastTick = performance.now();
  private lastUi = 0;
  onUi?: (s: UiState) => void;

  exporting = false;
  private recorder: MediaRecorder | null = null;
  private exportProgress?: (p: number) => void;
  private exportCancelled = false;

  constructor(display: HTMLCanvasElement) {
    this.display = display;
    this.ctx = display.getContext("2d")!;
    this.gl = new GLKeyer();
    this.bgCtx = this.bgCanvas.getContext("2d")!;
    this.tmpCtx = this.tmpCanvas.getContext("2d")!;
    this.demoCanvas.width = 540;
    this.demoCanvas.height = 960;
    this.demoCtx = this.demoCanvas.getContext("2d")!;
    this.fgVideo.playsInline = true;
    this.fgVideo.preload = "auto";
    this.fgVideo.addEventListener("ended", () => this.onFgEnded());
    this.musicEl.preload = "auto";
    this.tick = this.tick.bind(this);
    this.raf = requestAnimationFrame(this.tick);
  }

  // ---------- getters ----------
  get duration() {
    if (this.fgKind === "demo") return DEMO_DURATION;
    const d = this.fgVideo.duration;
    return Number.isFinite(d) ? d : 0;
  }
  get time() {
    return this.fgKind === "demo" ? this.demoT : this.fgVideo.currentTime;
  }
  get playing() {
    return this.fgKind === "demo" ? this.demoPlaying : !this.fgVideo.paused && !this.fgVideo.ended;
  }
  get start() {
    return Math.min(this.trimStart, Math.max(0, this.duration - 0.1));
  }
  get end() {
    const d = this.duration;
    return this.trimEnd > 0 ? Math.min(this.trimEnd, d) : d;
  }

  // ---------- settings ----------
  setSettings(s: Settings) {
    this.settings = s;
    this.fgVideo.playbackRate = s.fg.speed;
    if (this.fgGain) this.fgGain.gain.value = s.audio.fgVolume;
    if (this.musicGain) this.musicGain.gain.value = s.audio.musicVolume;
  }

  // ---------- media loading ----------
  async loadFg(file: File): Promise<FgInfo> {
    this.pause();
    if (this.fgUrl) URL.revokeObjectURL(this.fgUrl);
    this.fgUrl = URL.createObjectURL(file);
    const v = this.fgVideo;
    await new Promise<void>((resolve, reject) => {
      const ok = () => { cleanup(); resolve(); };
      const bad = () => { cleanup(); reject(new Error("This video format can't be played by your browser. Try MP4 (H.264) or WebM.")); };
      const cleanup = () => { v.removeEventListener("loadeddata", ok); v.removeEventListener("error", bad); };
      v.addEventListener("loadeddata", ok);
      v.addEventListener("error", bad);
      v.src = this.fgUrl!;
      v.load();
    });
    this.fgKind = "video";
    this.trimStart = 0;
    this.trimEnd = 0;
    v.playbackRate = this.settings.fg.speed;
    await this.seekAsync(Math.min(0.15, (v.duration || 1) / 3));
    this.emit();
    return { name: file.name, w: v.videoWidth, h: v.videoHeight, duration: v.duration, kind: "video" };
  }

  useDemo() {
    this.pause();
    this.fgKind = "demo";
    this.demoT = 1.2;
    this.trimStart = 0;
    this.trimEnd = 0;
    this.emit();
  }

  private seekAsync(t: number) {
    return new Promise<void>((resolve) => {
      const v = this.fgVideo;
      const done = () => { v.removeEventListener("seeked", done); resolve(); };
      v.addEventListener("seeked", done);
      v.currentTime = t;
      setTimeout(done, 1200);
    });
  }

  async addBg(file: File): Promise<BgItem> {
    const url = URL.createObjectURL(file);
    const isVideo = file.type.startsWith("video");
    let el: HTMLImageElement | HTMLVideoElement;
    if (isVideo) {
      const v = document.createElement("video");
      v.muted = true;
      v.loop = true;
      v.playsInline = true;
      v.preload = "auto";
      await new Promise<void>((res, rej) => {
        v.onloadeddata = () => res();
        v.onerror = () => rej(new Error("Could not load that background video"));
        v.src = url;
        v.load();
      });
      el = v;
    } else {
      const img = new Image();
      await new Promise<void>((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej(new Error("Could not load that background image"));
        img.src = url;
      });
      el = img;
    }
    const item: BgItem = { id: uid(), name: file.name, kind: isVideo ? "video" : "image", url, el };
    this.bgItems.push(item);
    this.activeBgId = item.id;
    return item;
  }

  removeBg(id: string) {
    const i = this.bgItems.findIndex((b) => b.id === id);
    if (i < 0) return;
    const [it] = this.bgItems.splice(i, 1);
    if (it.kind === "video") (it.el as HTMLVideoElement).pause();
    URL.revokeObjectURL(it.url);
    if (this.activeBgId === id) this.activeBgId = this.bgItems[0]?.id ?? null;
  }

  async loadMusic(file: File) {
    if (this.musicUrl) URL.revokeObjectURL(this.musicUrl);
    this.musicUrl = URL.createObjectURL(file);
    this.musicEl.src = this.musicUrl;
    await new Promise<void>((res, rej) => {
      this.musicEl.onloadeddata = () => res();
      this.musicEl.onerror = () => rej(new Error("Could not load that audio file"));
      this.musicEl.load();
    });
    this.hasMusic = true;
    this.ensureAudio();
  }

  clearMusic() {
    this.musicEl.pause();
    this.musicEl.removeAttribute("src");
    this.musicEl.load();
    if (this.musicUrl) URL.revokeObjectURL(this.musicUrl);
    this.musicUrl = null;
    this.hasMusic = false;
  }

  // ---------- audio graph ----------
  private ensureAudio() {
    if (this.audioCtx) return;
    const AC = window.AudioContext || (window as WebkitWindow).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const dest = ctx.createMediaStreamDestination();
    const fgGain = ctx.createGain();
    const musicGain = ctx.createGain();
    const fgSrc = ctx.createMediaElementSource(this.fgVideo);
    const musicSrc = ctx.createMediaElementSource(this.musicEl);
    fgSrc.connect(fgGain);
    musicSrc.connect(musicGain);
    [fgGain, musicGain].forEach((g) => {
      g.connect(ctx.destination);
      g.connect(dest);
    });
    fgGain.gain.value = this.settings.audio.fgVolume;
    musicGain.gain.value = this.settings.audio.musicVolume;
    this.audioCtx = ctx;
    this.audioDest = dest;
    this.fgGain = fgGain;
    this.musicGain = musicGain;
  }

  // ---------- transport ----------
  play() {
    this.ensureAudio();
    this.audioCtx?.resume().catch(() => {});
    if (this.time >= this.end - 0.06 || this.time < this.start) this.seek(this.start);
    if (this.fgKind === "demo") this.demoPlaying = true;
    else this.fgVideo.play().catch(() => {});
    this.syncMusic(true);
    this.emit();
  }

  pause() {
    if (this.fgKind === "demo") this.demoPlaying = false;
    else this.fgVideo.pause();
    this.musicEl.pause();
    this.bgItems.forEach((b) => b.kind === "video" && (b.el as HTMLVideoElement).pause());
    this.emit();
  }

  toggle() {
    if (this.playing) this.pause();
    else this.play();
  }

  seek(t: number) {
    const tt = Math.max(0, Math.min(t, this.duration || 0));
    if (this.fgKind === "demo") this.demoT = tt;
    else this.fgVideo.currentTime = tt;
    if (this.playing) this.syncMusic(true);
    this.emit();
  }

  private syncMusic(play: boolean) {
    if (!this.hasMusic) return;
    const off = Math.max(0, this.time - this.start);
    try {
      this.musicEl.currentTime = Math.min(off, this.musicEl.duration || off);
    } catch {
      /* ignore */
    }
    if (play) this.musicEl.play().catch(() => {});
  }

  private onFgEnded() {
    if (this.exporting) {
      this.finishExport();
      return;
    }
    this.fgVideo.currentTime = this.start;
    this.fgVideo.play().catch(() => {});
    this.syncMusic(true);
  }

  private emit() {
    this.onUi?.({ time: this.time, playing: this.playing, duration: this.duration });
  }

  // ---------- analysis ----------
  private frameSource(): { src: CanvasImageSource; w: number; h: number } | null {
    if (this.fgKind === "demo") return { src: this.demoCanvas, w: this.demoCanvas.width, h: this.demoCanvas.height };
    const v = this.fgVideo;
    if (v.readyState < 2 || !v.videoWidth) return null;
    return { src: v, w: v.videoWidth, h: v.videoHeight };
  }

  detect(): DetectResult | null {
    if (this.fgKind === "demo") this.drawDemo(this.demoT);
    const f = this.frameSource();
    if (!f) return null;
    return detectKey(f.src, f.w, f.h);
  }

  /** Eyedropper – x,y are 0..1 positions on the preview (top-left origin). */
  pickColor(x: number, y: number): [number, number, number] | null {
    const f = this.frameSource();
    if (!f) return null;
    const s = this.settings;
    const { w, h } = this.size();
    const frac = this.fgFrac(f.w / f.h, w / h);
    let px = x - 0.5 - s.fg.x * 0.5;
    let py = 1 - y - 0.5 + s.fg.y * 0.5;
    px /= frac[0] * s.fg.scale;
    py /= frac[1] * s.fg.scale;
    if (s.fg.flip) px = -px;
    const fx = px + 0.5;
    const fy = 1 - (py + 0.5);
    if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return null;
    const cw = 320;
    const ch = Math.round((cw * f.h) / f.w);
    this.pickCanvas.width = cw;
    this.pickCanvas.height = ch;
    const pctx = this.pickCanvas.getContext("2d", { willReadFrequently: true })!;
    pctx.drawImage(f.src, 0, 0, cw, ch);
    const cx = Math.min(cw - 3, Math.max(0, Math.round(fx * cw) - 1));
    const cy = Math.min(ch - 3, Math.max(0, Math.round(fy * ch) - 1));
    const d = pctx.getImageData(cx, cy, 3, 3).data;
    let r = 0, g = 0, b = 0;
    for (let i = 0; i < 9; i++) { r += d[i * 4]; g += d[i * 4 + 1]; b += d[i * 4 + 2]; }
    return [Math.round(r / 9), Math.round(g / 9), Math.round(b / 9)];
  }

  // ---------- geometry ----------
  size() {
    const a = ASPECTS.find((x) => x.id === this.settings.aspect) ?? ASPECTS[0];
    return { w: a.w, h: a.h };
  }

  private fgFrac(av: number, ao: number): [number, number] {
    return this.settings.fg.fit === "cover"
      ? [Math.max(1, av / ao), Math.max(1, ao / av)]
      : [Math.min(1, av / ao), Math.min(1, ao / av)];
  }

  // ---------- render loop ----------
  private tick(now: number) {
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min(0.1, (now - this.lastTick) / 1000);
    this.lastTick = now;
    const at = (now - this.startWall) / 1000;

    if (this.fgKind === "demo" && this.demoPlaying) {
      this.demoT += dt * this.settings.fg.speed;
      if (this.demoT >= this.end) {
        if (this.exporting) this.finishExport();
        else this.demoT = this.start;
      }
    } else if (this.fgKind === "video" && this.playing) {
      if (this.fgVideo.currentTime >= this.end - 0.03) {
        if (this.exporting) this.finishExport();
        else {
          this.fgVideo.currentTime = this.start;
          this.syncMusic(true);
        }
      }
    }
    if (this.exporting && this.exportProgress) {
      const span = Math.max(0.1, this.end - this.start);
      this.exportProgress(Math.max(0, Math.min(1, (this.time - this.start) / span)));
    }

    try {
      this.render(this.time, at);
    } catch (e) {
      console.error(e);
    }

    if (now - this.lastUi > 90) {
      this.lastUi = now;
      this.emit();
    }
  }

  private currentBgItem(vt: number): BgItem | null {
    const n = this.bgItems.length;
    if (!n) return null;
    const cyc = this.settings.bg.cycle;
    if (cyc > 0 && n > 1) return this.bgItems[Math.floor(vt / cyc) % n];
    return this.bgItems.find((b) => b.id === this.activeBgId) ?? this.bgItems[0];
  }

  private render(vt: number, at: number) {
    const s = this.settings;
    const { w, h } = this.size();
    if (this.display.width !== w || this.display.height !== h) {
      this.display.width = w;
      this.display.height = h;
    }
    if (this.bgCanvas.width !== w || this.bgCanvas.height !== h) {
      this.bgCanvas.width = w;
      this.bgCanvas.height = h;
    }
    if (this.tmpCanvas.width !== w || this.tmpCanvas.height !== h) {
      this.tmpCanvas.width = w;
      this.tmpCanvas.height = h;
    }
    this.gl.resize(w, h);

    const playing = this.playing;
    const item = this.currentBgItem(vt);
    const useMedia = s.bg.kind === "media" && !!item;
    this.bgItems.forEach((b) => {
      if (b.kind !== "video") return;
      const v = b.el as HTMLVideoElement;
      const want = playing && useMedia && b === item;
      if (want && v.paused) v.play().catch(() => {});
      else if (!want && !v.paused) v.pause();
    });

    this.drawBg(s, item && useMedia ? item : null, vt, at, w, h);
    this.gl.uploadBg(this.bgCanvas);

    let fgReady = 0;
    let vw = 16, vh = 9;
    if (this.fgKind === "demo") {
      this.drawDemo(vt);
      this.gl.uploadFg(this.demoCanvas);
      fgReady = 1;
      vw = this.demoCanvas.width;
      vh = this.demoCanvas.height;
    } else if (this.fgVideo.readyState >= 2 && this.fgVideo.videoWidth) {
      this.gl.uploadFg(this.fgVideo);
      fgReady = 1;
      vw = this.fgVideo.videoWidth;
      vh = this.fgVideo.videoHeight;
    }

    const frac = this.fgFrac(vw / vh, w / h);
    const fxClock = playing ? vt : at;
    const phase = (fxClock * s.fx.bpm) / 60 % 1;
    const pulse = Math.pow(1 - phase, 3);
    const zoom = 1 + s.fx.beatZoom * 0.14 * pulse;
    const flash = s.fx.flash > 0 ? s.fx.flash * 0.55 * Math.pow(1 - phase, 4) : 0;
    const shk = s.fx.shake * 0.012;
    const shake: [number, number] = shk > 0 ? [(Math.random() - 0.5) * shk, (Math.random() - 0.5) * shk] : [0, 0];
    const oc = hexToRgb(s.outline.color).map((v) => v / 255);
    const k = s.key;

    this.gl.render({
      uRes: [w, h],
      uTime: at % 1000,
      uFgReady: fgReady,
      uFgFrac: frac,
      uFgOffset: [s.fg.x * 0.5, -s.fg.y * 0.5],
      uFgZoom: s.fg.scale,
      uFlip: s.fg.flip ? 1 : 0,
      uKeyOn: k.enabled && this.view !== "original" ? 1 : 0,
      uKey: [k.color[0] / 255, k.color[1] / 255, k.color[2] / 255],
      uSim: k.similarity,
      uSmooth: k.smoothness,
      uSpill: k.spill,
      uChoke: k.choke,
      uWrap: k.wrap,
      uCrop: [k.crop.l, k.crop.r, k.crop.t, k.crop.b],
      uOutline: this.view === "result" ? s.outline.width : 0,
      uGlow: this.view === "result" ? s.outline.glow : 0,
      uOutlineColor: oc,
      uBright: s.grade.brightness,
      uContrast: s.grade.contrast,
      uSat: s.grade.saturation,
      uTemp: s.grade.temperature,
      uTint: s.grade.tint,
      uHue: s.grade.hue,
      uFade: s.grade.fade,
      uVig: s.grade.vignette,
      uGrain: s.grade.grain,
      uRgb: s.fx.rgbSplit,
      uGlitch: s.fx.glitch,
      uScan: s.fx.scanlines,
      uPixel: s.fx.pixelate,
      uBars: s.fx.bars,
      uFlash: flash,
      uZoom: zoom,
      uShake: shake,
      uView: this.view === "matte" ? 1 : 0,
    });

    const ctx = this.ctx;
    ctx.save();
    ctx.drawImage(this.gl.canvas, 0, 0, w, h);
    if (this.view === "result") {
      ctx.translate(w / 2, h / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-w / 2 - shake[0] * w, -h / 2 + shake[1] * h);
      drawStickers(ctx, w, h, s.stickers, false, at);
      drawTexts(ctx, w, h, s.texts, false, vt, at);
      drawParticles(ctx, w, h, s.particles.id, s.particles.amount, at);
    }
    ctx.restore();
  }

  private drawBg(s: Settings, item: BgItem | null, vt: number, at: number, w: number, h: number) {
    const ctx = this.bgCtx;
    const b = s.bg;
    ctx.save();
    ctx.filter = "none";
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    if (item) {
      this.drawMedia(ctx, item, b, w, h, at);
    } else if (b.kind === "color") {
      ctx.fillStyle = b.color;
      ctx.fillRect(0, 0, w, h);
    } else {
      const scene = getScene(b.sceneId);
      if (b.blur > 0) {
        const t = this.tmpCtx;
        t.save();
        scene.draw(t, w, h, at);
        t.restore();
        const m = b.blur * 2;
        ctx.filter = `blur(${b.blur}px)`;
        ctx.drawImage(this.tmpCanvas, -m, -m, w + m * 2, h + m * 2);
        ctx.filter = "none";
      } else {
        scene.draw(ctx, w, h, at);
      }
    }
    ctx.restore();
    drawStickers(ctx, w, h, s.stickers, true, at);
    drawTexts(ctx, w, h, s.texts, true, vt, at);
  }

  private drawMedia(ctx: CanvasRenderingContext2D, item: BgItem, b: Settings["bg"], w: number, h: number, at: number) {
    const el = item.el;
    let nw: number, nh: number;
    if (item.kind === "video") {
      const v = el as HTMLVideoElement;
      if (v.readyState < 2) return;
      nw = v.videoWidth;
      nh = v.videoHeight;
    } else {
      nw = (el as HTMLImageElement).naturalWidth;
      nh = (el as HTMLImageElement).naturalHeight;
    }
    if (!nw || !nh) return;
    const cover = Math.max(w / nw, h / nh);
    const contain = Math.min(w / nw, h / nh);
    if (b.fit === "contain") {
      ctx.filter = "blur(28px)";
      const sc = cover * 1.15;
      ctx.drawImage(el, w / 2 - (nw * sc) / 2, h / 2 - (nh * sc) / 2, nw * sc, nh * sc);
      ctx.filter = "none";
    }
    const kb = b.kenBurns ? 1 + 0.12 * (0.5 - 0.5 * Math.cos(at * 0.35)) : 1;
    const sc = (b.fit === "cover" ? cover : contain) * b.zoom * kb * (1 + b.blur * 0.006);
    const dw = nw * sc;
    const dh = nh * sc;
    const cx = w / 2 + b.x * w * 0.5;
    const cy = h / 2 + b.y * h * 0.5;
    if (b.blur > 0) ctx.filter = `blur(${b.blur}px)`;
    ctx.drawImage(el, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.filter = "none";
  }

  private drawDemo(t: number) {
    const c = this.demoCtx;
    const w = this.demoCanvas.width;
    const h = this.demoCanvas.height;
    const g = c.createRadialGradient(w / 2, h * 0.45, 40, w / 2, h / 2, h * 0.75);
    g.addColorStop(0, "#14c85a");
    g.addColorStop(1, "#008f36");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // floor shadow
    c.fillStyle = "rgba(0,60,20,0.35)";
    c.beginPath();
    c.ellipse(w / 2, h * 0.86, 150 + Math.sin(t * 8) * 14, 26, 0, 0, Math.PI * 2);
    c.fill();
    c.save();
    c.translate(w / 2 + Math.sin(t * 2.2) * 40, h * 0.58 - Math.abs(Math.sin(t * 4)) * 38);
    c.rotate(Math.sin(t * 4) * 0.09);
    c.fillStyle = "#000";
    c.globalAlpha = 1;
    c.font = '430px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("🕺", 0, 0);
    c.restore();
  }

  // ---------- export ----------
  async snapshot(): Promise<Blob | null> {
    return new Promise((res) => this.display.toBlob((b) => res(b), "image/png"));
  }

  async export(opts: { fps: number; bitrate: number; onProgress: (p: number) => void }): Promise<{ blob: Blob; ext: string }> {
    if (this.exporting) throw new Error("Already exporting");
    if (typeof MediaRecorder === "undefined") throw new Error("Your browser doesn't support video export. Try Chrome, Edge or Safari 16+.");
    this.ensureAudio();
    await this.audioCtx?.resume().catch(() => {});
    this.pause();
    if (this.fgKind === "video") await this.seekAsync(this.start);
    else this.demoT = this.start;

    const stream = this.display.captureStream(opts.fps);
    this.audioDest?.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
    const candidates = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4",
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm",
    ];
    const mime = candidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
    const rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: opts.bitrate });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    this.recorder = rec;
    this.exportCancelled = false;
    this.exportProgress = opts.onProgress;

    return new Promise((resolve, reject) => {
      rec.onstop = () => {
        this.exporting = false;
        this.exportProgress = undefined;
        this.recorder = null;
        this.pause();
        if (this.exportCancelled) {
          reject(new Error("cancelled"));
          return;
        }
        const type = rec.mimeType || mime || "video/webm";
        resolve({ blob: new Blob(chunks, { type }), ext: type.includes("mp4") ? "mp4" : "webm" });
      };
      rec.onerror = () => {
        this.exporting = false;
        reject(new Error("Recording failed"));
      };
      this.exporting = true;
      rec.start(250);
      this.play();
    });
  }

  private finishExport() {
    if (this.recorder && this.recorder.state !== "inactive") this.recorder.stop();
  }

  cancelExport() {
    this.exportCancelled = true;
    this.finishExport();
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.pause();
    if (this.fgUrl) URL.revokeObjectURL(this.fgUrl);
    if (this.musicUrl) URL.revokeObjectURL(this.musicUrl);
    this.bgItems.forEach((b) => URL.revokeObjectURL(b.url));
    this.audioCtx?.close().catch(() => {});
  }
}
