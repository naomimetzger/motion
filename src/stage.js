// The stage every scene in this pack is filmed on: flat pieces standing in real space, one camera with a real lens,
// soft shadows, and eased moves. Every frame is a plain function of time. Nothing is random.
import * as THREE from "three";

export const rad = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, p) => a + (b - a) * p;
export function bez(x1, y1, x2, y2) {
  const f = (a, b, s) => 3 * a * s * (1 - s) * (1 - s) + 3 * b * s * s * (1 - s) + s * s * s;
  return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(x1, x2, m) < x) lo = m; else hi = m; } return f(y1, y2, (lo + hi) / 2); };
}
// the curves: travel = camera and big moves, land = arrivals with a long soft landing, soft = fades, press = a button going down
export const E = { travel: bez(0.56, 0, 0.22, 1), glide: bez(0.6, 0, 0.3, 1), land: bez(0.22, 0.02, 0.1, 1), soft: bez(0.4, 0, 0.6, 1), press: bez(0.45, 0, 0.35, 1), drift: bez(0.35, 0, 0.65, 1) };
// a value that moves several times: track(start, [[when, how long, to, curve], ...]). Moves may overlap and still join smoothly.
export function track(v0, moves) { return (t) => { let v = v0, last = v0; for (const [at, dur, to, ease] of moves) { v += (to - last) * (ease || E.travel)((t - at) / dur); last = to; } return v; }; }

export const VH = 10.8, FOV = 28, DIST = VH / 2 / Math.tan((FOV * rad) / 2);      // 1 unit = 100 px of a 1080 high picture
const GOLD = Math.PI * (3 - Math.sqrt(5));
const VERT = "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
const FRAG = `uniform sampler2D map; uniform vec2 sz; uniform vec4 crop; uniform vec3 col; uniform float r, pad, a, line, soft, mode, bias, dim; uniform vec4 wipe; varying vec2 v;
  float sd(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  void main(){ vec2 p = (v - .5) * (sz + 2. * pad); float d = sd(p, sz * .5, min(r, min(sz.x, sz.y) * .5)); vec2 q = p / sz + .5; if (line > 0.) d = abs(d + line * .5) - line * .5;
    float w = max(fwidth(d), 1e-5), k = soft > 0. ? pow(1. - smoothstep(-soft, soft, d), 1.6) : 1. - smoothstep(-w * .6, w * .6, d); vec3 c = col;
    if (mode > .5) { vec4 t = texture2D(map, crop.xy + clamp(q, 0., 1.) * crop.zw, bias); if (mode < 1.5) c = mix(col, t.rgb, dim); else k *= t.a; }
    if (q.x < wipe.x || q.x > wipe.y || q.y < wipe.z || q.y > wipe.w) k = 0.;
    k *= a; if (k < .0005) discard; gl_FragColor = vec4(c * k, k); }`;
let blank = null;

// one flat piece. map = a picture on it; mask = a picture whose see-through-ness is used, in one colour; line = outline only; soft = shadow or glow
export function piece(o) {
  blank ||= new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  const pad = o.pad ?? (o.soft || 0) * 1.05, u = { map: { value: o.map || o.mask || blank }, sz: { value: new THREE.Vector2(o.w, o.h) }, crop: { value: new THREE.Vector4(0, 0, 1, 1) }, col: { value: new THREE.Color(o.color || "#ffffff") }, r: { value: o.r || 0 }, pad: { value: pad }, a: { value: o.a ?? 1 }, line: { value: o.line || 0 }, soft: { value: o.soft || 0 }, mode: { value: o.map ? 1 : o.mask ? 2 : 0 }, bias: { value: o.bias ?? -0.7 }, dim: { value: 1 }, wipe: { value: new THREE.Vector4(-9, 9, -9, 9) } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor }));
  m.scale.set(o.w + 2 * pad, o.h + 2 * pad, 1); m.position.set(o.x || 0, o.y || 0, o.z || 0); m.renderOrder = o.order ?? ++piece.n;
  return { m, u, w: o.w, h: o.h, get a() { return u.a.value; }, set a(x) { u.a.value = x; m.visible = x > 0.0005; },
    size(w, h, p = u.pad.value) { u.sz.value.set(w, h); u.pad.value = p; m.scale.set(w + 2 * p, h + 2 * p, 1); return this; }, at(x, y, z = 0) { m.position.set(x, y, z); return this; } };
}
piece.n = 0;
export function marker(o) {
  const u = { sz: { value: new THREE.Vector2(o.w, o.h) }, col: { value: new THREE.Color(o.color) }, r: { value: o.r }, p: { value: 0 }, a: { value: 1 }, dark: { value: o.dark ? 1 : 0 }, e: { value: o.edge } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: o.dark ? THREE.OneFactor : THREE.ZeroFactor, blendDst: o.dark ? THREE.OneMinusSrcColorFactor : THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    fragmentShader: `uniform vec2 sz; uniform vec3 col; uniform float r, p, a, dark, e; varying vec2 v; void main(){ vec2 q = (v - .5) * sz, h = abs(q) - sz * .5 + r; float d = length(max(h, 0.)) + min(max(h.x, h.y), 0.) - r, w = max(fwidth(d), 1e-5), k = 1. - smoothstep(-w * .6, w * .6, d), x = v.x * sz.x, at = p * (sz.x + e); k *= 1. - smoothstep(at - e, at, x); k *= a; gl_FragColor = vec4(dark > .5 ? col * k : mix(vec3(1.), col, k), 1.); }` }));
  m.scale.set(o.w, o.h, 1); m.position.set(o.x, o.y, o.z || 0); m.renderOrder = ++piece.n; return { m, u };
}

