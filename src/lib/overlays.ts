import { rnd } from "./scenes";
import { FONTS, ParticleId, StickerLayer, TextLayer } from "./types";

const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);

export function drawTexts(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  layers: TextLayer[],
  behind: boolean,
  vt: number,
  at: number,
) {
  for (const L of layers) {
    if (L.behind !== behind || !L.text.trim()) continue;
    if (vt < L.start) continue;
    if (L.end > 0 && vt > L.end) continue;
    const local = vt - L.start;
    const px = (L.size / 100) * h;
    const fontCss = FONTS.find((f) => f.label === L.font)?.css ?? FONTS[0].css;
    let text = L.text;
    let scale = 1;
    let ox = 0;
    let oy = 0;
    let alpha = 1;
    let glow = 0;
    switch (L.anim) {
      case "pop":
        scale = easeOutBack(Math.min(1, local / 0.5));
        alpha = Math.min(1, local / 0.15);
        break;
      case "pulse":
        scale = 1 + 0.07 * Math.sin(at * 6);
        break;
      case "slide":
        ox = -(1 - easeOutCubic(Math.min(1, local / 0.7))) * w;
        break;
      case "type":
        text = L.text.slice(0, Math.max(0, Math.floor(local / 0.07)));
        break;
      case "glow":
        glow = 12 + 22 * (0.5 + 0.5 * Math.sin(at * 4));
        break;
      case "shake":
        ox = (Math.random() - 0.5) * px * 0.08;
        oy = (Math.random() - 0.5) * px * 0.08;
        break;
      case "bounce":
        oy = -Math.abs(Math.sin(at * 4)) * px * 0.35;
        break;
    }
    if (!text) continue;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(L.x * w + ox, L.y * h + oy);
    ctx.rotate((L.rotation * Math.PI) / 180);
    ctx.scale(scale, scale);
    ctx.font = `900 ${px}px ${fontCss}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    const lines = text.split("\n");
    const lh = px * 1.08;
    const startY = (-(lines.length - 1) * lh) / 2;
    if (L.shadow) {
      ctx.shadowColor = "rgba(0,0,0,0.55)";
      ctx.shadowBlur = px * 0.18;
      ctx.shadowOffsetY = px * 0.05;
    }
    if (glow) {
      ctx.shadowColor = L.color;
      ctx.shadowBlur = glow;
    }
    lines.forEach((ln, i) => {
      const y = startY + i * lh;
      if (L.strokeWidth > 0) {
        ctx.lineWidth = (L.strokeWidth / 100) * px * 2;
        ctx.strokeStyle = L.stroke;
        ctx.strokeText(ln, 0, y);
      }
      ctx.fillStyle = L.color;
      ctx.fillText(ln, 0, y);
    });
    ctx.restore();
  }
}

export function drawStickers(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  layers: StickerLayer[],
  behind: boolean,
  at: number,
) {
  for (const S of layers) {
    if (S.behind !== behind) continue;
    const px = (S.size / 100) * h;
    let oy = 0;
    let rot = S.rotation;
    let scale = 1;
    switch (S.anim) {
      case "float":
        oy = Math.sin(at * 2) * px * 0.12;
        rot += Math.sin(at * 1.5) * 6;
        break;
      case "bounce":
        oy = -Math.abs(Math.sin(at * 4)) * px * 0.4;
        break;
      case "spin":
        rot += (at * 90) % 360;
        break;
      case "pulse":
        scale = 1 + 0.15 * Math.sin(at * 6);
        break;
    }
    ctx.save();
    ctx.translate(S.x * w, S.y * h + oy);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.scale(scale, scale);
    ctx.font = `${px}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(S.emoji, 0, 0);
    ctx.restore();
  }
}

export const PARTICLES: { id: ParticleId; name: string; emoji: string }[] = [
  { id: "none", name: "None", emoji: "🚫" },
  { id: "confetti", name: "Confetti", emoji: "🎉" },
  { id: "sparkles", name: "Sparkles", emoji: "✨" },
  { id: "hearts", name: "Hearts", emoji: "💖" },
  { id: "money", name: "Money Rain", emoji: "💸" },
  { id: "embers", name: "Embers", emoji: "🔥" },
  { id: "stars", name: "Stars", emoji: "⭐" },
  { id: "snow", name: "Snow", emoji: "❄️" },
  { id: "rain", name: "Rain", emoji: "🌧️" },
  { id: "bubbles", name: "Bubbles", emoji: "🫧" },
  { id: "petals", name: "Petals", emoji: "🌸" },
];

