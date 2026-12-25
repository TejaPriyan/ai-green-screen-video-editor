// Procedural animated backgrounds. They work with zero uploads so every template
// is instantly usable, and they are drawn on a 2D canvas that is fed to the GPU.

export type SceneDraw = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void;
export interface SceneDef {
  id: string;
  name: string;
  emoji: string;
  colors: [string, string];
  draw: SceneDraw;
}

export const rnd = (i: number, k = 0) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function vgrad(ctx: CanvasRenderingContext2D, h: number, stops: [number, string][]) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}

function glowBlob(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

const synthwave: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = vgrad(ctx, h, [[0, "#12002b"], [0.45, "#6a0f7a"], [0.62, "#ff2f92"], [0.62, "#1a0033"], [1, "#0a0016"]]);
  ctx.fillRect(0, 0, w, h);
  const horizon = h * 0.62;
  const sunR = Math.min(w, h) * 0.3;
  const sg = ctx.createLinearGradient(0, horizon - sunR * 1.6, 0, horizon);
  sg.addColorStop(0, "#ffe14d");
  sg.addColorStop(1, "#ff2f92");
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, horizon);
  ctx.clip();
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(w / 2, horizon - sunR * 0.6, sunR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#6a0f7a";
  for (let i = 0; i < 7; i++) {
    const yy = horizon - sunR * 0.6 + i * sunR * 0.17 + ((t * 8) % (sunR * 0.17));
    ctx.fillRect(w / 2 - sunR, yy, sunR * 2, i * 1.6 + 2);
  }
  ctx.restore();
  ctx.strokeStyle = "#ff4fd8";
  ctx.lineWidth = 2;
  ctx.shadowColor = "#ff4fd8";
  ctx.shadowBlur = 8;
  for (let i = -14; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(w / 2 + i * 12, horizon);
    ctx.lineTo(w / 2 + i * w * 0.22, h);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const p = ((i + (t * 0.8) % 1) / 12) ** 2.2;
    const y = horizon + p * (h - horizon);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
};

const aurora: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = vgrad(ctx, h, [[0, "#02051a"], [0.6, "#071a35"], [1, "#0b2b2e"]]);
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.7 * Math.abs(Math.sin(t * 1.5 + i))})`;
    ctx.fillRect(rnd(i) * w, rnd(i, 1) * h * 0.6, 2, 2);
  }
  ctx.globalCompositeOperation = "lighter";
  const cols = ["rgba(40,255,160,0.35)", "rgba(80,140,255,0.3)", "rgba(190,90,255,0.28)"];
  cols.forEach((c, k) => {
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 12) {
      const y = h * (0.28 + k * 0.08) + Math.sin(x * 0.008 + t * (0.6 + k * 0.2) + k) * h * 0.07 + Math.sin(x * 0.02 - t) * h * 0.02;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.8);
    g.addColorStop(0, c);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fill();
  });
  ctx.globalCompositeOperation = "source-over";
};

const bokeh: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = vgrad(ctx, h, [[0, "#1b0f3b"], [1, "#3a0d4a"]]);
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 38; i++) {
    const r = (0.03 + rnd(i, 2) * 0.09) * Math.min(w, h);
    const x = (rnd(i) * w + Math.sin(t * 0.3 + i) * 30 + w) % w;
    const y = (((rnd(i, 1) * h - t * (8 + rnd(i, 3) * 25)) % h) + h) % h;
    const hue = 280 + rnd(i, 4) * 100;
    ctx.fillStyle = `hsla(${hue},95%,65%,${0.1 + rnd(i, 5) * 0.2})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `hsla(${hue},100%,80%,0.25)`;
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "source-over";
};

const space: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = "#03030c";
  ctx.fillRect(0, 0, w, h);
  glowBlob(ctx, w * 0.25, h * 0.3, w * 0.7, "rgba(110,40,200,0.35)");
  glowBlob(ctx, w * 0.8, h * 0.7, w * 0.6, "rgba(20,120,220,0.3)");
  for (let i = 0; i < 220; i++) {
    const z = 0.3 + rnd(i, 2) * 0.7;
    const x = (rnd(i) * w + t * 6 * z) % w;
    const y = rnd(i, 1) * h;
    ctx.fillStyle = `rgba(255,255,255,${(0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i))) * z})`;
    ctx.fillRect(x, y, 1 + z * 1.5, 1 + z * 1.5);
  }
  const pg = ctx.createRadialGradient(w * 0.75, h * 0.2, 4, w * 0.75, h * 0.2, w * 0.18);
  pg.addColorStop(0, "#ffb26b");
  pg.addColorStop(1, "#7a2e1d");
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(w * 0.75, h * 0.2, w * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,220,180,0.5)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(w * 0.75, h * 0.2, w * 0.3, w * 0.07, -0.4, 0, Math.PI * 2);
  ctx.stroke();
};