// a canvas that can be used as a picture on a piece. again() after drawing on it
export function sheet(w, h) {
  const c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h); const g = c.getContext("2d", { willReadFrequently: false }), t = new THREE.CanvasTexture(c); g.imageSmoothingQuality = "high";
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return { c, g, t, again() { t.needsUpdate = true; } };
}
// words as a piece, sized in pixels of a 1080 high picture. base = how far the baseline sits under the middle
export function words(str, { font = "Pack Sans", px = 80, weight = 600, style = "normal", color = "#1E1B18", track: ls = 0, parent, order } = {}) {
  const K = 3, f = `${style} ${weight} ${px * K}px "${font}", "Pack Sans", sans-serif`, probe = document.createElement("canvas").getContext("2d"); probe.font = f; probe.letterSpacing = ls * px * K + "px"; probe.wordSpacing = (style === "normal" ? 0.08 : 0) * px * K + "px"; const w = probe.measureText(str).width, pad = px * K * 0.35, up = px * K * 1.1, down = px * K * 0.42;
  const s = sheet(Math.min(w + pad * 2, 8000), up + down); s.g.font = f; s.g.letterSpacing = ls * px * K + "px"; s.g.wordSpacing = probe.wordSpacing; s.g.fillStyle = "#fff"; s.g.fillText(str, pad, up); s.again();
  const W = s.c.width / K / 100, H = s.c.height / K / 100, p = piece({ w: W, h: H, mask: s.t, color, order }); p.adv = w / K / 100; p.base = (up / K / 100) - H / 2; p.inset = pad / K / 100; p.put = (left, baseline, z = 0) => p.at(left - p.inset + W / 2, baseline + p.base, z); parent?.add(p.m); return p;
}
export async function picture(src) { const im = new Image(); im.src = src; await im.decode(); return im; }
// a moving picture (video) or a still one, drawn on demand at any second
export async function footage(src, kind) {
  if (kind !== "video") { const im = await picture(src); const s0 = Math.min(1, 4096 / Math.max(im.naturalWidth, im.naturalHeight)); return { w: im.naturalWidth || 1600, h: im.naturalHeight || 900, seconds: 0, still: true, k: s0, async go() {}, draw: (g, ...a) => g.drawImage(im, ...a) }; }
  const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = src;
  await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error("This browser cannot play that video. Save it as an MP4 (H.264) and try again.")); });
  if (!isFinite(v.duration)) { v.currentTime = 1e7; await new Promise((r) => (v.onseeked = r)); }
  const len = v.duration; let now = -1; return { w: v.videoWidth, h: v.videoHeight, seconds: len, still: false, el: v, k: 1, async go(t) { t = clamp(t, 0, Math.max(0, len - 0.04)) + 0.002; if (Math.abs(t - now) < 0.004) return; now = t; v.currentTime = t; await new Promise((r) => { v.onseeked = r; }); }, draw: (g, ...a) => g.drawImage(v, ...a) };
}
// the strongest colours in a picture, for a background that belongs to it
export function colours(canvas, all) {
  const s = 96, c = document.createElement("canvas"); c.width = c.height = s; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(canvas, 0, 0, s, s); const d = g.getImageData(0, 0, s, s).data, bins = Array.from({ length: 24 }, () => [0, 0, 0, 0]), col = new THREE.Color(), hsl = {}; let dark = 0;
  for (let i = 0; i < d.length; i += 4) { col.setRGB(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255); col.getHSL(hsl, THREE.LinearSRGBColorSpace); const vivid = hsl.s * (1 - Math.abs(2 * hsl.l - 1)), b = bins[Math.floor(hsl.h * 23.999)]; if (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2] < 90) dark++; if (vivid < 0.16 || (!all && hsl.h > 0.015 && hsl.h < 0.125 && hsl.s < 0.8)) continue; b[0] += vivid * d[i]; b[1] += vivid * d[i + 1]; b[2] += vivid * d[i + 2]; b[3] += vivid; }
  const hex = (b) => "#" + [0, 1, 2].map((i) => Math.round(b[i] / b[3]).toString(16).padStart(2, "0")).join(""), best = bins.filter((b) => b[3] > s * s * 0.004).sort((a, b) => b[3] - a[3]).map(hex); return { best, dark: dark / (s * s) > 0.5 };
}
export const lively = (hex, l = 0.56, s = 0.72) => { const c = new THREE.Color(hex), h = {}; c.getHSL(h, THREE.SRGBColorSpace); return "#" + c.setHSL(h.h, Math.max(h.s, s), l, THREE.SRGBColorSpace).getHexString(); };
export const lum = (hex) => { const c = new THREE.Color(hex).convertLinearToSRGB(); return 0.3 * c.r + 0.59 * c.g + 0.11 * c.b; };