const wrap = (v: number, m: number) => ((v % m) + m) % m;

export function drawParticles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  id: ParticleId,
  amount: number,
  t: number,
) {
  if (id === "none" || amount <= 0) return;
  const base = Math.min(w, h);
  const emojiFont = (px: number) => `${px}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const n = Math.round(10 + amount * 70);
  for (let i = 0; i < n; i++) {
    const r1 = rnd(i, 1);
    const r2 = rnd(i, 2);
    const r3 = rnd(i, 3);
    const r4 = rnd(i, 4);
    switch (id) {
      case "confetti": {
        const x = r1 * w + Math.sin(t * 2 + i) * 30;
        const y = wrap(r2 * h + t * (120 + r3 * 220), h + 40) - 20;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * (2 + r4 * 6) + i);
        ctx.scale(1, Math.abs(Math.cos(t * 4 + i)));
        ctx.fillStyle = `hsl(${Math.floor(r4 * 360)},95%,60%)`;
        const s = base * (0.012 + r3 * 0.014);
        ctx.fillRect(-s, -s * 0.5, s * 2, s);
        ctx.restore();
        break;
      }
      case "sparkles": {
        const x = r1 * w;
        const y = r2 * h;
        const ph = Math.sin(t * (2 + r3 * 3) + i * 3);
        if (ph < 0) break;
        const s = base * (0.01 + r4 * 0.03) * ph;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4 * ph);
        ctx.fillStyle = "rgba(255,255,255,0.95)";
        ctx.shadowColor = "#fff";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const rad = k % 2 === 0 ? s * 2 : s * 0.4;
          const a = (k / 8) * Math.PI * 2;
          ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.fill();
        ctx.restore();
        break;
      }
      case "hearts":
      case "money":
      case "stars":
      case "petals": {
        const glyph = { hearts: ["💖", "💗", "💕"], money: ["💸", "💵", "🤑"], stars: ["⭐", "🌟", "✨"], petals: ["🌸", "🌺", "🌷"] }[id];
        const up = id === "hearts";
        const dir = up ? -1 : 1;
        const spd = id === "money" ? 200 + r3 * 260 : 60 + r3 * 110;
        const y = up ? h + 40 - wrap(r2 * h + t * spd, h + 80) : wrap(r2 * h + t * spd, h + 80) - 40;
        const x = r1 * w + Math.sin(t * (1 + r4) + i) * 28 * dir;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(t * 2 + i) * 0.5 + (id === "money" || id === "petals" ? t * r4 : 0));
        ctx.font = emojiFont(base * (0.035 + r4 * 0.05));
        ctx.fillText(glyph[i % 3], 0, 0);
        ctx.restore();
        break;
      }
      case "snow": {
        const x = r1 * w + Math.sin(t + i) * 24;
        const y = wrap(r2 * h + t * (40 + r3 * 80), h + 20) - 10;
        ctx.fillStyle = `rgba(255,255,255,${0.5 + r4 * 0.5})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.5 + r4 * 4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "rain": {
        const x = r1 * w;
        const y = wrap(r2 * h + t * (700 + r3 * 400), h + 60) - 30;
        ctx.strokeStyle = "rgba(200,220,255,0.45)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 5, y + 28);
        ctx.stroke();
        break;
      }
      case "embers": {
        const x = r1 * w + Math.sin(t * 2 + i) * 30;
        const life = wrap(r2 + t * (0.1 + r3 * 0.2), 1);
        const y = h * (1.05 - life * 1.1);
        ctx.fillStyle = `hsla(${20 + r4 * 30},100%,${55 + r4 * 20}%,${1 - life})`;
        ctx.shadowColor = "#ff7a00";
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x, y, 1.5 + r4 * 3.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "bubbles": {
        const x = r1 * w + Math.sin(t * 1.3 + i) * 20;
        const rad = base * (0.012 + r4 * 0.035);
        const y = h + rad - wrap(r2 * (h + 100) + t * (40 + r3 * 70), h + rad * 2 + 20);
        ctx.strokeStyle = "rgba(255,255,255,0.65)";
        ctx.fillStyle = "rgba(180,220,255,0.12)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
    }
  }
  ctx.restore();
}