const matrix: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = "#000a03";
  ctx.fillRect(0, 0, w, h);
  const cell = Math.max(14, Math.round(w / 34));
  ctx.font = `${cell}px monospace`;
  const cols = Math.floor(w / cell);
  const chars = "01アイウエオカキクケコサシスセソ<>=+*$#";
  for (let c = 0; c < cols; c++) {
    const speed = 5 + rnd(c) * 12;
    const head = ((t * speed + rnd(c, 1) * 60) % (h / cell + 24)) - 6;
    for (let k = 0; k < 18; k++) {
      const row = Math.floor(head - k);
      if (row < 0) continue;
      const a = 1 - k / 18;
      ctx.fillStyle = k === 0 ? "#d6ffe0" : `rgba(0,255,90,${a * 0.85})`;
      const ch = chars[Math.floor(rnd(c * 97 + row, Math.floor(t * 3 + k * 0.1)) * chars.length)];
      ctx.fillText(ch, c * cell, row * cell);
    }
  }
};

const sunset: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = vgrad(ctx, h, [[0, "#2b1055"], [0.35, "#d1478a"], [0.55, "#ff9a56"], [0.6, "#ffd27a"], [0.6, "#1f4e79"], [1, "#0b2545"]]);
  ctx.fillRect(0, 0, w, h);
  const hz = h * 0.6;
  glowBlob(ctx, w / 2, hz, w * 0.7, "rgba(255,200,100,0.55)");
  ctx.fillStyle = "#fff3c4";
  ctx.beginPath();
  ctx.arc(w / 2, hz - 10, w * 0.1, Math.PI, 0);
  ctx.fill();
  for (let k = 0; k < 6; k++) {
    ctx.fillStyle = `rgba(255,${200 - k * 18},${120 - k * 10},${0.55 - k * 0.07})`;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 10) {
      ctx.lineTo(x, hz + 20 + k * (h * 0.06) + Math.sin(x * 0.02 + t * (1 + k * 0.3) + k) * 6);
    }
    ctx.lineTo(w, h);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(20,10,30,0.7)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const bx = ((t * 40 + i * 190) % (w + 100)) - 50;
    const by = h * 0.2 + i * 30 + Math.sin(t * 2 + i) * 8;
    ctx.beginPath();
    ctx.moveTo(bx - 10, by);
    ctx.quadraticCurveTo(bx - 4, by - 8 - Math.sin(t * 9 + i) * 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 8 - Math.sin(t * 9 + i) * 5, bx + 10, by);
    ctx.stroke();
  }
};

const city: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = vgrad(ctx, h, [[0, "#050818"], [0.7, "#1a1b45"], [1, "#2d1b4e"]]);
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#f4f1de";
  ctx.beginPath();
  ctx.arc(w * 0.75, h * 0.16, w * 0.07, 0, Math.PI * 2);
  ctx.fill();
  glowBlob(ctx, w * 0.75, h * 0.16, w * 0.3, "rgba(255,255,230,0.18)");
  for (let layer = 0; layer < 2; layer++) {
    const n = 11;
    for (let i = 0; i < n; i++) {
      const bw = w / n + 6;
      const bh = h * (0.22 + rnd(i + layer * 20) * 0.38) * (layer ? 0.75 : 1);
      const x = i * (w / n) - 3;
      const y = h - bh;
      ctx.fillStyle = layer ? "#14143a" : "#0b0b22";
      ctx.fillRect(x, y, bw, bh);
      for (let wy = y + 12; wy < h - 10; wy += 16) {
        for (let wx = x + 6; wx < x + bw - 8; wx += 12) {
          const on = rnd(wx * 0.37 + wy * 1.3, layer) > 0.55;
          if (!on) continue;
          const blink = rnd(wx + wy, Math.floor(t * 0.5)) > 0.97 ? 0.2 : 1;
          ctx.fillStyle = `rgba(255,${200 + rnd(wx, wy) * 40},120,${0.75 * blink})`;
          ctx.fillRect(wx, wy, 5, 8);
        }
      }
    }
  }
};