// the pointer: a plain arrow whose tip is at 0,0
export function pointer(size = 0.5) {
  const K = 400, s1 = sheet(K, K), s2 = sheet(K, K), shape = (g) => { g.beginPath(); [[90, 50], [90, 290], [146, 238], [182, 322], [228, 302], [192, 220], [268, 216]].forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); };
  for (const s of [s1, s2]) { s.g.lineJoin = "round"; s.g.fillStyle = s.g.strokeStyle = "#fff"; shape(s.g); s.g.fill(); if (s === s1) { s.g.lineWidth = 26; s.g.stroke(); } s.again(); }
  const sh = sheet(K, K); sh.g.filter = "blur(14px)"; sh.g.fillStyle = "#fff"; sh.g.translate(8, 20); shape(sh.g); sh.g.fill(); sh.again();
  const G = new THREE.Group(), k = size / 0.68, ox = (0.5 - 90 / K) * k, oy = -(0.5 - 50 / K) * k, o = { w: k, h: k, x: ox, y: oy }, c = piece({ ...o, mask: sh.t, color: "#1b2046", a: 0.35, order: 900 }), a = piece({ ...o, mask: s1.t, order: 901 }), b = piece({ ...o, mask: s2.t, color: "#141216", order: 902 }); G.add(c.m, a.m, b.m);
  return { g: G, fade(x) { c.a = 0.35 * x; a.a = x; b.a = x; } };
}

