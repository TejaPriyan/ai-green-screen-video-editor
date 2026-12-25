const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uFg;
uniform sampler2D uBg;
uniform vec2 uRes;
uniform float uTime;

// foreground placement
uniform float uFgReady;
uniform vec2 uFgFrac;
uniform vec2 uFgOffset;
uniform float uFgZoom;
uniform float uFlip;

// key
uniform float uKeyOn;
uniform vec3 uKey;
uniform float uSim;
uniform float uSmooth;
uniform float uSpill;
uniform float uChoke;
uniform float uWrap;
uniform vec4 uCrop;

// outline / glow
uniform float uOutline;
uniform float uGlow;
uniform vec3 uOutlineColor;

// grade
uniform float uBright;
uniform float uContrast;
uniform float uSat;
uniform float uTemp;
uniform float uTint;
uniform float uHue;
uniform float uFade;
uniform float uVig;
uniform float uGrain;

// fx
uniform float uRgb;
uniform float uGlitch;
uniform float uScan;
uniform float uPixel;
uniform float uBars;
uniform float uFlash;
uniform float uZoom;
uniform vec2 uShake;
uniform float uView;

const vec3 LUMA = vec3(0.299, 0.587, 0.114);

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

vec2 cbcr(vec3 c){
  return vec2(-0.168736*c.r - 0.331264*c.g + 0.5*c.b, 0.5*c.r - 0.418688*c.g - 0.081312*c.b);
}

vec2 fgUv(vec2 uv){
  vec2 p = uv - 0.5 - uFgOffset;
  p /= (uFgFrac * uFgZoom);
  if (uFlip > 0.5) p.x = -p.x;
  return p + 0.5;
}

vec4 fgPixel(vec2 uv){
  vec2 f = fgUv(uv);
  if (uFgReady < 0.5 || f.x < 0.0 || f.x > 1.0 || f.y < 0.0 || f.y > 1.0) return vec4(0.0);
  if (f.x < uCrop.x || f.x > 1.0 - uCrop.y || f.y > 1.0 - uCrop.z || f.y < uCrop.w) return vec4(0.0);
  vec3 c = texture2D(uFg, f).rgb;
  float a = 1.0;
  if (uKeyOn > 0.5) {
    float lc = max(dot(c, LUMA), 0.04);
    float lk = max(dot(uKey, LUMA), 0.04);
    float sc = clamp(pow(lk / lc, 0.6), 0.6, 3.0);
    vec3 cn = clamp(c * sc, 0.0, 1.0);
    float d = distance(cbcr(cn), cbcr(uKey));
    a = smoothstep(uSim, uSim + uSmooth + 0.0001, d);
    a = clamp((a - uChoke) / max(1.0 - uChoke, 0.001), 0.0, 1.0);
    // spill suppression: pull the key channel down to the level of the other channels
    float kmax = max(max(uKey.r, uKey.g), uKey.b);
    vec3 m = step(vec3(kmax - 0.001), uKey);
    float cnt = max(dot(m, vec3(1.0)), 1.0);
    float dom = dot(c, m) / cnt;
    float oth = dot(c, vec3(1.0) - m) / max(3.0 - cnt, 1.0);
    float excess = max(dom - oth, 0.0);
    c -= m * excess * uSpill;
  }
  return vec4(c, a);
}

vec3 grade(vec3 c){
  c += uBright;
  c = (c - 0.5) * uContrast + 0.5;
  float l = dot(c, LUMA);
  c = mix(vec3(l), c, uSat);
  c.r += uTemp * 0.1;
  c.b -= uTemp * 0.1;
  c.g += uTint * 0.1;
  if (abs(uHue) > 0.01) {
    float h = uHue * 0.0174533;
    float cs = cos(h);
    float sn = sin(h);
    vec3 k = vec3(0.57735);
    c = c * cs + cross(k, c) * sn + k * dot(k, c) * (1.0 - cs);
  }
  c = c * (1.0 - uFade * 0.35) + uFade * 0.14;
  return clamp(c, 0.0, 1.0);
}