const disco: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = "#0a0420";
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 7; i++) {
    const ang = Math.sin(t * 0.9 + i * 1.3) * 0.7;
    ctx.save();
    ctx.translate(w * (0.1 + i * 0.13), 0);
    ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, 0, h * 1.1);
    g.addColorStop(0, `hsla(${(i * 55 + t * 60) % 360},100%,60%,0.6)`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(6, 0);
    ctx.lineTo(w * 0.16, h * 1.1);
    ctx.lineTo(-w * 0.16, h * 1.1);
    ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `hsla(${(i * 37 + t * 80) % 360},100%,70%,${0.2 + 0.5 * Math.abs(Math.sin(t * 3 + i))})`;
    ctx.beginPath();
    ctx.arc(rnd(i) * w, rnd(i, 1) * h, 4 + rnd(i, 2) * 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
};

const popart: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = "#ffd60a";
  ctx.fillRect(0, 0, w, h);
  const step = Math.max(18, w / 22);
  ctx.fillStyle = "#ff3d81";
  for (let y = 0; y < h + step; y += step) {
    for (let x = 0; x < w + step; x += step) {
      const ox = (Math.floor(y / step) % 2) * (step / 2);
      const d = Math.hypot(x - w / 2, y - h / 2) / Math.hypot(w, h);
      const r = step * 0.5 * (0.25 + d * 0.9) * (1 + 0.15 * Math.sin(t * 4 - d * 8));
      ctx.beginPath();
      ctx.arc(x + ox, y, Math.max(0.5, r), 0, Math.PI * 2);
      ctx.fill();
    }
  }
};

const lava: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = "#1a0033";
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
  const cols = ["rgba(255,60,120,0.9)", "rgba(255,150,40,0.85)", "rgba(120,60,255,0.85)", "rgba(40,200,255,0.7)"];
  for (let i = 0; i < 9; i++) {
    const x = w * (0.5 + 0.42 * Math.sin(t * (0.25 + rnd(i) * 0.4) + i * 2));
    const y = h * (0.5 + 0.45 * Math.cos(t * (0.2 + rnd(i, 1) * 0.35) + i));
    glowBlob(ctx, x, y, Math.min(w, h) * (0.35 + rnd(i, 2) * 0.3), cols[i % cols.length]);
  }
  ctx.globalCompositeOperation = "source-over";
};

const vhs: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = "#1c3fb7";
  ctx.fillRect(0, 0, w, h);
  const bars = ["#c0c0c0", "#c0c000", "#00c0c0", "#00c000", "#c000c0", "#c00000", "#0000c0"];
  const bw = w / 7;
  bars.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.globalAlpha = 0.18;
    ctx.fillRect(i * bw, 0, bw, h * 0.7);
  });
  ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.font = `bold ${Math.round(h * 0.035)}px 'Courier New', monospace`;
  ctx.fillText("▶ PLAY", w * 0.07, h * 0.08);
  ctx.fillText("SP 0:" + String(Math.floor(t % 60)).padStart(2, "0"), w * 0.07, h * 0.12);
  ctx.fillText("REC ●", w * 0.65, h * 0.94);
  for (let i = 0; i < 6; i++) {
    const y = (((t * (60 + i * 20) + i * 200) % (h + 40)) - 20);
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(0, y, w, 6 + i * 2);
  }
};

const pastel: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = vgrad(ctx, h, [[0, "#ffd6e8"], [0.5, "#e0c3fc"], [1, "#b5e3ff"]]);
  ctx.fillRect(0, 0, w, h);
  const cols = ["rgba(255,255,255,0.65)", "rgba(255,190,220,0.55)", "rgba(190,230,255,0.55)"];
  for (let i = 0; i < 7; i++) {
    const x = (((rnd(i) * w + t * (6 + i * 2)) % (w + 300)) - 150);
    const y = rnd(i, 1) * h;
    glowBlob(ctx, x, y, w * (0.25 + rnd(i, 2) * 0.2), cols[i % 3]);
  }
};

const studio: SceneDraw = (ctx, w, h) => {
  const g = ctx.createRadialGradient(w / 2, h * 0.4, 20, w / 2, h * 0.5, Math.max(w, h) * 0.75);
  g.addColorStop(0, "#f2f2f5");
  g.addColorStop(1, "#8c8fa0");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
};