// the background: plain (neutral), glow (two soft colours), green (to cut out in an editor), any colour, or a picture
const imageMap = (im) => { const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.min(1, 2560 / w), s = sheet(w * k, h * k); s.g.drawImage(im, 0, 0, s.c.width, s.c.height); s.again(); return s; };
export function blurred(canvas) { const a = sheet(480, 480 * canvas.height / canvas.width), g = a.g; g.filter = "blur(26px) saturate(1.25)"; g.drawImage(canvas, -40, -40, a.c.width + 80, a.c.height + 80); g.filter = "none"; g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(0, 0, a.c.width, a.c.height); return a.c; }
// the lens: the page goes gently out of focus, more the further it is from one thing, which stays sharp with a thin line on its edge.
// The soft pictures are made once with a real blur, so nothing doubles or smears
export function haze(o) {
  const wide = Math.min(1600, o.canvas.width), A = sheet(wide, wide * o.canvas.height / o.canvas.width), Z = sheet(wide / 2, wide / 2 * o.canvas.height / o.canvas.width), draw = (s, px) => { const g = s.g, w = s.c.width, h = s.c.height; g.filter = "none"; g.drawImage(o.canvas, 0, 0, w, h); g.filter = `blur(${px.toFixed(2)}px)`; g.drawImage(o.canvas, -px * 2, -px * 2, w + px * 4, h + px * 4); g.filter = "none"; s.again(); };
  const u = { map: { value: o.map }, m1: { value: A.t }, m2: { value: Z.t }, sz: { value: new THREE.Vector2(o.w, o.h) }, r: { value: o.r || 0 }, c: { value: new THREE.Vector4(0, 0, 1, 1) }, cr: { value: 0.5 }, amt: { value: 0 }, win: { value: 0 }, pass: { value: 0 }, reach: { value: 1 }, line: { value: 0.03 }, c1: { value: new THREE.Color(o.ring || "#E0477A") } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    fragmentShader: `uniform sampler2D map, m1, m2; uniform vec2 sz; uniform vec4 c; uniform vec3 c1; uniform float r, cr, amt, win, pass, reach, line; varying vec2 v; float sd(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
    void main(){ vec2 p = (v - .5) * sz; float e = sd(p, sz * .5, min(r, min(sz.x, sz.y) * .5)), w = max(fwidth(e), 1e-5), page = 1. - smoothstep(-w * .6, w * .6, e), d = sd(p - c.xy, c.zw * .5, cr), w2 = max(fwidth(d), 1e-5), in_ = (1. - smoothstep(-w2 * .6, w2 * .6, d)) * win, z = amt * mix(mix(.42, 1., smoothstep(0., reach, d)), pass, in_);
      vec3 s0 = texture2D(map, v).rgb, s1 = texture2D(m1, v).rgb, s2 = texture2D(m2, v).rgb, t = z < .5 ? mix(s0, s1, z * 2.) : mix(s1, s2, z * 2. - 1.); float k = page * smoothstep(0., .02, z), ring = (1. - smoothstep(line * .5 - w2 * .6, line * .5 + w2 * .6, abs(d))) * win;
      vec3 col = c1 * ring + t * k * (1. - ring); float al = ring + k * (1. - ring); if (al < .002) discard; gl_FragColor = vec4(col, al); }` }));
  let soft = 0; m.scale.set(o.w, o.h, 1); m.position.z = 0.003; m.renderOrder = ++piece.n; m.visible = false;
  return { m, u, softness(x) { soft = x; }, refresh() { if (m.visible || u.amt.value > 0) { draw(A, soft * 0.5 * A.c.width / o.w); draw(Z, soft * Z.c.width / o.w); } }, set(b, round, amt, win, pass) { u.c.value.set((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, b[2] - b[0], b[3] - b[1]); u.cr.value = round; u.amt.value = amt; u.win.value = win; u.pass.value = pass; m.visible = amt > 0.004 || win > 0.004; } };
}
export function stage(canvas, o) {
  const B = o.background, pictured = o.backImage ? imageMap(o.backImage) : null; if (B === "plain") { const t = new THREE.Color(o.calm?.tint ? lively(o.calm.tint, 0.8, 0.3) : "#E9DFD2"), g = new THREE.Color(o.calm?.pale ? "#E9E5DF" : "#F1EEE9"); o = { ...o, ground: "#" + g.clone().lerp(t, 0.1).getHexString(), colors: ["#" + g.clone().lerp(t, 0.34).multiplyScalar(0.8).getHexString(), "#FFFFFF"], glow: 0.75 }; } else if (B && typeof B === "string" && B !== "glow" && !pictured) o = { ...o, ground: B === "plain" || B === "blur" ? "#F2F1EE" : B === "green" ? "#00FF00" : B, glow: 0 };
  const W = o.width, H = o.height, VW = (VH * W) / H; canvas.width = W; canvas.height = H;
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }); gl.setPixelRatio(1); gl.setSize(W, H, false); gl.setClearColor(0, 0); gl.autoClear = false;
  const world = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 300), opt = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false }, one = new THREE.WebGLRenderTarget(W, H, opt), sum = new THREE.WebGLRenderTarget(W, H, { ...opt, type: THREE.FloatType }), flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), vs = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }";
  const quad = (fs, u, e) => { const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, transparent: true, ...e }), q = new THREE.Scene(); q.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); return { q, u: m.uniforms }; };
  const adder = quad("uniform sampler2D t; uniform float w; varying vec2 v; void main(){ gl_FragColor = texture2D(t, v) * w; }", { t: { value: one.texture }, w: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
  const s3 = (c) => { const q = new THREE.Color(c).convertLinearToSRGB(); return new THREE.Vector3(q.r, q.g, q.b); };
  const shower = quad(`uniform sampler2D t, im; uniform vec3 g, a, b; uniform float asp, s, now, hi, ia; uniform vec2 sh; varying vec2 v;
    vec3 enc(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(vec3(.0031308), c)); } float glow(vec2 p, float r){ float d = 1. - clamp(length(p) / r, 0., 1.); return d * d * (3. - 2. * d); }
    void main(){ vec2 p = vec2((v.x - .5) * asp, v.y - .5) + sh; float m = max(asp, 1.); vec3 bg = mix(g, b, s * glow(p - vec2(-.5 * asp + .24 + .06 * sin(now * .4), .34), .62 * m)); bg = mix(bg, a, s * glow(p - vec2(.5 * asp - .2 - .06 * sin(now * .4), -.38), .66 * m));
      if (hi > .5) { vec2 z = (ia > asp ? vec2(asp / ia, 1.) : vec2(1., ia / asp)) * .95; bg = enc(texture2D(im, (v - .5) * z + .5 + clamp(sh * .12, vec2(-.02), vec2(.02))).rgb); }
      vec4 c = texture2D(t, v); vec3 k = c.a > .0005 ? enc(min(c.rgb / c.a, vec3(1.))) : vec3(0.); vec3 o = mix(bg, k, clamp(c.a, 0., 1.)); float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5; gl_FragColor = vec4(o + n / 255., 1.); }`,
    { t: { value: sum.texture }, im: { value: pictured?.t || null }, hi: { value: pictured ? 1 : 0 }, ia: { value: pictured ? pictured.c.width / pictured.c.height : 1 }, g: { value: s3(o.ground || "#FAFAFE") }, a: { value: s3(o.colors?.[0] || "#8FA8FF") }, b: { value: s3(o.colors?.[1] || "#FF9BC8") }, asp: { value: W / H }, s: { value: o.glow ?? 0.62 }, now: { value: 0 }, sh: { value: new THREE.Vector2() } }, { blending: THREE.NoBlending });
  const tgt = new THREE.Vector3(), pos = new THREE.Vector3(), rt = new THREE.Vector3(), up = new THREE.Vector3(), fw = new THREE.Vector3(), near = new THREE.Vector3();
  // pose(t) moves the pieces and says where the camera is: x, y, z = what it looks at, d = how far, az / el / roll in degrees, lens = how soft things out of focus go, f = focus distance
  function film(t, pose) {
    const a = pose(t), b0 = pose(t - 0.5 / o.fps), move = Math.abs(Math.log(a.d / b0.d)) * 700 + (Math.hypot(a.x - b0.x, a.y - b0.y) / a.d) * 2600, lens = a.lens || 0;
    let n = Math.round(clamp((20 + move * 1.2 + lens * 150) * (o.quality || 1), 12, 220)); if (n % 59 === 0 || n % 101 === 0) n++;
    gl.setRenderTarget(sum); gl.clear(); adder.u.w.value = 1 / n;
    for (let i = 0; i < n; i++) {
      const p = pose(t + ((i + 0.5) / n - 0.5) / (2 * o.fps)); const j = (i * 101) % n, r = Math.sqrt((j + 0.5) / n) * (p.lens || 0), g = j * GOLD, az = (p.az || 0) * rad, el = (p.el || 0) * rad, ro = (p.roll || 0) * rad;
      tgt.set(p.x, p.y, p.z || 0); pos.set(tgt.x + p.d * Math.sin(az) * Math.cos(el), tgt.y + p.d * Math.sin(el), tgt.z + p.d * Math.cos(az) * Math.cos(el));
      cam.setViewOffset(W, H, ((i * 0.61803) % 1) - 0.5, (((i + 0.5) / n + 0.37) % 1) - 0.5, W, H); cam.up.set(Math.sin(ro), Math.cos(ro), 0); cam.position.copy(pos); cam.lookAt(tgt); cam.updateMatrixWorld();
      if (r > 0) { rt.setFromMatrixColumn(cam.matrixWorld, 0); up.setFromMatrixColumn(cam.matrixWorld, 1); cam.getWorldDirection(fw); near.copy(pos).addScaledVector(fw, p.f || p.d); cam.position.copy(pos).addScaledVector(rt, r * Math.cos(g)).addScaledVector(up, r * Math.sin(g)); cam.lookAt(near); cam.updateMatrixWorld(); }
      gl.setRenderTarget(one); gl.clear(); gl.render(world, cam); gl.setRenderTarget(sum); gl.render(adder.q, flat);
    }
    shower.u.now.value = t; shower.u.sh.value.set((a.x / a.d) * 0.16, (a.y / a.d) * 0.16); gl.setRenderTarget(null); gl.render(shower.q, flat); return n;
  }
  return { world, cam, gl, film, W, H, VW, VH, THREE, add: (...p) => { p.forEach((q) => world.add(q.m || q)); return p[0]; }, group: () => { const g = new THREE.Group(); world.add(g); return g; } };
}