vec3 comp(vec2 uv){
  vec3 bg = texture2D(uBg, uv).rgb;
  vec4 fg = fgPixel(uv);
  float a = fg.a;
  if (uGlow > 0.0) {
    float g = 0.0;
    for (int i = 0; i < 12; i++) {
      float ang = float(i) * 0.5235988;
      vec2 dir = vec2(cos(ang), sin(ang)) / uRes;
      g += fgPixel(uv + dir * uGlow).a + fgPixel(uv + dir * uGlow * 0.5).a;
    }
    g = clamp(g / 24.0 * 1.8, 0.0, 1.0);
    bg = mix(bg, uOutlineColor, g * (1.0 - a) * 0.9);
  }
  if (uOutline > 0.0) {
    float mx = 0.0;
    for (int i = 0; i < 16; i++) {
      float ang = float(i) * 0.3926991;
      vec2 o = vec2(cos(ang), sin(ang)) * uOutline / uRes;
      mx = max(mx, fgPixel(uv + o).a);
    }
    bg = mix(bg, uOutlineColor, smoothstep(0.1, 0.9, mx) * (1.0 - a));
  }
  vec3 fc = fg.rgb;
  float edge = 1.0 - abs(2.0 * a - 1.0);
  fc += bg * uWrap * edge * 0.6;
  return mix(bg, clamp(fc, 0.0, 1.0), a);
}

void main(){
  vec2 uv = (vUv - 0.5) / uZoom + 0.5 + uShake;
  if (uGlitch > 0.0) {
    float tick = floor(uTime * 12.0);
    float band = floor(uv.y * 22.0);
    float r = hash(vec2(band, tick));
    if (r > 1.0 - uGlitch * 0.3) uv.x += (hash(vec2(band, tick + 9.0)) - 0.5) * 0.18 * uGlitch;
  }
  if (uPixel > 0.0) {
    vec2 g = uRes / (2.0 + uPixel * 40.0);
    uv = (floor(uv * g) + 0.5) / g;
  }
  if (uView > 0.5) {
    float m = fgPixel(uv).a;
    gl_FragColor = vec4(vec3(m), 1.0);
    return;
  }
  vec3 col;
  if (uRgb > 0.0) {
    vec2 o = vec2(uRgb * 0.012, 0.0);
    col = vec3(comp(uv + o).r, comp(uv).g, comp(uv - o).b);
  } else {
    col = comp(uv);
  }
  col = grade(col);
  if (uScan > 0.0) col *= 1.0 - uScan * 0.28 * (0.5 + 0.5 * sin(vUv.y * uRes.y * 3.14159));
  if (uVig > 0.0) col *= 1.0 - uVig * smoothstep(0.35, 0.95, distance(vUv, vec2(0.5)) * 1.45);
  if (uGrain > 0.0) col += (hash(vUv * uRes + uTime) - 0.5) * uGrain * 0.3;
  col += uFlash;
  if (uBars > 0.0 && (vUv.y < uBars || vUv.y > 1.0 - uBars)) col = vec3(0.0);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export type UniformValues = Record<string, number | number[]>;

export class GLKeyer {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  private prog: WebGLProgram;
  private locs = new Map<string, WebGLUniformLocation | null>();
  private fgTex: WebGLTexture;
  private bgTex: WebGLTexture;

  constructor() {
    this.canvas = document.createElement("canvas");
    const gl = this.canvas.getContext("webgl", { alpha: false, preserveDrawingBuffer: true, antialias: false });
    if (!gl) throw new Error("WebGL is not supported in this browser");
    this.gl = gl;
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        throw new Error("Shader error: " + gl.getShaderInfoLog(s));
      }
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("Link error: " + gl.getProgramInfoLog(p));
    this.prog = p;
    gl.useProgram(p);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(p, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    this.fgTex = this.makeTex(0);
    this.bgTex = this.makeTex(1);
    gl.uniform1i(this.loc("uFg"), 0);
    gl.uniform1i(this.loc("uBg"), 1);
  }

  private makeTex(unit: number) {
    const gl = this.gl;
    const t = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  }

  private loc(name: string) {
    if (!this.locs.has(name)) this.locs.set(name, this.gl.getUniformLocation(this.prog, name));
    return this.locs.get(name) ?? null;
  }

  resize(w: number, h: number) {
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.gl.viewport(0, 0, w, h);
  }

  uploadFg(src: TexImageSource) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.fgTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  }

  uploadBg(src: TexImageSource) {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  }

  render(u: UniformValues) {
    const gl = this.gl;
    gl.useProgram(this.prog);
    for (const name of Object.keys(u)) {
      const l = this.loc(name);
      if (!l) continue;
      const v = u[name];
      if (typeof v === "number") gl.uniform1f(l, v);
      else if (v.length === 2) gl.uniform2f(l, v[0], v[1]);
      else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]);
      else if (v.length === 4) gl.uniform4f(l, v[0], v[1], v[2], v[3]);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