const rainy: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = vgrad(ctx, h, [[0, "#0d1b2a"], [1, "#1b263b"]]);
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 12; i++) {
    glowBlob(ctx, rnd(i) * w, h * (0.2 + rnd(i, 1) * 0.6), 60 + rnd(i, 2) * 90, `hsla(${rnd(i, 3) > 0.5 ? 30 : 200},90%,60%,0.22)`);
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.strokeStyle = "rgba(190,215,255,0.35)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 90; i++) {
    const x = rnd(i) * w;
    const y = (((rnd(i, 1) * h + t * (500 + rnd(i, 2) * 300)) % (h + 80)) - 40);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 26);
    ctx.stroke();
  }
};

const speed: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = "#fafafa";
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  const R = Math.hypot(w, h);
  ctx.fillStyle = "#111";
  const n = 90;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.floor(t * 14) * 0.05;
    const inner = R * (0.13 + rnd(i, Math.floor(t * 14)) * 0.18);
    const wdt = 0.012 + rnd(i, 7) * 0.025;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - wdt) * R, Math.sin(a - wdt) * R);
    ctx.lineTo(Math.cos(a + wdt) * R, Math.sin(a + wdt) * R);
    ctx.lineTo(Math.cos(a) * inner, Math.sin(a) * inner);
    ctx.fill();
  }
  ctx.restore();
};

const stage: SceneDraw = (ctx, w, h, t) => {
  ctx.fillStyle = vgrad(ctx, h, [[0, "#14001f"], [1, "#2a0a3d"]]);
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 4; i++) {
    const x = w * (0.15 + i * 0.23);
    const a = Math.sin(t * 1.2 + i) * 0.25;
    ctx.save();
    ctx.translate(x, h);
    ctx.rotate(a);
    const g = ctx.createLinearGradient(0, 0, 0, -h);
    g.addColorStop(0, `hsla(${[320, 190, 50, 270][i]},100%,60%,0.65)`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(10, 0);
    ctx.lineTo(60, -h);
    ctx.lineTo(-60, -h);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalCompositeOperation = "source-over";
};

export const SCENES: SceneDef[] = [
  { id: "synthwave", name: "Synthwave", emoji: "🌆", colors: ["#6a0f7a", "#ff2f92"], draw: synthwave },
  { id: "aurora", name: "Aurora", emoji: "🌌", colors: ["#071a35", "#28ffa0"], draw: aurora },
  { id: "bokeh", name: "Neon Bokeh", emoji: "✨", colors: ["#1b0f3b", "#ff5fd0"], draw: bokeh },
  { id: "space", name: "Deep Space", emoji: "🪐", colors: ["#03030c", "#6e28c8"], draw: space },
  { id: "matrix", name: "Code Rain", emoji: "💻", colors: ["#000a03", "#00ff5a"], draw: matrix },
  { id: "sunset", name: "Golden Hour", emoji: "🌅", colors: ["#d1478a", "#ffd27a"], draw: sunset },
  { id: "city", name: "Night City", emoji: "🏙️", colors: ["#050818", "#ffc878"], draw: city },
  { id: "disco", name: "Disco Lights", emoji: "🪩", colors: ["#0a0420", "#ff3dd0"], draw: disco },
  { id: "stage", name: "Concert Stage", emoji: "🎤", colors: ["#14001f", "#ff3dd0"], draw: stage },
  { id: "popart", name: "Pop Art", emoji: "💥", colors: ["#ffd60a", "#ff3d81"], draw: popart },
  { id: "lava", name: "Lava Lamp", emoji: "🫧", colors: ["#1a0033", "#ff9628"], draw: lava },
  { id: "vhs", name: "VHS Tape", emoji: "📼", colors: ["#1c3fb7", "#c0c000"], draw: vhs },
  { id: "pastel", name: "Pastel Dream", emoji: "🍬", colors: ["#ffd6e8", "#b5e3ff"], draw: pastel },
  { id: "studio", name: "Clean Studio", emoji: "📸", colors: ["#f2f2f5", "#8c8fa0"], draw: studio },
  { id: "rainy", name: "Rainy Night", emoji: "🌧️", colors: ["#0d1b2a", "#7aa2ff"], draw: rainy },
  { id: "speed", name: "Anime Speed", emoji: "⚡", colors: ["#fafafa", "#111111"], draw: speed },
];

export function getScene(id: string): SceneDef {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}
