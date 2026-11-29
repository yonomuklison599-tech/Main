// « La guerre des guirlandes » (vidéo famille) — rendu déterministe : window.render(t)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
await Promise.all([document.fonts.load("900 64px 'Inter Display'"), document.fonts.load("800 34px 'Inter Display'")]);

const HD = new URLSearchParams(location.search).has('hd'), CLEAN = new URLSearchParams(location.search).has('clean');   // ?clean : image sans habillage (photo de profil)
const W = 1080, H = 1920, VO = 0.15, GW = HD ? 1080 : 720, GH = HD ? 1920 : 1280;
const glc = document.getElementById('gl'); glc.width = GW; glc.height = GH;
const out = document.getElementById('out'), g = out.getContext('2d');
let CAP = [], E = {}, END = 0, SHOTS = [];

// ---------------------------------------------------------------- utilitaires
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = k => (k = clamp(k), k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const easeBack = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const win = (t, a, b, f = .2) => seg(t, a, a + f) * (1 - seg(t, b - f, b));
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647, (seed - 1) / 2147483646); }
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, metalness: 0, ...o });
const BLOCKERS = [];   // objets qui bloquent la caméra (anti-occlusion)
const box = (w, h, d, m, r = 0) => { const geo = r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d); const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; return o; };
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function textTex(lines, { w = 1024, h = 512, bg = '#fff8e8', fg = '#2a1c08', border = '#d4462f', size = 110 } = {}) {
  return canvasTex(w, h, c => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = border; c.lineWidth = 26; c.strokeRect(13, 13, w - 26, h - 26);
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `900 ${size}px 'Inter Display'`;
    lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.08)); });
}

// ---------------------------------------------------------------- moteur
const AVATAR = new URLSearchParams(location.search).has('avatar');   // ?avatar : Tom seul sur fond transparent (photo de profil)
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true, alpha: AVATAR });
renderer.setPixelRatio(1); renderer.setSize(GW, GH, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xcfe7ff, 160, 900);
const camera = new THREE.PerspectiveCamera(40, W / H, .05, 4000);
const composer = new EffectComposer(renderer); composer.setSize(GW, GH); composer.addPass(new RenderPass(scene, camera));
const FAST = new URLSearchParams(location.search).has('fast');   // ?fast : sans occlusion ambiante (vérification rapide)
const gtao = new GTAOPass(scene, camera, GW, GH); gtao.blendIntensity = .85; gtao.updateGtaoMaterial({ radius: .9, distanceExponent: 1.5, thickness: 1.2, scale: 1.1, samples: 16 }); gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
if (!FAST) composer.addPass(gtao);
const bloom = new UnrealBloomPass(new THREE.Vector2(GW / 2, GH / 2), .28, .45, .92); composer.addPass(bloom);
const bokeh = new BokehPass(scene, camera, { focus: 6, aperture: .0025, maxblur: .006 }); composer.addPass(bokeh);
composer.addPass(new OutputPass());
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.14 }, con: { value: 1.06 }, warm: { value: .03 }, sep: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, con, warm, sep; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(.299,.587,.114)); vec3 r = mix(vec3(l), c.rgb, sat); r = (r - .5) * con + .5; r += vec3(warm, warm * .4, -warm * .6); r = mix(r, vec3(l * 1.08, l * .9, l * .68) + .04, sep); gl_FragColor = vec4(clamp(r, 0., 1.), c.a); }' });
composer.addPass(grade);
const hemi = new THREE.HemisphereLight(0xd6ecff, 0xb89a70, 1.35); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe6c2, 2.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.radius = 6; sun.shadow.blurSamples = 12; sun.shadow.normalBias = .03;
scene.add(sun, sun.target);
const camLight = new THREE.PointLight(0xffffff, 6, 14, 1.6); let CAMI = 6; scene.add(camLight);
const rim = new THREE.DirectionalLight(0xbfe0ff, 1.4); scene.add(rim, rim.target);
const SUN_DIR = V(.45, .8, .4).normalize();

// ciel + nuages
const skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color('#3f8fe6') }, mid: { value: new THREE.Color('#8cc6f5') }, bot: { value: new THREE.Color('#dff0ff') } },
  vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: 'uniform vec3 top, mid, bot; varying vec3 vp; void main(){ float h = vp.y; vec3 c = h > .1 ? mix(mid, top, smoothstep(.1,.6,h)) : mix(bot, mid, smoothstep(-.05,.1,h)); gl_FragColor = vec4(c,1.); }' });
scene.add(new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), skyMat));
const cloudMat = mat('#ffffff', { roughness: 1 });
function cloud(x, y, z, s) { const c = new THREE.Group(); c.position.set(x, y, z); const r = rng(Math.round(Math.abs(x * 7 + z)) + 1);
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry((3 + r() * 2.5) * s, 16, 10), cloudMat); b.scale.y = .75; b.position.set((i - 2) * 3.6 * s, (i === 2 ? 1.6 : r()) * s, (r() - .5) * 3 * s); c.add(b); }
  const base = new THREE.Mesh(new THREE.CylinderGeometry(8 * s, 8 * s, 1.2 * s, 20), cloudMat); base.scale.z = .45; base.position.y = -1.6 * s; c.add(base);
  scene.add(c); return c; }
{ const r = rng(5); for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = 150 + r() * 500; cloud(Math.cos(a) * d, 110 + r() * 140, Math.sin(a) * d, 1.6 + r() * 1.6); } }
// couche de nuages traversée par Lou et Tom

// sol, rue, trottoirs pavés, place
const cobble = canvasTex(256, 256, c => { c.fillStyle = '#b9b2a6'; c.fillRect(0, 0, 256, 256); const r = rng(9);
  for (let y = 0; y < 256; y += 32) for (let x = (y / 32 % 2) * 16; x < 272; x += 32) { const v = 195 + r() * 40; c.fillStyle = `rgb(${v},${v - 6},${v - 16})`; c.beginPath(); c.roundRect(x - 14, y + 2, 28, 28, 6); c.fill(); } });
cobble.wrapS = cobble.wrapT = THREE.RepeatWrapping;
const ground = box(2000, 1, 2000, mat('#6cbf4f')); ground.position.y = -.5; scene.add(ground);
const road = box(300, .1, 9, mat('#4a4d55')); road.position.set(0, .05, 0); scene.add(road);
for (let x = -140; x < 150; x += 8) { const l = box(3, .02, .35, mat('#f0ead0')); l.position.set(x, .12, 0); scene.add(l); }
for (const z of [-6, 6]) { const tx = cobble.clone(); tx.repeat.set(100, 1); tx.needsUpdate = true; const s = box(300, .3, 3, mat('#ffffff', { map: tx })); s.position.set(0, .15, z); scene.add(s); }
const PLAZA = V(0, 0, -32);
{ const tx = cobble.clone(); tx.repeat.set(12, 9); tx.needsUpdate = true; const p = box(50, .2, 36, mat('#f3dcc4', { map: tx })); p.position.set(0, .1, -32); scene.add(p);
  const alley = box(14, .2, 6, mat('#f3dcc4', { map: tx })); alley.position.set(0, .1, -10.5); scene.add(alley); }
function groundY(x, z) {
  if (Math.abs(x) > 200 || z > 200) return .2;
  if (Math.abs(x) < 25 && z < -13 && z > -50) return .2;
  if (Math.abs(x) < 7 && z <= -7.5 && z >= -13.5) return .2;
  if (Math.abs(z) >= 4.5 && Math.abs(z) <= 7.5) return .3;
  if (Math.abs(z) < 4.5) return .1;
  return 0;
}

// montagnes low-poly enneigées
{ const r = rng(41); for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.283 + r() * .2, d = 800 + r() * 200, h = 180 + r() * 180;
  const m = new THREE.Mesh(new THREE.ConeGeometry(h * .9, h, 6), mat('#7d9ac0', { flatShading: true })); m.position.set(Math.cos(a) * d, h / 2 - 20, Math.sin(a) * d); m.rotation.y = r() * 3; scene.add(m);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(h * .32, h * .36, 6), mat('#ffffff', { flatShading: true })); cap.position.set(m.position.x, h - 20 - h * .18, m.position.z); cap.rotation.y = m.rotation.y; scene.add(cap); } }
// arbres ronds
{ const r = rng(11); for (let i = 0; i < 120; i++) { const a = r() * 6.283, d = 110 + r() * 500; const x = Math.cos(a) * d, z = Math.sin(a) * d;
  const tr = box(1.2, 4, 1.2, mat('#7a5230')); tr.position.set(x, 2, z); scene.add(tr); const s = 4 + r() * 3;
  const f = box(s, s, s, mat(r() > .5 ? '#3f9a3a' : '#57b146'), .6); f.position.set(x, 4 + s / 2, z); scene.add(f); } }

// ---------------------------------------------------------------- bâtiments
const WIN = mat('#5f7f9f', { roughness: .2, metalness: .3, emissive: new THREE.Color('#ffc66a'), emissiveIntensity: 0 });
function makeHouse({ w = 9.2, h = 8, d = 8, wall = '#e9d8b8', roof = '#5a3a32', shutter = '#3b6ea8' }) {
  const grp = new THREE.Group(); const M = c => mat(c);
  const body = box(w, h, d, M(wall), .3); body.position.y = h / 2; grp.add(body); BLOCKERS.push(body);
  const r1 = box(w + .15, .5, d * .62, M(roof), .2); r1.position.set(0, h + 1.2, d * .25); r1.rotation.x = -.6; grp.add(r1);
  const r2 = box(w + .15, .5, d * .62, M(roof), .2); r2.position.set(0, h + 1.2, -d * .25); r2.rotation.x = .6; grp.add(r2);
  const gab = box(w - .2, 2.2, d * .3, M(wall)); gab.position.set(0, h + .9, 0); grp.add(gab);
  const dr = box(1.6, 2.8, .2, M('#6b4423')); dr.position.set(0, 1.4, d / 2 + .05); grp.add(dr);
  const frameM = M('#fbf6ec'), shutM = M(shutter), glass = WIN;
  const rows = h > 7.5 ? 2 : 1;
  for (let rr = 0; rr < rows; rr++) { const y = rows === 2 ? (rr ? h * .78 : h * .42) : h * .62;
    for (const x of [-w / 3, w / 3]) {
      const fr = box(1.75, 1.65, .16, frameM); fr.position.set(x, y, d / 2 + .02); grp.add(fr);
      const wi = box(1.4, 1.3, .2, glass); wi.position.set(x, y, d / 2 + .05); grp.add(wi);
      for (const sx of [-1, 1]) { const sh = box(.45, 1.4, .1, shutM); sh.position.set(x + sx * 1.15, y, d / 2 + .06); grp.add(sh); }
      const sill = box(1.9, .15, .4, frameM); sill.position.set(x, y - .85, d / 2 + .15); grp.add(sill);
      if ((rr + Math.round(x)) % 2 === 0) { const fb = box(1.5, .35, .4, M('#7a4a2a')); fb.position.set(x, y - .62, d / 2 + .28); grp.add(fb);
        for (let k = -1; k <= 1; k++) { const fl = box(.35, .3, .3, M(['#ff5d7a', '#ffd23f', '#ff8a3d'][k + 1])); fl.position.set(x + k * .45, y - .32, d / 2 + .3); grp.add(fl); } } } }
  const corn = box(w + .1, .35, d + .2, frameM); corn.position.y = h + .1; grp.add(corn);
  scene.add(grp); return grp;
}
const houses = [];
{ const cols = ['#d9473f', '#f2c14e', '#3fa66b', '#ef8a3a', '#5b8fd9', '#e9e1cf', '#c95b8f', '#f6d7a7'], shut = ['#2f6b3f', '#3b6ea8', '#8a3a2a', '#2a4a7a'];
  let i = 0; for (const z of [-12.5, 12.5]) for (let x = -85; x <= 60; x += 9.4) {
    if (z < 0 && x > -25 && x < 25) continue;          // ouverture vers la place
    const hs = makeHouse({ h: 7 + ((i * 5) % 4) * 1.2, wall: cols[i % 8], shutter: shut[i % 4] }); hs.position.set(x, 0, z); hs.rotation.y = z > 0 ? Math.PI : 0; houses.push(hs); i++; } }

let SEPIA = 0;
// ================================================================ « LE COMPTEUR » — personnages v2 (coudes, visages HD animés, objets en main)
const FACES2 = {};
function faceTex2(expr, iris = '#5a3a22', talk = 0, lashes = false, fh = null) {
  const key = expr + iris + talk + lashes + (fh || ''); if (FACES2[key]) return FACES2[key];
  return FACES2[key] = canvasTex(512, 512, (c) => {
    c.clearRect(0, 0, 512, 512); const L = 176, R = 336, EY = 224, K = '#1a1410';
    const eye = (x, y, open = 1, look = 0) => { const ry = 50 * open; c.save(); c.beginPath(); c.ellipse(x, y, 40, ry, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.clip();
      const ix = x + look * 10, iy = y + 6; const gr = c.createRadialGradient(ix, iy - 8, 4, ix, iy, 30); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, iris); gr.addColorStop(1, '#120c0a');
      c.fillStyle = gr; c.beginPath(); c.arc(ix, iy, 30, 0, 7); c.fill(); c.fillStyle = '#0a0606'; c.beginPath(); c.arc(ix, iy, 14, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(ix + 10, iy - 12, 9, 0, 7); c.fill(); c.beginPath(); c.arc(ix - 9, iy + 10, 4, 0, 7); c.fill();
      c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(x - 44, y - ry, 88, ry * .5); c.restore();
      c.strokeStyle = K; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.ellipse(x, y, 40, ry, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
      if (lashes) { c.lineWidth = 7; c.beginPath(); c.moveTo(x + (x > 256 ? 34 : -34), y - ry * .7); c.lineTo(x + (x > 256 ? 52 : -52), y - ry * .95); c.stroke(); } };
    const closed = (x, y, up = true) => { c.strokeStyle = K; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); if (up) c.arc(x, y + 12, 32, 1.15 * Math.PI, 1.85 * Math.PI); else c.arc(x, y - 8, 32, .15 * Math.PI, .85 * Math.PI); c.stroke();
      if (lashes && !up) { c.lineWidth = 6; for (const a of [.3, .5, .7]) { c.beginPath(); c.moveTo(x + Math.cos(Math.PI * a) * 32, y - 8 + Math.sin(Math.PI * a) * 32); c.lineTo(x + Math.cos(Math.PI * a) * 44, y + Math.sin(Math.PI * a) * 44); c.stroke(); } } };
    const brow = (x, y, a, lift = 0) => { c.strokeStyle = '#2a1a10'; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 34, y + a + lift); c.quadraticCurveTo(x, y - 12 + lift, x + 34, y - a + lift); c.stroke(); };
    const blush = (a = .35) => { c.fillStyle = `rgba(255,110,130,${a})`; for (const x of [110, 402]) { c.beginPath(); c.ellipse(x, 300, 40, 22, 0, 0, 7); c.fill(); } };
    const tears = () => { for (const x of [L - 10, R + 10]) { const gr = c.createLinearGradient(0, EY + 40, 0, EY + 220); gr.addColorStop(0, 'rgba(140,210,255,.95)'); gr.addColorStop(1, 'rgba(140,210,255,.2)'); c.fillStyle = gr; c.beginPath(); c.moveTo(x - 9, EY + 44); c.quadraticCurveTo(x - 14, EY + 150, x, EY + 200); c.quadraticCurveTo(x + 14, EY + 150, x + 9, EY + 44); c.fill(); } };
    const nose = () => { c.strokeStyle = 'rgba(120,60,40,.45)'; c.lineWidth = 7; c.beginPath(); c.moveTo(250, 268); c.quadraticCurveTo(266, 290, 248, 296); c.stroke(); };
    const mouthOpen = (wdt, h, teeth = true, tongue = true) => { c.fillStyle = '#5a1420'; c.beginPath(); c.moveTo(256 - wdt, 340); c.quadraticCurveTo(256, 334, 256 + wdt, 340); c.quadraticCurveTo(256, 340 + h * 1.5, 256 - wdt, 340); c.fill();
      c.save(); c.clip(); if (teeth) { c.fillStyle = '#fff'; c.fillRect(256 - wdt, 330, wdt * 2, 16); } if (tongue) { c.fillStyle = '#e06a7a'; c.beginPath(); c.ellipse(256, 340 + h, wdt * .6, h * .45, 0, 0, 7); c.fill(); } c.restore(); };
    const line = (pts, w_ = 12) => { c.strokeStyle = K; c.lineWidth = w_; c.lineCap = 'round'; c.beginPath(); c.moveTo(pts[0], pts[1]); c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); c.stroke(); };
    nose();
    if (fh) { const hairFill = (pathFn, n, a0 = .8) => { c.save(); pathFn(); c.clip(); c.globalAlpha = a0 * .55; c.fillStyle = fh; c.fillRect(0, 0, 512, 512); c.globalAlpha = a0;
        const r = (k) => { const x = Math.sin(k * 12.9898) * 43758.5453; return x - Math.floor(x); }; c.strokeStyle = fh; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = 150 + r(i) * 212, y = 290 + r(i + 99) * 200; c.lineWidth = 2 + r(i + 7) * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (x - 256) * .04, y + 7 + r(i + 3) * 6); c.stroke(); } c.restore(); };
      // barbe de 3 jours très légère (joues + mâchoire)
      c.save(); c.globalAlpha = .1; c.fillStyle = fh; c.beginPath(); c.moveTo(140, 330); c.quadraticCurveTo(150, 470, 256, 486); c.quadraticCurveTo(362, 470, 372, 330); c.quadraticCurveTo(330, 400, 256, 404); c.quadraticCurveTo(182, 400, 140, 330); c.fill(); c.restore();
      // moustache
      hairFill(() => { c.beginPath(); c.moveTo(194, 350); c.quadraticCurveTo(206, 318, 256, 318); c.quadraticCurveTo(306, 318, 318, 350); c.quadraticCurveTo(300, 340, 256, 340); c.quadraticCurveTo(212, 340, 194, 350); c.closePath(); }, 260, .95);
      // bouc : mouche + menton, raccordé aux coins de la bouche
      hairFill(() => { c.beginPath(); c.moveTo(246, 378); c.quadraticCurveTo(256, 372, 266, 378); c.lineTo(264, 392); c.quadraticCurveTo(256, 396, 248, 392); c.closePath(); c.moveTo(222, 404); c.quadraticCurveTo(256, 396, 290, 404); c.quadraticCurveTo(300, 444, 284, 470); c.quadraticCurveTo(256, 486, 228, 470); c.quadraticCurveTo(212, 444, 222, 404); c.closePath(); }, 420, .85);
      c.save(); c.globalAlpha = .35; c.strokeStyle = fh; c.lineWidth = 7; c.lineCap = 'round'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(256 + sx * 60, 352); c.quadraticCurveTo(256 + sx * 52, 392, 256 + sx * 34, 412); c.stroke(); } c.restore(); }
    const M = () => { if (talk) { mouthOpen(36, 18 + talk * 16); return true; } return false; };
    switch (expr) {
      case 'smile': eye(L, EY); eye(R, EY); brow(L, 150, 4); brow(R, 150, -4); blush(); if (!M()) line(fh ? [212, 350, 256, 374, 300, 350] : [206, 336, 256, 380, 306, 336]); break;
      case 'happy': closed(L, EY); closed(R, EY); brow(L, 146, 4); brow(R, 146, -4); blush(.5); if (!M()) mouthOpen(52, 34); break;
      case 'tender': eye(L, EY + 6, .7); eye(R, EY + 6, .7); brow(L, 152, -6); brow(R, 152, 6); blush(.45); if (!M()) line([216, 340, 256, 366, 296, 340]); break;
      case 'sad': eye(L, EY + 4, .85, -.3); eye(R, EY + 4, .85, -.3); brow(L, 150, -12, 4); brow(R, 150, 12, 4); if (!M()) line([216, 372, 256, 344, 296, 372]); break;
      case 'cry': eye(L, EY + 4, .7); eye(R, EY + 4, .7); brow(L, 150, -14, 4); brow(R, 150, 14, 4); tears(); blush(.5); if (!M()) mouthOpen(30, 22, false, false); break;
      case 'shock': eye(L, EY, 1.25); eye(R, EY, 1.25); brow(L, 120, 0); brow(R, 120, 0); if (!M()) { c.fillStyle = '#4a1020'; c.beginPath(); c.ellipse(256, 364, 26, 36, 0, 0, 7); c.fill(); } break;
      case 'worried': eye(L, EY, 1); eye(R, EY, 1); brow(L, 140, -14); brow(R, 140, 14); if (!M()) line([220, 368, 256, 352, 292, 368]); break;
      case 'focus': eye(L, EY + 6, .65, .5); eye(R, EY + 6, .65, .5); brow(L, 158, 10); brow(R, 158, -10); if (!M()) line([226, 356, 256, 356, 286, 352], 10); break;
      case 'smug': eye(L, EY + 6, .6); eye(R, EY + 6, .6); brow(L, 150, 8); brow(R, 146, -2); if (!M()) line([210, 350, 250, 368, 300, 334]); break;
      case 'laugh': closed(L, EY); closed(R, EY); brow(L, 140, 4); brow(R, 140, -4); blush(.55); mouthOpen(60, 44); break;
      case 'sleep': closed(L, EY, false); closed(R, EY, false); brow(L, 158, 0); brow(R, 158, 0); if (!M()) line([236, 350, 256, 356, 276, 350], 8); break;
      case 'love': eye(L, EY, .8); eye(R, EY, .8); brow(L, 146, -4); brow(R, 146, 4); blush(.65); if (!M()) line([206, 336, 256, 380, 306, 336]); break;
      case 'grumpy': eye(L, EY + 8, .62, .2); eye(R, EY + 8, .62, .2); brow(L, 166, -18); brow(R, 166, 18); c.strokeStyle = 'rgba(110,60,40,.45)'; c.lineWidth = 5; for (const y of [108, 124]) { c.beginPath(); c.moveTo(196, y); c.quadraticCurveTo(256, y - 8, 316, y); c.stroke(); } c.beginPath(); c.moveTo(250, 176); c.lineTo(254, 196); c.moveTo(262, 176); c.lineTo(258, 196); c.stroke();
        for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(256 + sx * 44, 300); c.quadraticCurveTo(256 + sx * 66, 340, 256 + sx * 58, 372); c.stroke(); } if (!M()) line([214, 368, 256, 348, 298, 368], 11); break;
      case 'neutral': default: eye(L, EY); eye(R, EY); brow(L, 150, 0); brow(R, 150, 0); if (!M()) line([226, 352, 256, 354, 286, 352], 10);
    }
  });
}
const ALL2 = [];
function makeChar2({ fh = null, skin = '#f2c79c', shirt = '#e8743b', pants = '#2f4f8f', hair = '#5a3a22', scale = 1, hairStyle = 'short', iris = '#5a3a22', lashes = false, shoe = '#f2f2f2', extras = null }) {
  const c = new THREE.Group(); const root = new THREE.Group(); c.add(root); root.scale.setScalar(scale * .5);
  const S = mat(skin, { roughness: .55 }), SH = mat(shirt, { roughness: .75 }), P = mat(pants), HM = mat(hair, { roughness: .6 }), SHO = mat(shoe, { roughness: .5 });
  const legs = [], arms = [], elbows = [], hands = [];
  for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(s * .5, 2, 0); root.add(hip); const l = box(.95, 2, 1, P, .16); l.position.y = -1; hip.add(l); const sn = box(1.02, .4, 1.3, SHO, .14); sn.position.set(0, -1.82, .14); hip.add(sn); legs.push(hip); }
  const torso = box(2, 2, 1.05, SH, .26); torso.position.y = 3; root.add(torso);
  const collar = box(1.1, .2, 1.08, mat(shade3(shirt, -.2)), .08); collar.position.y = 3.98; root.add(collar);
  for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(s * 1.5, 3.85, 0); root.add(sh); const up = box(.92, 1.15, .98, SH, .18); up.position.y = -.5; sh.add(up);
    const el = new THREE.Group(); el.position.y = -1.05; sh.add(el); const fo = box(.88, 1.05, .94, SH, .18); fo.position.y = -.45; el.add(fo);
    const hn = new THREE.Group(); hn.position.y = -1.05; el.add(hn); const palm = box(.84, .5, .9, S, .14); palm.position.y = -.1; hn.add(palm); const th = box(.26, .38, .3, S, .08); th.position.set(-s * .42, -.02, .28); hn.add(th);
    arms.push(sh); elbows.push(el); hands.push(hn); }
  const head = new THREE.Group(); head.position.y = 4.08; root.add(head);
  const hd = box(1.5, 1.42, 1.42, S, .42); hd.position.y = .7; head.add(hd);
  for (const s of [-1, 1]) { const ear = box(.16, .34, .26, S, .06); ear.position.set(s * .78, .66, 0); head.add(ear); }
  const faceM = new THREE.MeshBasicMaterial({ map: faceTex2('smile', iris, 0, lashes, fh), transparent: true }); const face = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.36), faceM); face.position.set(0, .68, .716); head.add(face);
  const hairG = new THREE.Group(); head.add(hairG);
  const H = (w_, h, d, x, y, z, r = .14) => { const b = box(w_, h, d, HM, r); b.position.set(x, y, z); hairG.add(b); return b; };
  if (hairStyle === 'curly') { H(1.6, .45, 1.55, 0, 1.42, 0); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8), HM); b.position.set(Math.cos(a) * .62, 1.6 + (i % 2) * .08, Math.sin(a) * .6); b.castShadow = true; hairG.add(b); } H(1.56, .7, .4, 0, 1.12, -.6); const f = H(1.3, .28, .3, 0, 1.28, .66, .1); f.rotation.x = .3; }
  if (hairStyle === 'short') { H(1.6, .5, 1.55, 0, 1.42, 0); H(1.58, .8, .4, 0, 1.06, -.6); const f = H(1.2, .25, .3, .1, 1.3, .66, .1); f.rotation.z = -.15; }
  if (hairStyle === 'long') { H(1.62, .5, 1.58, 0, 1.42, 0); H(1.62, 1.9, .45, 0, .6, -.62); for (const s of [-1, 1]) H(.3, 1.6, .9, s * .82, .55, -.1, .12); const f = H(1.3, .28, .3, -.12, 1.3, .66, .1); f.rotation.z = .2; }
  if (hairStyle === 'pony') { H(1.62, .5, 1.58, 0, 1.42, 0); H(1.6, .8, .42, 0, 1.06, -.62); const p = H(.5, 1.3, .5, 0, .8, -1.0, .2); p.rotation.x = .35; const tie = box(.56, .16, .56, mat('#ff5d8a'), .06); tie.position.set(0, 1.4, -.9); hairG.add(tie); }
  if (hairStyle === 'bun') { H(1.62, .5, 1.58, 0, 1.42, 0); H(1.6, .8, .42, 0, 1.06, -.62); const b = new THREE.Mesh(new THREE.SphereGeometry(.42, 14, 10), HM); b.position.set(0, 1.85, -.3); b.castShadow = true; hairG.add(b); }
  if (hairStyle === 'fringe') {
    HM.color.set('#ffffff'); HM.roughness = .7; HM.map = canvasTex(256, 256, (c) => { c.fillStyle = hair; c.fillRect(0, 0, 256, 256); const base = new THREE.Color(hair); for (let i = 0; i < 1400; i++) { const x = Math.random() * 256, y = Math.random() * 256, l = 8 + Math.random() * 18, k = Math.random();
      c.strokeStyle = k > .55 ? '#' + base.clone().multiplyScalar(1.45).getHexString() : '#' + base.clone().multiplyScalar(.6).getHexString(); c.globalAlpha = .55; c.lineWidth = 1 + Math.random() * 1.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 4, y + l * .5, x + 2, y + l); c.stroke(); } });
    const fadeM = new THREE.MeshStandardMaterial({ roughness: .9, transparent: true, map: canvasTex(64, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, hair); g.addColorStop(.35, hair); g.addColorStop(.75, hair + '66'); g.addColorStop(1, hair + '00'); c.fillStyle = g; c.fillRect(0, 0, 64, 256); }) });
    const F = (w_, h, d, x, y, z) => { const b = box(w_, h, d, fadeM, .08); b.position.set(x, y, z); hairG.add(b); return b; };
    for (const sx of [-1, 1]) F(.06, .95, 1.3, sx * .77, .98, -.05); F(1.5, .95, .06, 0, .98, -.73);
    H(1.56, .34, 1.5, 0, 1.47, -.02, .12); // dessus
    const front = H(1.4, .3, .5, .04, 1.56, .5, .12); front.rotation.x = -.35; // volume de devant relevé
    const swoop = H(.9, .2, .45, -.25, 1.66, .38, .08); swoop.rotation.set(-.4, 0, .12);
    for (let i = 0; i < 4; i++) { const t_ = H(.32, .14, .28, -.5 + i * .33, 1.7 + (i % 2) * .03, .1 - (i % 2) * .2, .05); t_.rotation.set(-.2, i * .4, (i - 1.5) * .1); } }
  if (hairStyle === 'bald') { for (const s of [-1, 1]) { H(.22, .55, 1.1, s * .78, .95, -.1, .1); } H(1.4, .45, .3, 0, .95, -.68, .1); }
  if (extras) extras(root, head, hairG, S, hands);
  // compteur au-dessus de la tête (sprite toujours face caméra)
  const badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: badgeTex(1), depthTest: false, depthWrite: false, transparent: true, toneMapped: false })); badge.scale.set(2.2, 1.1, 1); badge.position.set(0, 6.7, 0); badge.renderOrder = 10; badge.layers.set(1); root.add(badge);
  c.userData = { root, legs, arms, elbows, hands, head, faceM, hairG, hd, torso, badge, iris, lashes, fh, n: null }; c.visible = false; scene.add(c); ALL2.push(c); return c;
}
function shade3(hex, k) { const col = new THREE.Color(hex); const hsl = {}; col.getHSL(hsl); col.setHSL(hsl.h, hsl.s, clamp(hsl.l + k * .5)); return '#' + col.getHexString(); }
const BADGES = {};
function badgeTex(n) { if (BADGES[n]) return BADGES[n]; const col = n >= 100 ? '#ffd23f' : n >= 10 ? '#5fe39a' : n === 0 ? '#8c8c9c' : '#6ec8ff';
  return BADGES[n] = canvasTex(512, 256, c => { c.save(); c.translate(256, 128); c.scale(2, 1); const gr = c.createRadialGradient(0, 0, 10, 0, 0, 124); gr.addColorStop(0, col + '77'); gr.addColorStop(1, col + '00'); c.fillStyle = gr; c.fillRect(-128, -128, 256, 256); c.restore();
    c.font = "900 120px 'Inter Display'"; const label = String(n), tw = c.measureText(label).width + 170; c.fillStyle = 'rgba(10,12,22,.88)'; c.beginPath(); c.roundRect(256 - tw / 2, 64, tw, 128, 64); c.fill(); c.lineWidth = 9; c.strokeStyle = col; c.stroke();
    const ex = 256 - tw / 2 + 64; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(ex - 34, 128); c.quadraticCurveTo(ex, 96, ex + 34, 128); c.quadraticCurveTo(ex, 160, ex - 34, 128); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(ex, 128, 13, 0, 7); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = col; c.shadowBlur = 24; c.fillStyle = col; c.fillText(label, 256 + 38, 134); }); }
function setBadge(ch, n, sc = 1) { const b = ch.userData.badge; if (n === null) { b.visible = false; return; } b.visible = true; if (ch.userData.n !== n) { b.material.map = badgeTex(n); b.material.needsUpdate = true; ch.userData.n = n; } b.scale.set(2.2 * sc, 1.1 * sc, 1); }
let TALK = new Set();
function setFace2(ch, e, talking = false, t = 0) { const u = ch.userData; const tk = talking ? [0, 1, 2, 1][Math.floor(t * 9) % 4] * .5 : 0; u.faceM.map = faceTex2(e, u.iris, tk, u.lashes, u.fh); }
function pose2(ch, kind, t) {
  const { legs, arms, elbows, hands, head, root } = ch.userData; const SC = root.scale.y;
  legs.forEach(l => l.rotation.set(0, 0, 0)); arms.forEach(a => a.rotation.set(0, 0, 0)); elbows.forEach(e => e.rotation.set(0, 0, 0)); hands.forEach(h => h.rotation.set(0, 0, 0)); head.rotation.set(0, 0, 0); root.position.set(0, 0, 0); root.rotation.set(0, 0, 0);
  const br = Math.sin(t * 2.3) * .02; root.position.y = br * SC * .5; arms[0].rotation.z = -.06 - br; arms[1].rotation.z = .06 + br; head.rotation.y = Math.sin(t * .8) * .06;
  const s = Math.sin(t * 7);
  switch (kind) {
    case 'walk': legs[0].rotation.x = s * .55; legs[1].rotation.x = -s * .55; arms[0].rotation.x = -s * .5; arms[1].rotation.x = s * .5; elbows[0].rotation.x = -.3; elbows[1].rotation.x = -.3; root.position.y = Math.abs(Math.cos(t * 7)) * .12 * SC; break;
    case 'sadWalk': { const q = Math.sin(t * 4.5); legs[0].rotation.x = q * .35; legs[1].rotation.x = -q * .35; arms[0].rotation.x = -q * .2; arms[1].rotation.x = q * .2; head.rotation.x = .3; root.rotation.x = .05; break; }
    case 'phone': arms[1].rotation.set(-.55, 0, -.15); elbows[1].rotation.x = -1.6; hands[1].rotation.x = .2; head.rotation.x = .3; break;
    case 'phone2': arms[1].rotation.set(-.55, 0, -.15); elbows[1].rotation.x = -1.6; arms[0].rotation.set(-.45, 0, .2); elbows[0].rotation.x = -1.4; head.rotation.x = .35; break;
    case 'tray': arms[0].rotation.set(-.4, 0, 0); elbows[0].rotation.x = -1.2; arms[1].rotation.set(-.4, 0, 0); elbows[1].rotation.x = -1.2; break;
    case 'whistle': arms[1].rotation.set(-1.2, 0, -.5); elbows[1].rotation.x = -1.6; head.rotation.x = -.05; break;
    case 'pointArm': arms[1].rotation.set(-1.45, 0, .1); elbows[1].rotation.x = -.1; break;
    case 'think': arms[1].rotation.set(-.8, 0, -.3); elbows[1].rotation.x = -2.2; arms[0].rotation.set(-.3, 0, .5); elbows[0].rotation.x = -1.6; head.rotation.set(-.1, 0, .12); break;
    case 'headInHands': legs[0].rotation.x = -1.5; legs[1].rotation.x = -1.5; root.position.y = -1.45 * SC; arms[0].rotation.set(-1.1, 0, .45); elbows[0].rotation.x = -1.9; arms[1].rotation.set(-1.1, 0, -.45); elbows[1].rotation.x = -1.9; head.rotation.x = .35; root.rotation.x = .15; break;
    case 'sit': legs[0].rotation.x = -1.5; legs[1].rotation.x = -1.5; root.position.y = -1.45 * SC; arms[0].rotation.x = -.4; elbows[0].rotation.x = -.6; arms[1].rotation.x = -.4; elbows[1].rotation.x = -.6; break;
    case 'sitReach': legs[0].rotation.x = -1.5; legs[1].rotation.x = -1.5; root.position.y = -1.45 * SC; arms[1].rotation.set(-1.15, 0, -.2); elbows[1].rotation.x = -.25; arms[0].rotation.set(-1.05, 0, .25); elbows[0].rotation.x = -.35; root.rotation.x = .12; head.rotation.x = .2; break;
    case 'bills': legs[0].rotation.x = -1.5; legs[1].rotation.x = -1.5; root.position.y = -1.45 * SC; arms[1].rotation.set(-.8, 0, -.2); elbows[1].rotation.x = -.9; arms[0].rotation.set(-.6, 0, .5); elbows[0].rotation.x = -1.7; head.rotation.x = .35; break;
    case 'kick': legs[1].rotation.x = -1.2 + Math.sin(t * 3) * .1; legs[0].rotation.x = .2; arms[0].rotation.z = -1.1; arms[1].rotation.z = 1.1; root.rotation.x = -.12; break;
    case 'cheer': { const q = Math.abs(Math.sin(t * 6)); root.position.y = q * 1.1 * SC; arms[0].rotation.z = -2.7; arms[1].rotation.z = 2.7; elbows[0].rotation.z = -.3; elbows[1].rotation.z = .3; legs[0].rotation.x = -q * .3; break; }
    case 'castSit': legs[0].rotation.x = -1.5; legs[1].rotation.x = -1.5; root.position.y = -1.45 * SC; arms[1].rotation.set(-.55, 0, -.25); elbows[1].rotation.x = -1.5; arms[0].rotation.set(-.4, 0, .35); elbows[0].rotation.x = -1.3; head.rotation.x = .25; break;
    case 'castStand': arms[1].rotation.set(-.5, 0, -.25); elbows[1].rotation.x = -1.5; break;
    case 'lookUp': head.rotation.x = -.45; arms[0].rotation.z = -.1; arms[1].rotation.z = .1; break;
    case 'crossed': arms[0].rotation.set(-.9, 0, .55); elbows[0].rotation.x = -1.7; arms[1].rotation.set(-.9, 0, -.55); elbows[1].rotation.x = -1.7; break;
    case 'whisper': arms[1].rotation.set(-1.2, 0, -.6); elbows[1].rotation.x = -1.9; head.rotation.set(.05, .3, .1); arms[0].rotation.set(-.2, 0, .3); break;
    case 'lie': root.rotation.x = -Math.PI / 2; root.position.y = .52 * SC; root.position.z = 2.45 * SC; arms[0].rotation.z = -.25; arms[1].rotation.z = .25; head.rotation.y = 0; break;
    case 'cradle': arms[0].rotation.set(-.9, 0, .45); elbows[0].rotation.x = -1.4; arms[1].rotation.set(-.9, 0, -.45); elbows[1].rotation.x = -1.4; head.rotation.x = .4; break;
    case 'holdPhoto': arms[0].rotation.set(-1.05, 0, .25); elbows[0].rotation.x = -.7; arms[1].rotation.set(-1.05, 0, -.25); elbows[1].rotation.x = -.7; head.rotation.x = .3; break;
    case 'dance': { const q = Math.sin(t * 8); arms[0].rotation.set(0, 0, -1.8 - q * .7); arms[1].rotation.set(0, 0, 1.8 - q * .7); elbows[0].rotation.z = -.6; elbows[1].rotation.z = .6; legs[0].rotation.x = q * .4; legs[1].rotation.x = -q * .4; root.rotation.z = q * .12; head.rotation.z = -q * .15; break; }
    case 'mock': { const q = Math.sin(t * 14); arms[1].rotation.set(-1.45, 0, .1); arms[0].rotation.set(-.3, 0, .4); elbows[0].rotation.x = -1.6; root.rotation.x = .12 + q * .04; head.rotation.x = -.15 + q * .05; break; }
    case 'idle': default: break;
  }
}
function place2(ch, x, y, z, ry = 0) { ch.position.set(x, y, z); ch.rotation.y = ry; ch.visible = true; }
// objets
const PROPS = [];
function prop(obj) { obj.visible = false; PROPS.push(obj); return obj; }
function attach(ch, side, obj, y = -.35, z = .35, rx = 0) { ch.userData.hands[side].add(obj); obj.position.set(0, y, z); obj.rotation.x = rx; return prop(obj); }
function phoneMesh() { const g_ = new THREE.Group(); g_.add(box(.62, 1.15, .1, mat('#1b1b22', { roughness: .3, metalness: .4 }), .05)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(.52, 1.0), new THREE.MeshBasicMaterial({ map: canvasTex(128, 256, c => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#7ac8ff'); gr.addColorStop(1, '#6a5ad6'); c.fillStyle = gr; c.fillRect(0, 0, 128, 256); c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 5; i++) c.fillRect(12, 30 + i * 44, 104, 26); }), toneMapped: false })); scr.position.z = .056; g_.add(scr);
  const gl_ = new THREE.PointLight(0x8ab8ff, 2.2, 3, 2); gl_.position.set(0, 0, .5); g_.add(gl_); return g_; }
function croissantMesh(s = 1) { const g_ = new THREE.Group(); const m = mat('#e3a447', { roughness: .5 }); for (let i = -2; i <= 2; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.26 - Math.abs(i) * .04, 10, 8), m); b.scale.set(1, .75, .8); b.position.set(i * .3, -Math.abs(i) * .1, 0); b.castShadow = true; g_.add(b); } g_.scale.setScalar(s); return g_; }
function trayMesh() { const g_ = new THREE.Group(); g_.add(box(2.6, .12, 1.3, mat('#8a5a2a'), .04)); for (let i = 0; i < 4; i++) { const c_ = croissantMesh(.75); c_.position.set(-.9 + i * .6, .22, (i % 2) * .3 - .15); g_.add(c_); } return g_; }
function billsMesh() { const g_ = new THREE.Group(); for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1.05), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, map: canvasTex(160, 210, c => { c.fillStyle = '#fdfdf6'; c.fillRect(0, 0, 160, 210); c.fillStyle = '#e8333a'; c.font = "900 34px 'Inter Display'"; c.fillText('FACTURE', 12, 40); c.fillStyle = '#999'; for (let j = 0; j < 6; j++) c.fillRect(12, 64 + j * 22, 136, 8); c.fillStyle = '#e8333a'; c.font = "900 30px 'Inter Display'"; c.fillText('-284 €', 40, 196); }) })); p.position.set(i * .12, i * .05, i * .01); p.rotation.z = (i - 1) * .15; g_.add(p); } return g_; }
function castMesh() { const c_ = box(1.0, 1.0, 1.06, mat('#f6f6f2', { roughness: .95 }), .2); return c_; }
function cakeMesh() { const g_ = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .7, 24), mat('#ffb3c8')); b.position.y = .35; b.castShadow = true; g_.add(b); const top = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, .14, 24), mat('#fff')); top.position.y = .72; g_.add(top);
  const cd = box(.08, .5, .08, mat('#7ac8ff')); cd.position.y = 1.05; g_.add(cd); const fl = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffcc55' })); fl.position.y = 1.38; g_.add(fl); const pl = new THREE.PointLight(0xffb050, 3, 4, 2); pl.position.y = 1.5; g_.add(pl); return g_; }

// ================================================================ PAPA (grognon, n'aime pas Noël)
function makePapa(withHat = true, casque = false) { return makeChar2({ shirt: '#93acd6', pants: '#3a3c48', hair: '#4b4844', hairStyle: 'bald', iris: '#4a3020', skin: '#b5845f', shoe: '#5a3a26', scale: 1, extras: (root, head, hairG, S, hands) => {
  // chemise en lin : col boutonné, patte, boutons, poche poitrine, plis
  const lin = mat('#93acd6', { roughness: .95, map: canvasTex(128, 128, (c) => { c.fillStyle = '#93acd6'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 90; i++) { c.strokeStyle = Math.random() > .5 ? 'rgba(255,255,255,.06)' : 'rgba(40,60,110,.06)'; c.lineWidth = 1; const y = Math.random() * 128; c.beginPath(); c.moveTo(0, y); c.lineTo(128, y + (Math.random() - .5) * 6); c.stroke(); } }) });
  root.traverse(o => { if (o.material && o.material.color && o.material.color.getHexString() === '93acd6') o.material = lin; });
  for (const s of [-1, 1]) { const col = box(.62, .34, .12, mat('#9db5dd', { roughness: .9 }), .04); col.position.set(s * .32, 3.92, .5); col.rotation.z = s * .45; root.add(col); }
  const placket = box(.18, 1.9, .06, mat('#a3bae0', { roughness: .9 }), .02); placket.position.set(.06, 3, .55); root.add(placket);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .03, 12), mat('#e8eef6', { roughness: .3 })); b.rotation.x = Math.PI / 2; b.position.set(.06, 3.62 - i * .45, .59); root.add(b); }
  const open_ = box(.34, .4, .04, S, .05); open_.position.set(0, 3.82, .53); root.add(open_);   // col ouvert : un peu de peau
  // logo brodé (trois vaches) sur le pec gauche
  const cowsTex = canvasTex(512, 160, (c) => { c.fillStyle = '#1a2130'; const cow = (x) => { c.save(); c.translate(x, 0); c.beginPath(); c.moveTo(10, 70); c.quadraticCurveTo(14, 40, 50, 36); c.lineTo(108, 34); c.quadraticCurveTo(122, 32, 130, 44); c.lineTo(146, 56); c.lineTo(150, 74); c.lineTo(140, 80); c.lineTo(128, 70); c.quadraticCurveTo(122, 84, 116, 90);
      c.lineTo(120, 126); c.lineTo(110, 126); c.lineTo(104, 96); c.lineTo(96, 126); c.lineTo(86, 126); c.lineTo(88, 96); c.lineTo(46, 96); c.lineTo(40, 126); c.lineTo(30, 126); c.lineTo(32, 96); c.lineTo(22, 126); c.lineTo(12, 126); c.lineTo(16, 90); c.quadraticCurveTo(8, 82, 10, 70); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(128, 42); c.lineTo(136, 30); c.lineTo(138, 44); c.fill(); c.restore(); }; [0, 172, 344].forEach(cow); });
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(.78, .25), new THREE.MeshStandardMaterial({ map: cowsTex, transparent: true, roughness: .7 })); logo.position.set(.52, 3.48, .536); root.add(logo);
  // cheveux poivre et sel courts, front dégarni
  const pepper = new THREE.MeshStandardMaterial({ roughness: .85, map: canvasTex(128, 128, (c) => { c.fillStyle = '#5e5a55'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 900; i++) { c.fillStyle = Math.random() > .5 ? '#b8b4ae' : '#3a3632'; c.fillRect(Math.random() * 128, Math.random() * 128, 1.5, 3); } }) });
  hairG.children.slice().forEach(h => hairG.remove(h));
  const top = box(1.5, .12, 1.1, pepper, .05); top.position.set(0, 1.4, -.18); hairG.add(top);
  for (const s of [-1, 1]) { const sd = box(.035, .3, .9, pepper, .015); sd.position.set(s * .752, .98, -.2); hairG.add(sd); }
  const bk = box(1.5, .6, .08, pepper, .03); bk.position.set(0, 1.0, -.72); hairG.add(bk);
  if (casque) { const hh = new THREE.Mesh(new THREE.SphereGeometry(.86, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', { roughness: .35 })); hh.position.y = 1.32; hh.scale.set(1, .8, 1); hh.castShadow = true; head.add(hh); const br = new THREE.Mesh(new THREE.CylinderGeometry(.98, .98, .06, 24), mat('#ffffff', { roughness: .35 })); br.position.y = 1.32; head.add(br); const lb = new THREE.Mesh(new THREE.PlaneGeometry(.7, .2), new THREE.MeshBasicMaterial({ map: canvasTex(256, 72, (c) => { c.fillStyle = '#d0101b'; c.font = "900 60px 'Inter Display'"; c.textAlign = 'center'; c.fillText('EMS', 128, 56); }), transparent: true })); lb.position.set(0, 1.55, .78); lb.rotation.x = -.5; head.add(lb); hairG.children.forEach(h => { if (h.position.y > 1.3) h.visible = false; }); }
  // bonnet de Père Noël (porté de travers, pompon qui pend)
  if (withHat) { const hat = new THREE.Group(); hat.position.set(0, 1.42, -.05); hat.rotation.z = .05; head.add(hat);
    const red = mat('#d8232a', { roughness: .8 }), fur = mat('#f8f6f2', { roughness: 1 });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .42, 24), fur); band.scale.z = .95; hat.add(band);
    // bonnet souple : tronçons qui suivent une courbe qui retombe sur le côté
    const lerp_ = (a, b, k) => a + (b - a) * k; const crv = new THREE.CatmullRomCurve3([V(0, .15, 0), V(.05, .75, -.05), V(-.35, 1.12, -.05), V(-.9, .95, .05), V(-1.12, .35, .18), V(-1.1, -.15, .25)]); const N = 48, RS = 28, fr = crv.computeFrenetFrames(N, false), pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const u = i / N, p = crv.getPoint(u), r = lerp_(.9, .1, Math.pow(u, .8)); for (let j = 0; j <= RS; j++) { const a = j / RS * Math.PI * 2; const n = fr.normals[i].clone().multiplyScalar(Math.cos(a)).add(fr.binormals[i].clone().multiplyScalar(Math.sin(a))); pos.push(p.x + n.x * r, p.y + n.y * r, p.z + n.z * r); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < RS; j++) { const a = i * (RS + 1) + j, b = a + RS + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setIndex(idx); hg.computeVertexNormals(); const cone = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ color: '#d8232a', roughness: .85, side: THREE.DoubleSide })); cone.castShadow = true; hat.add(cone);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(.26, 16, 12), fur); tip.position.copy(crv.getPoint(1)); hat.add(tip);
    [band, tip].forEach(o => o.castShadow = true); hairG.children.forEach(h => { if (h.position.y > 1.3) h.visible = false; }); }
} }); }
// ================================================================ MOI
const silver = mat('#d8dce2', { metalness: .9, roughness: .22 });
function makeMoi(withCap = false) { return makeChar2({ shirt: '#17171c', pants: '#22283a', hair: '#5e4028', hairStyle: 'fringe', iris: '#3f9a4e', skin: '#f0c9a8', fh: '#7a5236', shoe: '#f4f4f4', scale: 1, extras: (root, head, hairG, S, hands) => {
  // t-shirt marine + imprimé doré entre les pans de la veste
  const tee = box(1.02, 1.95, .1, mat('#1d2840', { roughness: .9 }), .04); tee.position.set(0, 3, .5); root.add(tee);
  const print = new THREE.Mesh(new THREE.PlaneGeometry(.85, .55), new THREE.MeshStandardMaterial({ transparent: true, map: canvasTex(340, 220, (c) => { c.fillStyle = '#ffd21a'; c.textAlign = 'center'; c.font = "900 62px 'Inter Display'"; c.fillText('GALLERY', 170, 78); c.fillText('DEPT.', 170, 146); c.font = "900 34px 'Inter Display'"; c.fillText('TOKYO', 170, 196); }) })); print.position.set(0, 3.1, .556); root.add(print);
  // pans de veste zippée + fermeture éclair argent
  for (const s of [-1, 1]) { const flap = box(.5, 1.98, .14, mat('#141418', { roughness: .75 }), .05); flap.position.set(s * .76, 3, .5); root.add(flap); const zip = box(.05, 1.9, .05, silver); zip.position.set(s * .5, 3, .58); root.add(zip); }
  const col = box(1.9, .3, 1.1, mat('#141418'), .1); col.position.set(0, 4.0, -.02); root.add(col);
  // chaîne + pendentif
  const chainPts = [V(-.46, 4.02, .2), V(-.4, 3.8, .5), V(-.22, 3.58, .6), V(0, 3.5, .62), V(.22, 3.58, .6), V(.4, 3.8, .5), V(.46, 4.02, .2)]; const chain = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(chainPts), 80, .013, 6), silver); chain.castShadow = true; root.add(chain);
  // (pas de pendentif)
  // montre (poignet gauche)
  const watch = new THREE.Group(); hands[0].add(watch); watch.position.set(0, .22, 0); const band = box(.92, .16, .98, mat('#141414', { roughness: .55 }), .05); watch.add(band); const dial = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, .06, 32), [mat('#0c0c0e'), new THREE.MeshStandardMaterial({ roughness: .2, metalness: .2, map: canvasTex(128, 128, (c) => { c.fillStyle = '#0b0b0d'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#eaeaea'; for (let i = 0; i < 12; i++) { c.save(); c.translate(64, 64); c.rotate(i * Math.PI / 6); c.fillRect(-3, -56, 6, i % 3 ? 10 : 16); c.restore(); } c.strokeStyle = '#eaeaea'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 28); c.moveTo(64, 64); c.lineTo(92, 74); c.stroke(); }) }), mat('#0c0c0e')]); dial.geometry.rotateY(Math.PI); dial.rotation.x = Math.PI / 2; dial.position.z = .5; watch.add(dial);
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(.18, .035, 10, 32), new THREE.MeshStandardMaterial({ color: '#9aa0a8', metalness: .95, roughness: .2 })); bezel.position.z = .52; watch.add(bezel);
  // AirPod
  const pod = box(.12, .2, .12, mat('#ffffff', { roughness: .2 }), .05); pod.position.set(.84, .62, .08); head.add(pod);
  // casquette noire à l'envers (option)
  if (withCap) { const capG = new THREE.Group(); head.add(capG); const crown = box(1.66, .62, 1.6, mat('#18181c', { roughness: .85 }), .3); crown.position.y = 1.55; capG.add(crown); const vis = box(1.3, .1, .85, mat('#121216'), .05); vis.position.set(0, 1.32, -1.05); capG.add(vis);
    const strap = box(.6, .16, .05, mat('#0c0c0e')); strap.position.set(0, 1.42, -.82); capG.add(strap); const buckle = box(.16, .12, .05, silver); buckle.position.set(0, 1.42, -.85); capG.add(buckle); hairG.children.forEach(h => { if (h.position.y > 1.3 && h.position.z < .6) h.visible = false; }); }
} }); }
const SETS = {};
function room(name, ox, oz, { w_ = 24, d = 18, h = 9, wall = '#e9e4da', floor = '#b8a48a', ceil = '#f4f2ee', floorTex = null } = {}) {
  const grp = new THREE.Group(); grp.position.set(ox, 0, oz); scene.add(grp); SETS[name] = grp;
  const fl = box(w_, .2, d, mat(floor, { roughness: .35, map: floorTex })); fl.position.y = -.1; grp.add(fl);
  const back = box(w_, h, .3, mat(wall)); back.position.set(0, h / 2, -d / 2); grp.add(back); BLOCKERS.push(back);
  for (const s of [-1, 1]) { const sw = box(.3, h, d, mat(wall)); sw.position.set(s * w_ / 2, h / 2, 0); grp.add(sw); BLOCKERS.push(sw); }
  const front = box(w_, h, .3, mat(wall)); front.position.set(0, h / 2, d / 2); grp.add(front); front.userData.front = true; BLOCKERS.push(front);
  const ce = box(w_, .3, d, mat(ceil)); ce.position.y = h; grp.add(ce);
  const base = box(w_, .4, .1, mat(shade3(wall, -.3))); base.position.set(0, .2, -d / 2 + .2); grp.add(base);
  return grp;
}
function ceilingLamp(grp, x, z, h, col = 0xfff4e0, power = 18, dist = 22) { const p = box(2.4, .12, .8, new THREE.MeshStandardMaterial({ color: '#fff', emissive: new THREE.Color(col), emissiveIntensity: 2.2 })); p.position.set(x, h - .2, z); grp.add(p); const l = new THREE.PointLight(col, power, dist, 1.6); l.position.set(x, h - 1, z); grp.add(l); return l; }
function beam(grp, x, y, z, rx, rz, len = 10, w_ = 2.2, col = '#fff2c8', a = .16) { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { col: { value: new THREE.Color(col) }, a: { value: a } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'uniform vec3 col; uniform float a; varying vec2 vUv; void main(){ float e = smoothstep(0.,.3,vUv.x)*smoothstep(1.,.7,vUv.x); gl_FragColor = vec4(col, a * e * vUv.y); }' });
  const b = new THREE.Mesh(new THREE.PlaneGeometry(w_, len), m); b.position.set(x, y, z); b.rotation.set(rx, 0, rz); grp.add(b); const b2 = b.clone(); b2.rotation.y = Math.PI / 2; b2.rotation.x = rx; b2.rotation.z = rz; b.add(b2); b2.position.set(0, 0, 0); return b; }
function poster(grp, x, y, z, ry, lines, bg, fg, w_ = 2, h = 2.6) { const p = box(w_, h, .05, new THREE.MeshStandardMaterial({ map: textTex(lines, { w: 400, h: 520, size: 70, bg, fg, border: fg }) })); p.position.set(x, y, z); p.rotation.y = ry; grp.add(p); return p; }
function windowPane(grp, x, y, z, w_, h, sky = '#bfe6ff', night = false) { const fr = box(w_ + .3, h + .3, .2, mat('#f4f4f0')); fr.position.set(x, y, z); grp.add(fr);
  const gl_ = new THREE.Mesh(new THREE.PlaneGeometry(w_, h), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, c => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, night ? '#0b1030' : '#6fb8ff'); gr.addColorStop(1, night ? '#2a3a7a' : sky); c.fillStyle = gr; c.fillRect(0, 0, 256, 256);
    if (night) { c.fillStyle = '#f4f1de'; c.beginPath(); c.arc(180, 70, 26, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 30; i++) c.fillRect(Math.random() * 256, Math.random() * 160, 2, 2); } else { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(80, 90, 50, 18, 0, 0, 7); c.fill(); c.fillStyle = '#5aa04a'; c.fillRect(0, 200, 256, 56); } }), toneMapped: false })); gl_.position.set(x, y, z + .12); grp.add(gl_);
  const mul = box(.12, h, .12, mat('#f4f4f0')); mul.position.set(x, y, z + .15); grp.add(mul); const mul2 = box(w_, .12, .12, mat('#f4f4f0')); mul2.position.set(x, y, z + .15); grp.add(mul2); }

// ================================================================ « LA LISTE DE FARID » — décors, accessoires, chronologie, plans
const ROOMENV = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
// ---------------------------------------------------------------- personnages
const farid = makePapa(true, false), faridC = makePapa(false, true); farid.userData.hairG.visible = false;
const moi = makeMoi(false);
const maman = makeChar2({ shirt: '#8a4a6a', pants: '#2a2a3a', hair: '#2a1a12', hairStyle: 'long', iris: '#4a3020', lashes: true, skin: '#c8906a' });
const soeur = makeChar2({ shirt: '#3aa889', pants: '#3a3a4a', hair: '#1e140e', hairStyle: 'pony', iris: '#4a3020', lashes: true, skin: '#d6a07a', scale: .92 });
const vest = (root) => { const v = box(2.06, 1.6, 1.1, mat('#ff7a1a', { roughness: .7 }), .2); v.position.set(0, 3.15, 0); root.add(v); for (const y of [2.75, 3.25]) { const st = box(2.08, .12, 1.12, mat('#e8e8e0', { roughness: .3, metalness: .4 })); st.position.set(0, y, 0); root.add(st); } };
const helmet = (head, col = '#ffd21a') => { const h = new THREE.Mesh(new THREE.SphereGeometry(.86, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(col, { roughness: .35 })); h.position.y = 1.32; h.scale.set(1, .8, 1); h.castShadow = true; head.add(h); const brim = new THREE.Mesh(new THREE.CylinderGeometry(.98, .98, .06, 24), mat(col, { roughness: .35 })); brim.position.y = 1.32; head.add(brim); };
const COLL = [['#2a3a5a', '#151515', 'short', '#9a6440'], ['#3a3a3a', '#6b3a2a', 'curly', '#e0b090'], ['#2a2a3a', '#3a2a1a', 'short', '#c8906a']].map(([pa, ha, hs, sk], i) => makeChar2({ shirt: '#ff7a1a', pants: pa, hair: ha, hairStyle: hs, skin: sk, iris: '#3a2a1a', extras: (root, head) => { vest(root); if (i !== 1) helmet(head); } }));
// collègue au bonnet (le « ridicule »)
const collBonnet = COLL[1]; { const hat = new THREE.Group(); hat.position.set(0, 1.42, -.05); collBonnet.userData.head.add(hat); const band = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .4, 24), mat('#f8f6f2', { roughness: 1 })); hat.add(band);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.85, 1.4, 24), mat('#d8232a', { roughness: .8 })); cone.position.set(.25, .8, 0); cone.rotation.z = -.5; hat.add(cone); const pp = new THREE.Mesh(new THREE.SphereGeometry(.24, 14, 10), mat('#f8f6f2')); pp.position.set(.78, 1.35, 0); hat.add(pp); collBonnet.userData.hairG.visible = false; }
// pulls de Noël moches (chantier, gag)
const uglyTex = canvasTex(256, 256, (c) => { c.fillStyle = '#b3122a'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#fff'; for (let y = 20; y < 256; y += 60) for (let x = 0; x < 256; x += 32) { c.save(); c.translate(x + (y % 120 ? 16 : 0), y); c.rotate(.785); c.fillRect(-6, -6, 12, 12); c.restore(); } c.fillStyle = '#1f6b3a'; c.fillRect(0, 110, 256, 36); c.fillStyle = '#ffd23f'; for (let x = 10; x < 256; x += 40) { c.beginPath(); c.arc(x, 128, 8, 0, 7); c.fill(); } });
const PULLS = COLL.map((ch) => { const p = box(2.08, 1.98, 1.12, new THREE.MeshStandardMaterial({ map: uglyTex, roughness: .9 }), .24); p.position.y = 3; ch.userData.root.add(p); p.visible = false; return p; });
const patron = makeChar2({ shirt: '#1e1e24', pants: '#1a1a20', hair: '#e8c46a', hairStyle: 'bun', iris: '#3a7ab8', lashes: true, skin: '#f2cdb0', extras: (root) => { /* Élisabeth, la patronne */ const ap = box(1.9, 2.6, .1, mat('#7a1a1a', { roughness: .8 }), .04); ap.position.set(0, 2.5, .56); root.add(ap); const tw = box(.5, .9, .06, mat('#f4f1ea')); tw.position.set(1.08, 2.6, .3); root.add(tw); } });
const COP = [['#3a6ad6', '#2a2a3a', '#2a2a2a', 'short', '#c8906a'], ['#e8c02a', '#3a3a4a', '#4a3a2a', 'bald', '#e0b090'], ['#2fa04a', '#2a2a3a', '#151515', 'curly', '#9a6440']].map(([sh, pa, ha, hs, sk]) => makeChar2({ shirt: sh, pants: pa, hair: ha, hairStyle: hs, skin: sk, iris: '#3a2a1a' }));
const inconnu = makeChar2({ shirt: '#6a6a72', pants: '#2a2a30', hair: '#8a8a8a', hairStyle: 'short', iris: '#3a2a1a', skin: '#e8c0a0', scale: .95 });
ALL2.forEach(c => { c.userData.badge.visible = false; });
// poses supplémentaires
function pose3(ch, kind, t, k = 0) {
  const custom = ['sitT', 'sitArms', 'shovel', 'rage', 'slam', 'drink', 'cheersUp', 'lean', 'pour', 'wave', 'shrug', 'talkHand', 'sitPoint', 'standUp'];
  if (!custom.includes(kind)) return pose2(ch, kind, t);
  pose2(ch, 'idle', t); const { legs, arms, elbows, hands, head, root } = ch.userData; const SC = root.scale.y; const s = Math.sin(t * 7);
  const sitBase = () => { legs[0].rotation.x = -1.5; legs[1].rotation.x = -1.5; root.position.y = -1.45 * SC; };
  switch (kind) {
    case 'sitT': sitBase(); arms[0].rotation.set(-.75, 0, .12); elbows[0].rotation.x = -.7; arms[1].rotation.set(-.75, 0, -.12); elbows[1].rotation.x = -.7; break;   // assis, avant-bras posés sur la table
    case 'sitArms': sitBase(); arms[0].rotation.set(-.9, 0, .55); elbows[0].rotation.x = -1.7; arms[1].rotation.set(-.9, 0, -.55); elbows[1].rotation.x = -1.7; break;
    case 'sitPoint': sitBase(); arms[1].rotation.set(-1.3, 0, .1); elbows[1].rotation.x = -.3; arms[0].rotation.set(-.75, 0, .12); elbows[0].rotation.x = -.7; break;
    case 'shovel': { const q = Math.sin(t * 4.2); arms[0].rotation.set(-.9 - q * .35, 0, .35); elbows[0].rotation.x = -.6; arms[1].rotation.set(-.7 - q * .35, 0, -.3); elbows[1].rotation.x = -.8; root.rotation.x = .18 + q * .08; head.rotation.x = .2; break; }
    case 'rage': { const q = Math.sin(t * 16); arms[0].rotation.set(-.4, 0, .5 + q * .08); elbows[0].rotation.x = -1.9; arms[1].rotation.set(-.4, 0, -.5 - q * .08); elbows[1].rotation.x = -1.9; root.rotation.x = -.05; head.rotation.x = -.1 + q * .03; break; }
    case 'slam': { // k : 0 -> poing en l'air, 1 -> poing sur la table
      const e = clamp(k); arms[1].rotation.set(lerp(-2.7, -.82, e), 0, lerp(-.2, -.08, e)); elbows[1].rotation.x = lerp(-.9, -.05, e); arms[0].rotation.set(-.5, 0, .4); elbows[0].rotation.x = -1.4; root.rotation.x = lerp(-.05, .22, e); head.rotation.x = lerp(-.15, .2, e); break; }
    case 'standUp': arms[0].rotation.set(-.6, 0, .2); elbows[0].rotation.x = -.5; arms[1].rotation.set(-.6, 0, -.2); elbows[1].rotation.x = -.5; root.rotation.x = .15; break;
    case 'drink': { const up = clamp(k); arms[1].rotation.set(lerp(-.9, -2.0, up), lerp(0, .5, up), lerp(-.1, .55, up)); elbows[1].rotation.x = lerp(-1.4, -1.9, up); head.rotation.x = lerp(.05, -.25, up); break; }
    case 'cheersUp': arms[1].rotation.set(-2.5 + Math.sin(t * 5) * .08, 0, -.15); elbows[1].rotation.x = -.35; arms[0].rotation.z = -.15; break;
    case 'lean': arms[0].rotation.set(-1.15, 0, .3); elbows[0].rotation.x = -1.2; arms[1].rotation.set(-1.0, 0, -.1); elbows[1].rotation.x = -1.0; root.rotation.x = .1; break;
    case 'pour': arms[1].rotation.set(-1.2, 0, -.2); elbows[1].rotation.x = -.9; arms[0].rotation.set(-1.0, 0, .2); elbows[0].rotation.x = -1.2; head.rotation.x = .02; break;
    case 'wave': arms[1].rotation.set(0, 0, 2.6 + Math.sin(t * 9) * .35); elbows[1].rotation.z = .3; break;
    case 'shrug': arms[0].rotation.set(-.3, 0, -.85); arms[1].rotation.set(-.3, 0, .85); elbows[0].rotation.x = -1.2; elbows[1].rotation.x = -1.2; head.rotation.z = .12; break;
    case 'talkHand': arms[1].rotation.set(-.9 + Math.sin(t * 6) * .15, 0, -.2); elbows[1].rotation.x = -1.3; break;
  }
}

// ---------------------------------------------------------------- accessoires
const glassM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .04, metalness: 0, transmission: .92, thickness: .05, ior: 1.45, transparent: true, opacity: .35, envMap: ROOMENV, envMapIntensity: 1.2, side: THREE.DoubleSide, depthWrite: false });
const beerM = new THREE.MeshPhysicalMaterial({ color: '#e8a21a', roughness: .15, transmission: .35, transparent: true, opacity: .92, emissive: new THREE.Color('#6a3a00'), emissiveIntensity: .25, envMap: ROOMENV, envMapIntensity: .6 });
const foamM = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: .95 });
// verre à bière (pinte évasée) : verre en révolution, bière à l'intérieur, mousse bombée, bulles
function beerGlass(full = .85) { const g_ = new THREE.Group(); const H_ = .56, r0 = .15, r1 = .2;
  const prof = [[0, 0], [r0, 0], [r0 + .004, .02], [r1, H_ * .86], [r1 + .006, H_ * .93], [r1 - .004, H_], [r1 - .018, H_], [r1 - .022, H_ * .93], [r1 - .016, H_ * .86], [r0 - .014, .05], [0, .05]].map(([r, y]) => new THREE.Vector2(r, y));
  const gl_ = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), glassM); gl_.renderOrder = 2; g_.add(gl_);
  const hB = H_ * full; const bp = [[0, .055], [r0 - .016, .055], [lerp(r0, r1, hB / H_) - .02, hB], [0, hB]].map(([r, y]) => new THREE.Vector2(r, y)); const beer = new THREE.Mesh(new THREE.LatheGeometry(bp, 40), beerM); g_.add(beer);
  const fr_ = lerp(r0, r1, Math.min(1, (hB + .06) / H_)) - .018; const foam = new THREE.Mesh(new THREE.CylinderGeometry(fr_, lerp(r0, r1, hB / H_) - .02, .07, 32), foamM); foam.position.y = hB + .035; g_.add(foam);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(fr_, 32, 8, 0, Math.PI * 2, 0, Math.PI / 2), foamM); cap.scale.y = .25; cap.position.y = hB + .07; g_.add(cap);
  for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.006, 6, 4), new THREE.MeshBasicMaterial({ color: '#fff3c8', transparent: true, opacity: .7 })); const a = i * 2.4, r = .03 + (i % 5) * .02; b.position.set(Math.cos(a) * r, .08 + (i * .037) % (hB - .1), Math.sin(a) * r); g_.add(b); }
  g_.traverse(o => { if (o.isMesh) o.castShadow = false; }); return g_; }
function wineGlass() { const g_ = new THREE.Group(); const prof = [[0, 0], [.09, 0], [.1, .01], [.012, .03], [.01, .17], [.06, .2], [.085, .27], [.08, .34], [.074, .34], [.078, .27], [.056, .21], [0, .19]].map(([r, y]) => new THREE.Vector2(r, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), glassM); m.renderOrder = 2; g_.add(m); const wine = new THREE.Mesh(new THREE.SphereGeometry(.07, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#6a0a1a', roughness: .1, transparent: true, opacity: .9 })); wine.position.y = .265; g_.add(wine); return g_; }
function wineBottle(col = '#1d3a1a', label = '#e8dcc0') { const g_ = new THREE.Group(); const prof = [[0, 0], [.1, 0], [.1, .42], [.08, .5], [.035, .58], [.032, .72], [.036, .74], [0, .74]].map(([r, y]) => new THREE.Vector2(r, y));
  const b = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), new THREE.MeshPhysicalMaterial({ color: col, roughness: .1, metalness: .1, clearcoat: 1, envMap: ROOMENV, envMapIntensity: .8 })); b.castShadow = true; g_.add(b);
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(.102, .102, .16, 24, 1, true), mat(label, { side: THREE.DoubleSide })); lb.position.y = .22; g_.add(lb); const cap = new THREE.Mesh(new THREE.CylinderGeometry(.037, .037, .07, 12), mat('#7a1a1a')); cap.position.y = .72; g_.add(cap); return g_; }
function plateMesh(r = .42) { const g_ = new THREE.Group(); const prof = [[0, 0], [r * .62, 0], [r * .66, .015], [r, .045], [r, .055], [r * .64, .03], [0, .025]].map(([a, b]) => new THREE.Vector2(a, b)); const p = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), mat('#fbfbf7', { roughness: .3 })); p.receiveShadow = true; g_.add(p); return g_; }
// assiette cassée : 4 morceaux (secteurs) qui s'écartent
function brokenPlate(r = .42) { const g_ = new THREE.Group(); const P = []; for (let i = 0; i < 4; i++) { const a0 = i * Math.PI / 2 + (i % 2 ? .2 : -.1), len = Math.PI / 2 + (i % 2 ? -.3 : .2); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.absarc(0, 0, r, a0, a0 + len, false); sh.lineTo(0, 0);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: false, curveSegments: 12 }), mat('#fbfbf7', { roughness: .3 })); m.rotation.x = -Math.PI / 2; const piv = new THREE.Group(); piv.add(m); piv.userData.dir = a0 + len / 2; g_.add(piv); P.push(piv); } g_.userData.P = P; return g_; }
function shovelMesh() { const g_ = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.2, 10), mat('#8a5a2a')); g_.add(h); const bl = box(.5, .6, .04, mat('#6a6e74', { metalness: .7, roughness: .4 }), .03); bl.position.y = -1.3; g_.add(bl); g_.scale.setScalar(.95); return g_; }
const faridShovel = attach(faridC, 1, shovelMesh(), -.3, .2, 0); faridShovel.rotation.set(-.6, 0, 0);
const faridBeer = attach(farid, 1, beerGlass(.85), -.55, .25, 0); faridBeer.scale.setScalar(2.0);
const COPBEER = COP.map(c => { const b = attach(c, 1, beerGlass(.8), -.55, .25, 0); b.scale.setScalar(2.0); return b; });
const inconnuBeer = attach(inconnu, 1, beerGlass(.6), -.55, .25, 0); inconnuBeer.scale.setScalar(2.0);
const patronBeer = attach(patron, 1, beerGlass(.85), -.55, .3, 0); patronBeer.scale.setScalar(2.0);
const moiPhoneless = null;

// ---------------------------------------------------------------- 1) CHANTIER (journée d'hiver)
const CHT = V(1300, 0, 0); let mixerDrum, radioMesh; const fenceLights = [];
{ const gr = new THREE.Group(); gr.position.copy(CHT); scene.add(gr); SETS.chantier = gr;
  const dirt = box(70, .4, 50, mat('#8a7a64', { roughness: 1, map: canvasTex(256, 256, (c) => { c.fillStyle = '#8a7a64'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2500; i++) { c.fillStyle = ['#7a6a54', '#9a8a74', '#6a5a46'][i % 3]; c.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); } }) })); dirt.position.y = -.2; gr.add(dirt);
  // bâtiment en construction : dalles béton + poteaux + échafaudage
  const conc = mat('#b8b6b0', { roughness: .95 }); for (let f = 0; f < 3; f++) { const sl = box(16, .4, 9, conc); sl.position.set(0, 3.2 + f * 3.4, -12); gr.add(sl); for (const x of [-7.5, -2.5, 2.5, 7.5]) for (const z of [-16, -8]) { const p = box(.6, 3.2, .6, conc); p.position.set(x, 1.6 + f * 3.4, z); gr.add(p); } }
  const scaf = mat('#c8ccd2', { metalness: .8, roughness: .35 }); for (let i = 0; i < 6; i++) for (const z of [-7, -6]) { const t_ = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 10, 8), scaf); t_.position.set(-7.5 + i * 3, 5, z); gr.add(t_); }
  for (let f = 1; f < 3; f++) { const pl = box(16, .1, 1.1, mat('#a8743a')); pl.position.set(0, f * 3.4, -6.5); gr.add(pl); const rl = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 16, 8), scaf); rl.rotation.z = Math.PI / 2; rl.position.set(0, f * 3.4 + 1, -6.0); gr.add(rl); }
  // bétonnière
  const mx = new THREE.Group(); mx.position.set(5.2, 0, -1.5); gr.add(mx); const fr_ = box(1.6, .3, 1.0, mat('#d84a1a')); fr_.position.y = .9; mx.add(fr_); for (const sx of [-.6, .6]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .2, 16), mat('#1a1a1a')); wh.rotation.x = Math.PI / 2; wh.position.set(sx, .35, .55); mx.add(wh); }
  mixerDrum = new THREE.Group(); mixerDrum.position.set(0, 1.9, 0); mixerDrum.rotation.z = .5; mx.add(mixerDrum); const dr = new THREE.Mesh(new THREE.CylinderGeometry(.5, .85, 1.5, 20), mat('#f2a21a', { roughness: .5 })); mixerDrum.add(dr); const mouth = new THREE.Mesh(new THREE.CylinderGeometry(.35, .5, .3, 20), mat('#e8901a')); mouth.position.y = .9; mixerDrum.add(mouth);
  for (let i = 0; i < 4; i++) { const fin = box(.08, 1.3, .2, mat('#c87a10')); fin.position.set(Math.cos(i * 1.57) * .7, 0, Math.sin(i * 1.57) * .7); fin.rotation.y = -i * 1.57; mixerDrum.add(fin); }
  // palettes de parpaings, cônes, brouette
  for (let p = 0; p < 2; p++) { const pal = box(1.8, .25, 1.4, mat('#a8743a')); pal.position.set(-5.5 + p * 2.2, .12, -2.5); gr.add(pal); for (let i = 0; i < 12; i++) { const b = box(.55, .32, .65, mat('#9ea0a2', { roughness: 1 }), .02); b.position.set(-6.1 + p * 2.2 + (i % 3) * .6, .43 + Math.floor(i / 6) * .34, -2.82 + (Math.floor(i / 3) % 2) * .68); gr.add(b); } }
  for (let i = 0; i < 4; i++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(.25, .8, 16), mat('#ff6a1a')); cn.position.set(-9 + i * 1.4, .4, 3.5); gr.add(cn); const sb = box(.42, .08, .42, mat('#1a1a1a')); sb.position.set(-9 + i * 1.4, .04, 3.5); gr.add(sb); const st = new THREE.Mesh(new THREE.CylinderGeometry(.16, .19, .12, 16), mat('#f4f4f4')); st.position.set(-9 + i * 1.4, .45, 3.5); gr.add(st); }
  // palissade avec guirlande qui clignote
  for (let i = 0; i < 14; i++) { const pn = box(2.4, 2.2, .08, mat(i % 2 ? '#e8e8e0' : '#2a64d8')); pn.position.set(-16 + i * 2.45, 1.1, -20); gr.add(pn); }
  for (let i = 0; i < 40; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), new THREE.MeshBasicMaterial({ color: ['#ff4040', '#ffd23f', '#40a0ff', '#40ff80'][i % 4], toneMapped: false })); b.position.set(-16 + i * .85, 2.0 - Math.abs(Math.sin(i * .55)) * .35, -19.85); gr.add(b); fenceLights.push(b); }
  // guirlande sur l'échafaudage
  for (let i = 0; i < 36; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshBasicMaterial({ color: ['#ff4040', '#ffd23f', '#40a0ff', '#40ff80'][i % 4], toneMapped: false })); b.position.set(-7.5 + i * .43, 3.05 - Math.abs(Math.sin(i * .35)) * .45, -5.85); gr.add(b); fenceLights.push(b); }
  // radio de chantier
  radioMesh = new THREE.Group(); radioMesh.position.set(-2.4, .9, -2.6); gr.add(radioMesh); const rb = box(1.0, .6, .45, mat('#f2c21a', { roughness: .5 }), .08); radioMesh.add(rb); for (const sx of [-.25, .25]) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .02, 20), mat('#1a1a1a')); sp.rotation.x = Math.PI / 2; sp.position.set(sx, 0, .23); radioMesh.add(sp); } const ant = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .8, 6), mat('#999', { metalness: .8 })); ant.position.set(.4, .6, 0); ant.rotation.z = -.4; radioMesh.add(ant);
  const radioStand = box(1.2, .6, .8, mat('#a8743a')); radioStand.position.set(-2.4, .3, -2.6); gr.add(radioStand);
  // camion utilitaire EMS
  { const van = new THREE.Group(); van.position.set(-10.5, 0, -6); van.rotation.y = .35; gr.add(van); const wht = mat('#f4f4f2', { roughness: .35, metalness: .1 });
    const bodyV = box(5.2, 2.6, 2.3, wht, .25); bodyV.position.set(0, 1.75, 0); van.add(bodyV); const cab = box(1.6, 1.9, 2.25, wht, .3); cab.position.set(3.2, 1.4, 0); van.add(cab);
    const ws = box(.1, 1.0, 2.0, mat('#1c2a3a', { roughness: .1, metalness: .3 })); ws.position.set(3.95, 1.85, 0); ws.rotation.z = -.25; van.add(ws);
    for (const sx of [-1.6, 3.0]) for (const sz of [-1.15, 1.15]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.48, .48, .3, 24), mat('#151515')); wh.rotation.x = Math.PI / 2; wh.position.set(sx, .48, sz); van.add(wh); const hb = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .32, 16), mat('#b8bcc2', { metalness: .8 })); hb.rotation.x = Math.PI / 2; hb.position.set(sx, .48, sz); van.add(hb); }
    const emsTex = canvasTex(512, 256, (c) => { c.clearRect(0, 0, 512, 256); c.fillStyle = '#d0101b'; c.font = "900 170px 'Inter Display'"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EMS', 256, 128); });
    for (const sz of [1.16, -1.16]) { const lg = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.5), new THREE.MeshBasicMaterial({ map: emsTex, transparent: true, toneMapped: false })); lg.position.set(-.2, 1.9, sz); if (sz < 0) lg.rotation.y = Math.PI; van.add(lg); }
    const stripe = box(5.22, .25, 2.32, mat('#d0101b')); stripe.position.set(0, .85, 0); van.add(stripe); }
  // tas de béton frais devant Farid
  const pile = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#9a9890', { roughness: 1 })); pile.scale.y = .35; pile.position.set(.6, 0, 1.6); gr.add(pile);
  for (let i = 0; i < 8; i++) { const r_ = rng(i + 400); const h = 12 + r_() * 14; const b = box(8, h, 8, mat(['#d8d2c4', '#c4ccd4', '#e2d6c0'][i % 3])); b.position.set(-35 + i * 10, h / 2, -38); gr.add(b); } }

// ---------------------------------------------------------------- 2) SALLE À MANGER (repas de famille)
const SAM = V(1600, 0, 0); const TABLE_Y = 1.2; const tableItems = []; let faridChair, faridPlate, brokenP, samTree;
{ const r = room('sam', SAM.x, SAM.z, { w_: 18, d: 14, h: 6.5, wall: '#e9dcc4', floor: '#8a5a36', ceil: '#f4efe6' });
  windowPane(r, 5, 3.6, -6.84, 3, 2.2, '#2a3a7a', true);
  const cloth = box(7.4, .06, 3.6, mat('#f4f0e6', { roughness: .9 }), .02); cloth.position.set(0, TABLE_Y + .03, -1); r.add(cloth); const runner = box(7.4, .065, .9, mat('#b3122a', { roughness: .8 }), .01); runner.position.set(0, TABLE_Y + .035, -1); r.add(runner);
  const top_ = box(7.2, .1, 3.4, mat('#6a4428', { roughness: .5 }), .03); top_.position.set(0, TABLE_Y - .05, -1); r.add(top_); for (const sx of [-3.3, 3.3]) for (const sz of [-1.5, 1.5]) { const lg = box(.18, TABLE_Y - .1, .18, mat('#5a3a20')); lg.position.set(sx, (TABLE_Y - .1) / 2, -1 + sz); r.add(lg); }
  const chair = (x, z, ry) => { const c_ = new THREE.Group(); c_.position.set(x, 0, z); c_.rotation.y = ry; r.add(c_); const seat = box(1.1, .12, 1.0, mat('#4a3020'), .03); seat.position.y = .7; c_.add(seat); const back = box(1.1, 1.3, .1, mat('#4a3020'), .03); back.position.set(0, 1.35, -.5); c_.add(back); for (const sx of [-.45, .45]) for (const sz of [-.4, .4]) { const l = box(.08, .65, .08, mat('#3a2418')); l.position.set(sx, .33, sz); c_.add(l); } return c_; };
  // places : Farid au fond face caméra, Maman / Mehdi / sœur
  faridChair = chair(4.45, -1, -Math.PI / 2);
  chair(-1.3, -3.35, 0); chair(1.3, -3.35, 0); chair(-4.45, -1, Math.PI / 2);
  const place = (x, z, mine) => { const p = plateMesh(); p.position.set(x, TABLE_Y + .065, z); r.add(p); const wg = wineGlass(); wg.visible = !mine; wg.position.set(x + (Math.abs(x) > 3 ? (x > 0 ? -.25 : .25) : .55), TABLE_Y + .065, z + (Math.abs(x) > 3 ? -.65 : .45)); wg.scale.setScalar(1.6); r.add(wg); tableItems.push({ o: wg, y: wg.position.y, k: .6 + Math.random() * .3 });
    for (const s of [-1, 1]) { const ct = box(.05, .02, .55, mat('#c8ccd2', { metalness: .9, roughness: .25 })); if (Math.abs(x) > 3) { ct.rotation.y = Math.PI / 2; ct.position.set(x, TABLE_Y + .075, z + s * .55); } else ct.position.set(x + s * .55, TABLE_Y + .075, z); r.add(ct); tableItems.push({ o: ct, y: ct.position.y, k: .4 }); } if (!mine) tableItems.push({ o: p, y: p.position.y, k: .3 }); return p; };
  faridPlate = place(3.0, -1, true); place(-1.3, -2.1); place(1.3, -2.1); place(-3.0, -1);
  brokenP = brokenPlate(); brokenP.position.set(3.0, TABLE_Y + .07, -1); r.add(brokenP); brokenP.visible = false;
  for (const x of [-1.6, 1.6]) { const b = wineBottle(); b.position.set(x, TABLE_Y + .065, -.2); b.scale.setScalar(1.5); r.add(b); tableItems.push({ o: b, y: b.position.y, k: .7 }); }
  const roast = new THREE.Mesh(new THREE.SphereGeometry(.45, 20, 12), mat('#a8642a', { roughness: .6 })); roast.scale.set(1.2, .6, .9); roast.position.set(0, TABLE_Y + .3, -1); r.add(roast); tableItems.push({ o: roast, y: roast.position.y, k: .5 });
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(.75, .6, .1, 32), mat('#fbfbf7', { roughness: .3 })); dish.position.set(0, TABLE_Y + .1, -1); r.add(dish);
  for (const x of [-2.4, 2.4]) { const cd = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .5, 12), mat('#f4ecd8')); cd.position.set(x, TABLE_Y + .3, -1); r.add(cd); const fl = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffcc55' })); fl.position.set(x, TABLE_Y + .6, -1); r.add(fl); }
  const lamp = new THREE.PointLight(0xffd8a0, 9, 12, 1.5); lamp.position.set(0, 4.5, -1); r.add(lamp); const shade_ = new THREE.Mesh(new THREE.ConeGeometry(.9, .6, 24, 1, true), mat('#3a2a1a', { side: THREE.DoubleSide })); shade_.position.set(0, 5.2, -1); r.add(shade_); const cord = box(.03, 1.0, .03, mat('#111')); cord.position.set(0, 6, -1); r.add(cord);
  samTree = new THREE.Group(); samTree.position.set(-6.5, 0, -5.2); r.add(samTree); for (let i = 0; i < 4; i++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(1.4 - i * .28, 1.4, 9), mat('#1f6b3a')); cn.position.y = 1.0 + i * .75; cn.castShadow = true; samTree.add(cn); }
  for (let i = 0; i < 24; i++) { const a = i * 2.4, h = .8 + (i / 24) * 2.9, rad = 1.3 - (h - .8) * .36; const bl = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ color: ['#ff4040', '#ffd23f', '#40a0ff', '#fff'][i % 4], toneMapped: false })); bl.position.set(Math.cos(a) * rad, h, Math.sin(a) * rad); samTree.add(bl); }
  const st = new THREE.Mesh(new THREE.OctahedronGeometry(.25), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false })); st.position.y = 4.1; samTree.add(st);
  const buff = box(4, 1.6, 1, mat('#5a3a22')); buff.position.set(3, .8, -6.4); r.add(buff); for (let i = 0; i < 5; i++) { const ph = box(.5, .6, .06, mat(['#c8a060', '#a0a0a8', '#d8c8a8'][i % 3])); ph.position.set(1.6 + i * .7, 1.9, -6.3); r.add(ph); }
  ceilingLamp(r, 0, 3, 6.5, 0xffe2b8, 5, 14); }
// boule qui tombe du sapin au BAM
const fallBall = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 8), new THREE.MeshStandardMaterial({ color: '#e8333a', metalness: .6, roughness: .2 })); scene.add(fallBall);
// cadeaux du flash-back (apparaissent devant Farid)
const GIFTS = []; { const sw = (col) => { const g_ = new THREE.Group(); const b = box(1.0, .22, .8, new THREE.MeshStandardMaterial({ map: uglyTex, color: col, roughness: .9 }), .06); g_.add(b); return g_; };
  const sock = () => { const g_ = new THREE.Group(); for (const s of [-1, 1]) { const l = box(.18, .5, .18, mat('#2f6ad6'), .06); l.position.set(s * .15, .25, 0); g_.add(l); const f = box(.18, .16, .36, mat('#2f6ad6'), .06); f.position.set(s * .15, .08, .1); g_.add(f); const st = box(.2, .08, .2, mat('#fff')); st.position.set(s * .15, .45, 0); g_.add(st); } return g_; };
  const mk = [() => { const b = wineBottle('#2a1a3a', '#f4e8c8'); b.scale.setScalar(1.4); return b; }, () => sw('#ffffff'), () => { const b = wineBottle('#1d3a1a'); b.scale.setScalar(1.4); return b; }, sock, () => { const b = wineBottle('#3a1a10', '#d8c890'); b.scale.setScalar(1.4); return b; }];
  mk.forEach((f, i) => { const o = f(); o.visible = false; scene.add(o); GIFTS.push(o); }); }

// ---------------------------------------------------------------- 3) LA CAVE-MUSÉE
const CAVE = V(1800, 0, 0);
{ const r = room('cave', CAVE.x, CAVE.z, { w_: 14, d: 12, h: 5.5, wall: '#8a6a4a', floor: '#5a4a3a', ceil: '#6a5a4a' });
  const brick = canvasTex(256, 256, (c) => { c.fillStyle = '#6a4a32'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#8a5a3a'; for (let y = 0; y < 256; y += 32) for (let x = (y / 32 % 2) * 32; x < 256; x += 64) c.fillRect(x + 2, y + 2, 60, 28); }); brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(3, 2);
  const bw = box(14, 5.5, .1, mat('#ffffff', { map: brick })); bw.position.set(0, 2.75, -5.8); r.add(bw);
  for (let k = 0; k < 3; k++) { const rack = new THREE.Group(); rack.position.set(-4.2 + k * 4.2, 0, -5.2); r.add(rack); const fr_ = box(3.4, 4, .1, mat('#4a3020')); fr_.position.set(0, 2, -.45); rack.add(fr_); for (const sx of [-1.7, 1.7]) { const sd = box(.1, 4, .8, mat('#4a3020')); sd.position.set(sx, 2, 0); rack.add(sd); }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const b = wineBottle(['#1d3a1a', '#2a1a3a', '#3a1a10'][(i + j) % 3]); b.rotation.x = Math.PI / 2; b.position.set(-1.4 + i * .56, .4 + j * .52, -.1); b.scale.setScalar(.75); rack.add(b); }
    const spot = new THREE.SpotLight(0xffe0b0, 22, 9, .45, .6, 1.4); spot.position.set(-4.2 + k * 4.2, 5.2, -2.5); spot.target.position.set(-4.2 + k * 4.2, 2, -5.2); r.add(spot, spot.target);
    const pl = box(1.4, .5, .05, new THREE.MeshStandardMaterial({ map: textTex([['GRAND CRU', 'PULL', 'COLLECTION'][k]], { w: 512, h: 180, bg: '#c8a860', fg: '#2a1a08', border: '#8a6a2a', size: 80 }), metalness: .5, roughness: .4 })); pl.position.set(-4.2 + k * 4.2, .5, -4.75); r.add(pl); }
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, 1.0, 12), mat('#c8a040', { metalness: .9, roughness: .25 })); p.position.set(-4.5 + i * 3, .5, -3.4); r.add(p); const b = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 8), mat('#c8a040', { metalness: .9, roughness: .25 })); b.position.set(-4.5 + i * 3, 1.02, -3.4); r.add(b); }
  for (let i = 0; i < 3; i++) { const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-4.5 + i * 3, .95, -3.4), V(-3 + i * 3, .65, -3.4), V(-1.5 + i * 3, .95, -3.4)]), 20, .04, 6), mat('#9a1020')); r.add(rope); }
  const sign = box(3.6, 1.0, .08, new THREE.MeshStandardMaterial({ map: textTex(['MUSÉE DE LA CAVE'], { w: 1024, h: 280, bg: '#1a1a22', fg: '#ffd23f', border: '#ffd23f', size: 110 }) })); sign.position.set(0, 4.7, -5.6); r.add(sign);
  const amb = new THREE.PointLight(0xffd8a0, 4, 14, 1.6); amb.position.set(0, 4, 2); r.add(amb); }

// ---------------------------------------------------------------- 4) LE CHIQUITO (bar) + façade
const BAR = V(2100, 0, 0); const COUNTER_Y = 1.45; let neonSign; const beerRow = [];
const neonTex = canvasTex(1024, 320, (c) => { c.fillStyle = '#120818'; c.fillRect(0, 0, 1024, 320); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "900 150px 'Inter Display'"; c.shadowColor = '#ff3fa0'; c.shadowBlur = 40; c.lineWidth = 10; c.strokeStyle = '#ff7ac0'; c.strokeText('Le Chiquito', 512, 150); c.fillStyle = '#fff0f8'; c.fillText('Le Chiquito', 512, 150);
  c.shadowColor = '#40c0ff'; c.font = "800 44px 'Inter Display'"; c.fillStyle = '#c8f0ff'; c.fillText('BAR  •  TABAC  •  PMU', 512, 262); });
{ const r = room('bar', BAR.x, BAR.z, { w_: 20, d: 14, h: 6.5, wall: '#5a2a2a', floor: '#3a2a1e', ceil: '#2a1a14' });
  const wood = mat('#6a3a1a', { roughness: .45 }); const counter = box(11, COUNTER_Y - .08, 1.4, wood, .04); counter.position.set(0, (COUNTER_Y - .08) / 2, -2.2); r.add(counter);
  const ctop = box(11.4, .1, 1.7, mat('#3a1e0e', { roughness: .2, metalness: .1 }), .03); ctop.position.set(0, COUNTER_Y - .03, -2.2); r.add(ctop); const rail = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 11, 12), mat('#c8a040', { metalness: .9, roughness: .25 })); rail.rotation.z = Math.PI / 2; rail.position.set(0, .25, -1.35); r.add(rail);
  // tireuses
  for (let i = 0; i < 4; i++) { const tp = new THREE.Group(); tp.position.set(-1.2 + i * .8, COUNTER_Y + .02, -2.65); r.add(tp); const col = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .7, 16), mat('#d8dce2', { metalness: 1, roughness: .15 })); col.position.y = .35; tp.add(col);
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .25, 10), mat('#d8dce2', { metalness: 1, roughness: .15 })); sp.rotation.x = Math.PI / 2; sp.position.set(0, .62, .12); tp.add(sp); const hd = box(.1, .32, .06, mat(['#c8a040', '#1a1a1a', '#b3122a', '#2a64d8'][i], { roughness: .3 }), .02); hd.position.set(0, .88, 0); tp.add(hd); }
  // étagères à bouteilles rétro-éclairées + miroir
  const mir = box(9, 2.6, .06, new THREE.MeshStandardMaterial({ color: '#8a8a9a', metalness: 1, roughness: .15 })); mir.position.set(0, 3.4, -6.8); r.add(mir);
  for (let sh = 0; sh < 3; sh++) { const s_ = box(9, .08, .6, mat('#2a1a10')); s_.position.set(0, 2.3 + sh * .9, -6.5); r.add(s_); for (let i = 0; i < 16; i++) { const b = wineBottle(['#2a5a2a', '#c8a040', '#3a1a10', '#8ac8e8', '#e8e8e8'][(i + sh) % 5], '#f4e8c8'); b.position.set(-4.2 + i * .56, 2.34 + sh * .9, -6.45); b.scale.setScalar(.95); r.add(b); } }
  const back = new THREE.PointLight(0xffb070, 8, 10, 1.6); back.position.set(0, 3.5, -5.6); r.add(back);
  // tabourets
  for (let i = 0; i < 6; i++) { const st = new THREE.Group(); st.position.set(-4.5 + i * 1.8, 0, -.8); r.add(st); const seat = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .12, 20), mat('#8a1a1a', { roughness: .5 })); seat.position.y = 1.05; st.add(seat); const leg = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1.0, 10), mat('#c8ccd2', { metalness: .9, roughness: .3 })); leg.position.y = .5; st.add(leg); const base = new THREE.Mesh(new THREE.CylinderGeometry(.32, .36, .05, 20), mat('#c8ccd2', { metalness: .9, roughness: .3 })); base.position.y = .03; st.add(base); }
  // néon intérieur + guirlande guinguette + tables hautes
  neonSign = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.56), new THREE.MeshBasicMaterial({ map: neonTex, toneMapped: false })); neonSign.position.set(0, 5.2, -6.78); r.add(neonSign);
  for (let i = 0; i < 30; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd890', toneMapped: false })); b.position.set(-9 + i * .62, 6.1 - Math.abs(Math.sin(i * .5)) * .5, -1); r.add(b); }
  for (const x of [-6.5, 6.5]) { const tb = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, .08, 24), wood); tb.position.set(x, 1.45, 2.5); r.add(tb); const lg = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 1.4, 10), mat('#222')); lg.position.set(x, .72, 2.5); r.add(lg); }
  const tv = box(2.4, 1.4, .1, mat('#111'), .03); tv.position.set(-8.5, 4.4, -4); tv.rotation.y = .6; r.add(tv); const tvs = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.2), new THREE.MeshBasicMaterial({ map: canvasTex(256, 140, (c) => { c.fillStyle = '#2a8a3a'; c.fillRect(0, 0, 256, 140); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(10, 10, 236, 120); c.beginPath(); c.moveTo(128, 10); c.lineTo(128, 130); c.stroke(); c.beginPath(); c.arc(128, 70, 22, 0, 7); c.stroke(); }), toneMapped: false })); tvs.position.set(-8.47, 4.4, -3.94); tvs.rotation.y = .6; r.add(tvs);
  const l1 = new THREE.PointLight(0xffc890, 14, 16, 1.5); l1.position.set(-3, 5, 1); r.add(l1); const l2 = new THREE.PointLight(0xff90c0, 8, 14, 1.5); l2.position.set(4, 5, 0); r.add(l2);
  // rangée de bières sur le comptoir (la tournée)
  for (let i = 0; i < 8; i++) { const b = beerGlass(.86); b.position.set(-3.5 + i * .55, COUNTER_Y + .02, -1.75); b.scale.setScalar(1.0); r.add(b); b.visible = false; beerRow.push(b); } }
// façade du Chiquito (soir)
const RUE = V(2400, 0, 0); let facadeNeon;
{ const gr = new THREE.Group(); gr.position.copy(RUE); scene.add(gr); const sw = box(40, .3, 16, mat('#5a5a62', { roughness: .9 })); sw.position.y = -.15; gr.add(sw);
  const sky_ = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ map: canvasTex(16, 256, (c) => { const g_ = c.createLinearGradient(0, 0, 0, 256); g_.addColorStop(0, '#0a0e2a'); g_.addColorStop(1, '#3a2a5a'); c.fillStyle = g_; c.fillRect(0, 0, 16, 256); }), fog: false })); sky_.position.set(0, 20, -30); gr.add(sky_);
  const fac = box(16, 8, .6, mat('#c8a888', { roughness: .9 })); fac.position.set(0, 4, -6); gr.add(fac); const awn = box(9, .2, 1.6, mat('#b3122a')); awn.position.set(0, 3.4, -5.0); awn.rotation.x = .25; gr.add(awn);
  const win_ = box(6, 2.2, .1, new THREE.MeshStandardMaterial({ color: '#ffb060', emissive: new THREE.Color('#ff9a40'), emissiveIntensity: 1.4 })); win_.position.set(-1.5, 1.6, -5.68); gr.add(win_); const door = box(1.5, 2.6, .1, mat('#3a1a0e')); door.position.set(3.4, 1.3, -5.68); gr.add(door);
  facadeNeon = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.0), new THREE.MeshBasicMaterial({ map: neonTex, toneMapped: false })); facadeNeon.position.set(0, 5.2, -5.65); gr.add(facadeNeon);
  const glow = new THREE.PointLight(0xff60b0, 16, 14, 1.5); glow.position.set(0, 5, -3.5); gr.add(glow); const wl = new THREE.PointLight(0xffa050, 10, 10, 1.5); wl.position.set(-1.5, 1.8, -4.2); gr.add(wl);
  for (const x of [-10, 10]) { const lp = new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 5, 10), mat('#2a2a2e')); lp.position.set(x, 2.5, -2); gr.add(lp); const lh = new THREE.Mesh(new THREE.SphereGeometry(.3, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffd890' })); lh.position.set(x, 5.1, -2); gr.add(lh); const ll = new THREE.PointLight(0xffd890, 8, 10, 1.6); ll.position.set(x, 5, -1.5); gr.add(ll); } }

// ---------------------------------------------------------------- particules
const snowIm = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 200); snowIm.frustumCulled = false; scene.add(snowIm); snowIm.visible = false; const snowSeeds = []; { const r_ = rng(77); for (let i = 0; i < 200; i++) snowSeeds.push([r_(), r_(), r_()]); }
const DM = new THREE.Object3D();
function animSnow(t, c, sx, h, sz) { snowIm.visible = true; snowSeeds.forEach((s, i) => { DM.position.set(c.x + (s[0] - .5) * sx + Math.sin(t + i) * .3, c.y + h - ((t * (.5 + s[2] * .4) + s[1] * h) % h), c.z + (s[2] - .5) * sz); DM.rotation.set(0, 0, 0); DM.scale.setScalar(1); DM.updateMatrix(); snowIm.setMatrixAt(i, DM.matrix); }); snowIm.instanceMatrix.needsUpdate = true; }


// ================================================================ SANDRINE (maman, adore Noël, toujours joyeuse)
function makeSandrine(xmas = false) { return makeChar2({ shirt: '#b3162a', pants: '#9cb6d6', hair: '#6a4026', hairStyle: 'bald', iris: '#5a3a22', lashes: true, skin: '#e2a684', shoe: '#f6f6f4', scale: .94, extras: (root, head, hairG, S, hands) => {
  // tenue : blazer camel ouvert, top blanc, jean large clair, baskets blanches, ceinture dorée
  const camelD = mat('#8a0f1e', { roughness: .8 }), white = mat('#f6f3ee', { roughness: .85 }), gold = mat('#d8b060', { metalness: .9, roughness: .25 });
  const top = box(.92, 1.9, .08, white, .03); top.position.set(0, 3.0, .52); root.add(top);
  const vneck = new THREE.Mesh(new THREE.ShapeGeometry((() => { const sh = new THREE.Shape(); sh.moveTo(-.26, 0); sh.lineTo(.26, 0); sh.lineTo(0, -.42); sh.closePath(); return sh; })()), S); vneck.position.set(0, 3.97, .565); root.add(vneck);
  for (const s of [-1, 1]) { const lap = box(.5, 1.95, .14, mat('#b3162a', { roughness: .8 }), .05); lap.position.set(s * .74, 3.0, .52); root.add(lap); const rev = box(.26, .9, .05, camelD, .03); rev.position.set(s * .52, 3.5, .6); rev.rotation.z = -s * .22; root.add(rev);
    const pk = box(.36, .06, .04, camelD); pk.position.set(s * .7, 2.45, .6); root.add(pk); }
  { const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .07 : .17, an = Math.PI / 2 + i * Math.PI / 5; i ? st.lineTo(Math.cos(an) * r, Math.sin(an) * r) : st.moveTo(Math.cos(an) * r, Math.sin(an) * r); } st.closePath();
    const star = new THREE.Mesh(new THREE.ShapeGeometry(st), mat('#ffffff', { roughness: .5 })); star.position.set(.74, 3.3, .596); root.add(star); }   // étoile blanche sur le torse gauche
  const blz = box(2.1, .5, 1.14, mat('#b3162a', { roughness: .8 }), .2); blz.position.set(0, 1.85, 0); root.add(blz);   // bas du blazer sur les hanches
  const belt = box(.94, .1, .05, mat('#3a2a1a')); belt.position.set(0, 2.08, .56); root.add(belt); const bk = box(.14, .1, .03, gold); bk.position.set(0, 2.08, .59); root.add(bk);
  for (const s of [0, 1]) { const cuff = box(.92, .16, .98, white, .05); cuff.position.set(0, .2, 0); hands[s].add(cuff); const ring = new THREE.Mesh(new THREE.TorusGeometry(.13, .03, 6, 16), gold); ring.rotation.x = Math.PI / 2; ring.position.set(s ? .25 : -.25, -.2, .3); hands[s].add(ring); }
  // cheveux châtains méchés, mi-longs ondulés, frange
  const hairT = canvasTex(256, 256, (c) => { c.fillStyle = '#4e2e1c'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 1200; i++) { const x = Math.random() * 256, y = Math.random() * 256, l = 14 + Math.random() * 30, k = Math.random(); c.strokeStyle = k > .78 ? '#a87a4e' : k > .45 ? '#6e4428' : '#3a2214'; c.globalAlpha = .45; c.lineWidth = 1 + Math.random() * 1.5; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 6, y + l * .3, x - 6, y + l * .6, x + 2, y + l); c.stroke(); } });
  const HM = new THREE.MeshStandardMaterial({ map: hairT, roughness: .7 }); hairG.children.slice().forEach(h => hairG.remove(h));
  const Hb = (w_, h, d, x, y, z, r = .14) => { const b = box(w_, h, d, HM, r); b.position.set(x, y, z); b.castShadow = true; hairG.add(b); return b; };
  Hb(1.64, .36, 1.56, 0, 1.44, -.04, .22);                          // dessus
  const fr = Hb(1.5, .34, .5, 0, 1.2, .52, .16); fr.rotation.x = .3; // frange qui tombe sur le front
  for (const s of [-1, 1]) { const side = Hb(.32, 1.75, 1.25, s * .86, .42, -.08, .14); side.rotation.z = s * .07;   // côtés sous les épaules
    for (let k = 0; k < 3; k++) { const wv = Hb(.38, .32, .45, s * (.93 + (k % 2) * .05), -.42 - k * .03, .3 - k * .4, .12); wv.rotation.z = s * .25; } }   // pointes ondulées
  const back = Hb(1.72, 1.85, .4, 0, .4, -.7, .16);
  for (let k = 0; k < 4; k++) { const wv = Hb(.46, .32, .4, -.6 + k * .4, -.5, -.66, .12); wv.rotation.z = (k - 1.5) * .15; }
  // boucles d'oreilles
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.TorusGeometry(.07, .015, 6, 16), gold); ear.position.set(s * .8, .42, .02); ear.rotation.y = Math.PI / 2; head.add(ear); }
  // option Noël : serre-tête bois de renne + pull
  if (xmas) { const band = new THREE.Mesh(new THREE.TorusGeometry(.9, .05, 8, 40, Math.PI), mat('#7a4a2a')); band.position.set(0, .75, -.05); head.add(band);
    for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * .6, 1.75, 0); a.rotation.z = -s * .3; head.add(a); const st = box(.1, .6, .1, mat('#7a4a2a'), .04); st.position.y = .3; a.add(st); const br = box(.08, .3, .08, mat('#7a4a2a'), .03); br.position.set(s * .15, .4, 0); br.rotation.z = -s * .8; a.add(br);
      const bell = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), mat('#d8b060', { metalness: .8, roughness: .3 })); bell.position.set(0, .65, 0); a.add(bell); } }
} }); }

// ================================================================ « LA GUERRE DES GUIRLANDES » — Sandrine (Loulou) contre Farid (Patrick)
const sandrine = makeSandrine(true); sandrine.userData.badge.visible = false;
const faridNu = makePapa(false, false); faridNu.userData.badge.visible = false;   // Farid à la maison, sans bonnet
// poses en plus (au-dessus de pose3)
function pose4(ch, kind, t, k = 0) {
  const extra = ['carryBox', 'carryTree', 'tiptoe', 'present', 'lieUp', 'sitUpRage', 'pillow', 'frozen', 'placeTree', 'pointShout', 'phoneUp', 'innocent', 'shove'];
  if (!extra.includes(kind)) return pose3(ch, kind, t, k);
  pose2(ch, 'idle', t); const { legs, arms, elbows, hands, head, root } = ch.userData; const SC = root.scale.y; const s = Math.sin(t * 7);
  switch (kind) {
    case 'carryBox': case 'carryTree': arms[0].rotation.set(-1.25, 0, .35); elbows[0].rotation.x = -.45; arms[1].rotation.set(-1.25, 0, -.35); elbows[1].rotation.x = -.45; if (kind === 'carryTree') { legs[0].rotation.x = s * .35; legs[1].rotation.x = -s * .35; } break;
    case 'tiptoe': { const q = Math.sin(t * 3.5); legs[0].rotation.x = q * .4; legs[1].rotation.x = -q * .4; arms[0].rotation.set(-1.25, 0, .35); elbows[0].rotation.x = -.45; arms[1].rotation.set(-1.25, 0, -.35); elbows[1].rotation.x = -.45; root.position.y = .08 * SC + Math.abs(q) * .06 * SC; root.rotation.x = .12; head.rotation.y = Math.sin(t * 1.7) * .5; break; }
    case 'present': arms[1].rotation.set(-.6, 0, 1.0 + Math.sin(t * 3) * .1); elbows[1].rotation.x = -.3; arms[0].rotation.set(-.6, 0, -1.0 - Math.sin(t * 3) * .1); elbows[0].rotation.x = -.3; break;
    case 'lieUp': root.rotation.x = -Math.PI / 2; root.position.y = .52 * SC; root.position.z = 2.45 * SC; arms[0].rotation.z = -.2; arms[1].rotation.z = .2; head.rotation.x = -.15; break;
    case 'sitUpRage': { const q = Math.sin(t * 16); legs[0].rotation.x = -1.5; legs[1].rotation.x = -1.5; root.position.y = -1.45 * SC; arms[0].rotation.set(-.4, 0, .6 + q * .1); elbows[0].rotation.x = -1.9; arms[1].rotation.set(-.4, 0, -.6 - q * .1); elbows[1].rotation.x = -1.9; head.rotation.x = -.1 + q * .03; break; }
    case 'pillow': legs[0].rotation.x = s * .5; legs[1].rotation.x = -s * .5; arms[0].rotation.set(-.3, 0, .35); elbows[0].rotation.x = -1.4; arms[1].rotation.x = s * .4; root.position.y = Math.abs(Math.cos(t * 7)) * .1 * SC; head.rotation.x = .15; break;
    case 'frozen': arms[1].rotation.set(-1.0, 0, -.1); elbows[1].rotation.x = -1.2; arms[0].rotation.set(-.3, 0, .35); elbows[0].rotation.x = -1.4; head.rotation.set(0, 0, 0); break;
    case 'placeTree': arms[0].rotation.set(-1.4, 0, .3); elbows[0].rotation.x = -.3; arms[1].rotation.set(-1.4, 0, -.3); elbows[1].rotation.x = -.3; root.rotation.x = .2; break;
    case 'pointShout': { const q = Math.sin(t * 14); arms[1].rotation.set(-1.5, 0, .1); elbows[1].rotation.x = -.1; arms[0].rotation.set(-.4, 0, .5 + q * .1); elbows[0].rotation.x = -1.8; root.rotation.x = -.06 + q * .02; break; }
    case 'phoneUp': arms[1].rotation.set(-1.9, 0, -.1); elbows[1].rotation.x = -.5; arms[0].rotation.set(-1.7, 0, .3); elbows[0].rotation.x = -.6; head.rotation.x = -.15; break;
    case 'innocent': arms[0].rotation.set(0, 0, -.1); arms[1].rotation.set(0, 0, .1); head.rotation.set(-.25, Math.sin(t * 1.3) * .35, 0); break;
    case 'shove': arms[0].rotation.set(-1.5, 0, .2); elbows[0].rotation.x = -.1; arms[1].rotation.set(-1.5, 0, -.2); elbows[1].rotation.x = -.1; root.rotation.x = .15; legs[0].rotation.x = -.4; legs[1].rotation.x = .3; break;
  }
}
// ---------------------------------------------------------------- accessoires
function xtree(s = 1, seed = 1) { const g_ = new THREE.Group(); const r_ = rng(seed); const trunk = box(.3, .5, .3, mat('#5a3a22')); trunk.position.y = .25; g_.add(trunk); const pot = new THREE.Mesh(new THREE.CylinderGeometry(.42, .34, .45, 16), mat(['#b3122a', '#d8b060', '#f4f4f4'][seed % 3], { roughness: .5 })); pot.position.y = .22; g_.add(pot);
  for (let i = 0; i < 4; i++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(1.2 - i * .24, 1.2, 10), mat('#1f6b3a', { roughness: .85 })); cn.position.y = .95 + i * .62; cn.castShadow = true; g_.add(cn); }
  const bc = ['#ff4040', '#ffd23f', '#40a0ff', '#ffffff', '#ff7ac0']; for (let i = 0; i < 18; i++) { const a = r_() * 6.28, h = .7 + r_() * 2.4, rad = Math.max(.15, 1.1 - (h - .7) * .38); const bl = new THREE.Mesh(new THREE.SphereGeometry(.07 + r_() * .04, 8, 6), new THREE.MeshBasicMaterial({ color: bc[i % 5], toneMapped: false })); bl.position.set(Math.cos(a) * rad, h, Math.sin(a) * rad); g_.add(bl); }
  const st = new THREE.Mesh(new THREE.OctahedronGeometry(.18), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false })); st.position.y = 3.35; g_.add(st); g_.scale.setScalar(s); return g_; }
function cartonMesh(label = 'NOËL') { const g_ = new THREE.Group(); const b = box(1.1, .75, .8, mat('#b8885a', { roughness: .9 }), .03); g_.add(b); const tp = box(1.12, .04, .2, mat('#d8c8a8')); tp.position.y = .39; g_.add(tp);
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(.8, .3), new THREE.MeshBasicMaterial({ map: canvasTex(256, 96, (c) => { c.fillStyle = '#b8885a'; c.fillRect(0, 0, 256, 96); c.fillStyle = '#b3122a'; c.font = "900 64px 'Inter Display'"; c.textAlign = 'center'; c.fillText(label, 128, 72); }) })); lb.position.set(0, 0, .41); g_.add(lb); return g_; }
function garland(pts, n, seed = 3) { const g_ = new THREE.Group(); const crv = new THREE.CatmullRomCurve3(pts); const wire = new THREE.Mesh(new THREE.TubeGeometry(crv, 60, .015, 4), mat('#1a3a1a')); g_.add(wire); g_.userData.bulbs = [];
  for (let i = 0; i < n; i++) { const p = crv.getPoint(i / (n - 1)); const bl = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), new THREE.MeshBasicMaterial({ color: ['#ff4040', '#ffd23f', '#40a0ff', '#40ff80', '#ff7ac0'][(i + seed) % 5], toneMapped: false })); bl.position.copy(p); g_.add(bl); g_.userData.bulbs.push(bl); } return g_; }
function blink(g_, t, speed = 3, phase = 0) { g_.userData.bulbs.forEach((b, i) => b.visible = ((Math.floor(t * speed + phase) + i) % 3) !== 0); }
function santa(s = 1) { const g_ = new THREE.Group(); const red = mat('#c8102a', { roughness: .6 }), wh = mat('#f8f6f2'); const bd = box(1.0, 1.1, .8, red, .3); bd.position.y = .9; g_.add(bd); const belt = box(1.02, .14, .82, mat('#111')); belt.position.y = .7; g_.add(belt);
  const hd = box(.7, .65, .65, mat('#f2c8a8'), .2); hd.position.y = 1.8; g_.add(hd); const beard = box(.72, .45, .3, wh, .15); beard.position.set(0, 1.62, .25); g_.add(beard); const hat = new THREE.Mesh(new THREE.ConeGeometry(.4, .7, 16), red); hat.position.y = 2.4; hat.rotation.z = .3; g_.add(hat); const pp = new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 8), wh); pp.position.set(-.18, 2.72, 0); g_.add(pp);
  for (const sx of [-.25, .25]) { const l = box(.3, .5, .3, red, .08); l.position.set(sx, .25, 0); g_.add(l); } g_.scale.setScalar(s); return g_; }
const pillowM = box(1.3, .4, .8, mat('#f4f1ea', { roughness: .95 }), .18);
const faridPillow = (() => { const p = pillowM.clone(); faridNu.userData.hands[0].add(p); p.position.set(.2, -.2, .4); p.rotation.z = .3; p.visible = false; PROPS.push(p); return p; })();
const carryTree = (() => { const t_ = xtree(.5, 7); faridNu.userData.root.add(t_); t_.position.set(0, 1.2, 1.7); t_.visible = false; PROPS.push(t_); return t_; })();
const sandBox = (() => { const b = cartonMesh(); sandrine.userData.root.add(b); b.position.set(0, 3.4, 1.4); b.scale.setScalar(1.6); b.visible = false; PROPS.push(b); return b; })();
const sandTree = (() => { const t_ = xtree(.32, 9); sandrine.userData.root.add(t_); t_.position.set(0, 2.0, 1.7); t_.visible = false; PROPS.push(t_); return t_; })();
const faridNuBeer = attach(faridNu, 1, beerGlass(.85), -.55, .25, 0); faridNuBeer.scale.setScalar(2.0);
const NEIGH_PH = COP.map(c => { const p = attach(c, 1, phoneMesh(), -.45, .5, -1.2); return p; });

// ---------------------------------------------------------------- 1) SALON (14 emplacements de sapins, guirlandes, boules)
const SAL = V(3000, 0, 0); const SAL_TREES = [], SAL_GARL = [], SAL_BALLS = []; const salonLights = {}; const cartons = [];
{ const r = room('salon', SAL.x, SAL.z, { w_: 22, d: 16, h: 7, wall: '#e8dcc8', floor: '#9a6e4a', ceil: '#f4efe6' });
  windowPane(r, 5.5, 3.8, -7.84, 3.2, 2.4, '#2a3a7a', true); windowPane(r, -5.5, 3.8, -7.84, 3.2, 2.4, '#2a3a7a', true);
  const sofa = box(1.8, 1.1, 5, mat('#6a7a8a', { roughness: .9 }), .2); sofa.position.set(-9.3, .55, 1.5); r.add(sofa); const sb = box(.5, 1.4, 5, mat('#6a7a8a', { roughness: .9 }), .2); sb.position.set(-10.2, 1.25, 1.5); r.add(sb);
  const fire = box(3, 2.6, .8, mat('#d8cbb8', { roughness: .8 })); fire.position.set(-8.5, 1.3, -6.9); r.add(fire); const hole = box(1.6, 1.2, .2, mat('#1a120c')); hole.position.set(-8.5, .9, -6.45); r.add(hole); const flame = new THREE.PointLight(0xff8a3a, 6, 7, 1.6); flame.position.set(-8.5, 1, -6); r.add(flame); salonLights.fire = flame;
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, .04, 48), mat('#b34a3a', { roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); rug.position.set(0, .02, -2.5); r.add(rug);
  
  // 16 emplacements de sapins
  const spots = [[-4, -6.6], [4, -6.6], [-2, -6.8], [2, -6.8], [0, -7.0], [-3, -4.6], [3, -4.6], [-1.1, -4.9], [1.1, -4.9], [-3.8, -2.6], [3.8, -2.6], [-4.4, -.2], [4.4, -.2], [-5.6, -5.0], [5.6, -5.0], [0, -3.0]];
  spots.forEach(([x, z], i) => { const tr = xtree(.85 + (i % 3) * .1, i + 1); tr.position.set(x, 0, z); r.add(tr); tr.visible = false; SAL_TREES.push(tr); });
  for (let k = 0; k < 6; k++) { const y = 6.2 - (k % 2) * .5; const gl = garland(k < 2 ? [V(-10.8, y, -7.7), V(-5, y - .6, -7.7), V(0, y, -7.7), V(5, y - .6, -7.7), V(10.8, y, -7.7)] : k < 4 ? [V(k === 2 ? -10.75 : 10.75, 6, -7.5), V(k === 2 ? -10.75 : 10.75, 5.3, -3), V(k === 2 ? -10.75 : 10.75, 6, 1.5), V(k === 2 ? -10.75 : 10.75, 5.4, 6)] : [V(-10, 6.8, -6 + (k - 4) * 6), V(-3, 6.2, -5 + (k - 4) * 6), V(3, 6.8, -6 + (k - 4) * 6), V(10, 6.2, -5 + (k - 4) * 6)], 30, k); r.add(gl); gl.visible = false; SAL_GARL.push(gl); }
  for (let i = 0; i < 40; i++) { const r_ = rng(i + 70); const b = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 8), new THREE.MeshStandardMaterial({ color: ['#e8333a', '#ffd23f', '#3a8dff', '#ff7ac0', '#2fbf71'][i % 5], metalness: .6, roughness: .2 })); b.position.set(-10 + r_() * 20, 5.2 + r_() * 1.6, -7 + r_() * 13); const st = box(.01, 6.95 - b.position.y, .01, mat('#ddd')); st.position.set(b.position.x, (6.95 + b.position.y) / 2, b.position.z); r.add(b, st); b.visible = st.visible = false; SAL_BALLS.push([b, st]); }
  for (let i = 0; i < 7; i++) { const c_ = cartonMesh(i % 2 ? 'NOËL' : 'GUIRLANDES'); c_.position.set(-1.8 + (i % 4) * 1.15, .38 + Math.floor(i / 4) * .76, .8 - (i % 2) * .1); c_.rotation.y = (i % 3 - 1) * .1; r.add(c_); cartons.push(c_); }
  const amb = new THREE.PointLight(0xffe2b8, 10, 20, 1.5); amb.position.set(0, 5.8, -1); r.add(amb); salonLights.amb = amb; const night = new THREE.PointLight(0x5a7ad8, 0, 20, 1.5); night.position.set(0, 5, 2); r.add(night); salonLights.night = night;
  const treeGlow = new THREE.PointLight(0xffb070, 0, 22, 1.5); treeGlow.position.set(0, 3, -4); r.add(treeGlow); salonLights.trees = treeGlow; }

// ---------------------------------------------------------------- 2) CHAMBRE (réveil, lit double, fenêtre qui clignote)
const CHB = V(3300, 0, 0); const clockTex = canvasTex(256, 128, () => {}); let winFlash;
function drawClock(s) { const c = clockTex.image.getContext('2d'); c.fillStyle = '#0a0a0e'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#ff3a3a'; c.font = "900 84px 'Inter Display'"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 128, 68); clockTex.needsUpdate = true; }
{ const r = room('chambre2', CHB.x, CHB.z, { w_: 14, d: 12, h: 6.5, wall: '#c8b8d8', floor: '#7a5a3e', ceil: '#efe8f4' });
  const bed = box(4.6, .7, 5.6, mat('#5a3a26'), .08); bed.position.set(0, .35, -3.2); r.add(bed); const mat_ = box(4.4, .4, 5.4, mat('#f4f1ea'), .15); mat_.position.set(0, .9, -3.2); r.add(mat_);
  const duv = box(4.5, .28, 3.8, mat('#3a5a9a', { roughness: .9 }), .14); duv.position.set(0, 1.2, -2.4); r.add(duv); for (const sx of [-1.1, 1.1]) { const pl = box(1.7, .4, 1.0, mat('#ffffff'), .18); pl.position.set(sx, 1.25, -5.3); r.add(pl); }
  const head_ = box(4.8, 2.2, .3, mat('#4a2e1e'), .06); head_.position.set(0, 1.1, -6.0); r.add(head_);
  const ns = box(1, 1, 1, mat('#5a3a26'), .05); ns.position.set(3.1, .5, -5.2); r.add(ns); const ck = box(.8, .42, .35, mat('#1a1a1e'), .05); ck.position.set(3.1, 1.21, -5.05); r.add(ck); const ckf = new THREE.Mesh(new THREE.PlaneGeometry(.72, .34), new THREE.MeshBasicMaterial({ map: clockTex, toneMapped: false })); ckf.position.set(3.1, 1.21, -4.87); r.add(ckf);
  windowPane(r, -4.2, 3.4, -5.84, 2.6, 2.2, '#2a3a7a', true);
  winFlash = new THREE.PointLight(0xffffff, 0, 14, 1.4); winFlash.position.set(-3.6, 3.2, -4.4); r.add(winFlash);
  const lamp = new THREE.PointLight(0xffc890, 4, 10, 1.6); lamp.position.set(3.0, 2.4, -4.6); r.add(lamp); ceilingLamp(r, 0, 1, 6.5, 0xffe2b8, 4, 12); }

// ---------------------------------------------------------------- 3) TOILETTES (guirlande, mini sapin)
const WC = V(3500, 0, 0); let wcGarl;
{ const r = room('wc', WC.x, WC.z, { w_: 11, d: 12, h: 6, wall: '#d8e8e4', floor: '#e8e8e8', ceil: '#f4f4f4' });
  const w = mat('#fbfbfb', { roughness: .2 }); const bowl = new THREE.Mesh(new THREE.CylinderGeometry(.55, .4, .8, 24), w); bowl.position.set(0, .4, -2.6); r.add(bowl); const seat = new THREE.Mesh(new THREE.TorusGeometry(.48, .08, 10, 24), w); seat.rotation.x = Math.PI / 2; seat.position.set(0, .82, -2.5); r.add(seat);
  const tank = box(1.2, 1.0, .5, w, .08); tank.position.set(0, 1.3, -3.15); r.add(tank); const mini = xtree(.28, 5); mini.position.set(0, 1.8, -3.15); r.add(mini);
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .3, 16), w); roll.rotation.z = Math.PI / 2; roll.position.set(1.4, 1.2, -3.3); r.add(roll);
  wcGarl = garland([V(-3.4, 5.2, -3.3), V(-1.6, 4.6, -3.3), V(0, 5.2, -3.3), V(1.6, 4.6, -3.3), V(3.4, 5.2, -3.3), V(3.35, 4.2, -1), V(3.35, 5.2, 1.5)], 34, 2); r.add(wcGarl);
  const lt = new THREE.PointLight(0xfff0d8, 6, 9, 1.6); lt.position.set(0, 5, 0); r.add(lt); }

// ---------------------------------------------------------------- 4) LA MAISON (extérieur, nuit) + camion EMS + voisins
const HOUSE = V(2700, 0, 0); const HG = []; let roofSanta, vanDoors = [], houseGlow, gardenTrees = [];
function makeVan(parent, x, z, ry) { const van = new THREE.Group(); van.position.set(x, 0, z); van.rotation.y = ry; parent.add(van); const wht = mat('#f4f4f2', { roughness: .35, metalness: .1 });
  const bodyV = box(5.2, 2.6, 2.3, wht, .25); bodyV.position.set(0, 1.75, 0); van.add(bodyV); const cab = box(1.6, 1.9, 2.25, wht, .3); cab.position.set(3.2, 1.4, 0); van.add(cab); const ws = box(.1, 1.0, 2.0, mat('#1c2a3a', { roughness: .1, metalness: .3 })); ws.position.set(3.95, 1.85, 0); ws.rotation.z = -.25; van.add(ws);
  for (const sx of [-1.6, 3.0]) for (const sz of [-1.15, 1.15]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.48, .48, .3, 24), mat('#151515')); wh.rotation.x = Math.PI / 2; wh.position.set(sx, .48, sz); van.add(wh); }
  const emsTex = canvasTex(512, 256, (c) => { c.clearRect(0, 0, 512, 256); c.fillStyle = '#d0101b'; c.font = "900 170px 'Inter Display'"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EMS', 256, 128); });
  for (const sz of [1.16, -1.16]) { const lg = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.5), new THREE.MeshBasicMaterial({ map: emsTex, transparent: true })); lg.position.set(-.2, 1.9, sz); if (sz < 0) lg.rotation.y = Math.PI; van.add(lg); }
  const inside = box(.1, 2.3, 2.1, mat('#2a2a2e')); inside.position.set(-2.5, 1.75, 0); van.add(inside); const s_ = santa(.95); s_.position.set(-1.6, .55, 0); s_.rotation.y = -Math.PI / 2; van.add(s_);
  for (const sz of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(-2.62, 1.75, sz * 1.13); van.add(piv); const d = box(.08, 2.5, 1.12, wht, .03); d.position.set(0, 0, -sz * .56); piv.add(d); vanDoors.push([piv, sz]); }
  const bk = box(.1, 2.5, 2.2, mat('#151518')); bk.position.set(-2.58, 1.75, 0); van.add(bk); return van; }
{ const gr = new THREE.Group(); gr.position.copy(HOUSE); scene.add(gr); const snow = box(80, .4, 60, mat('#eef2f8', { roughness: .9 })); snow.position.y = -.2; gr.add(snow);
  const sky_ = new THREE.Mesh(new THREE.PlaneGeometry(240, 100), new THREE.MeshBasicMaterial({ map: canvasTex(16, 256, (c) => { const g_ = c.createLinearGradient(0, 0, 0, 256); g_.addColorStop(0, '#04061a'); g_.addColorStop(1, '#1a2a5a'); c.fillStyle = g_; c.fillRect(0, 0, 16, 256); }), fog: false })); sky_.position.set(0, 30, -45); gr.add(sky_);
  for (let i = 0; i < 80; i++) { const r_ = rng(i + 500); const st = new THREE.Mesh(new THREE.SphereGeometry(.12, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); st.position.set(-110 + r_() * 220, 12 + r_() * 60, -44); gr.add(st); }
  const wallM = mat('#e8d8c0', { roughness: .8 }); const house = box(12, 6, 8, wallM); house.position.set(0, 3, -8); gr.add(house);
  for (const s of [-1, 1]) { const rf = box(6.9, .35, 9, mat('#6a3a2a')); rf.position.set(s * 3.0, 7.7, -8); rf.rotation.z = -s * .62; gr.add(rf); } const gable = new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const sh = new THREE.Shape(); sh.moveTo(-6, 0); sh.lineTo(6, 0); sh.lineTo(0, 4.2); sh.closePath(); return sh; })(), { depth: 8, bevelEnabled: false }), wallM); gable.position.set(0, 6, -12); gr.add(gable);
  const door = box(1.6, 2.8, .12, mat('#7a1a1a')); door.position.set(0, 1.4, -3.95); gr.add(door); const wreath = new THREE.Mesh(new THREE.TorusGeometry(.4, .12, 8, 20), mat('#1f6b3a')); wreath.position.set(0, 2.3, -3.85); gr.add(wreath);
  for (const [x, y] of [[-3.8, 1.8], [3.8, 1.8], [-3.8, 4.6], [3.8, 4.6]]) { const wn = box(2, 1.6, .1, new THREE.MeshStandardMaterial({ color: '#ffc870', emissive: new THREE.Color('#ffa040'), emissiveIntensity: 1.2 })); wn.position.set(x, y, -3.95); gr.add(wn); }
  // guirlandes de la façade (révélées par niveaux)
  const L_ = [[V(-6, 6, -3.8), V(0, 10.2, -3.8), V(6, 6, -3.8)], [V(-6, 5.9, -3.8), V(-6, 0.3, -3.8)], [V(6, 5.9, -3.8), V(6, 0.3, -3.8)], [V(-6, 3.2, -3.8), V(6, 3.2, -3.8)], [V(-1, 3, -3.8), V(0, 3.4, -3.8), V(1, 3, -3.8)], [V(-6, 6, -3.75), V(-3, 5.6, -3.75), V(0, 6, -3.75), V(3, 5.6, -3.75), V(6, 6, -3.75)], [V(-12, .6, 3), V(-6, 1, 3), V(0, .6, 3), V(6, 1, 3), V(12, .6, 3)], [V(-12, 1.2, -3), V(-12, 1.2, 3)], [V(12, 1.2, -3), V(12, 1.2, 3)]];
  L_.forEach((pts, i) => { const gl = garland(pts, 26 + i * 2, i); gr.add(gl); HG.push(gl); });
  for (let i = 0; i < 8; i++) { const tr = xtree(.9 + (i % 3) * .12, 30 + i); tr.position.set((i % 2 ? 1 : -1) * (8 + (i >> 1) * 2.4), 0, -2 + (i % 3) * 1.6); gr.add(tr); gardenTrees.push(tr); }
  const snowman = new THREE.Group(); snowman.position.set(-4, 0, 1.5); gr.add(snowman); for (const [r_, y] of [[.9, .9], [.65, 2.2], [.45, 3.1]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r_, 20, 14), mat('#fbfbfb')); b.position.y = y; snowman.add(b); } const nose = new THREE.Mesh(new THREE.ConeGeometry(.08, .4, 10), mat('#ff7a1a')); nose.rotation.x = Math.PI / 2; nose.position.set(0, 3.1, .5); snowman.add(nose); gardenTrees.push(snowman);
  roofSanta = santa(1.1); roofSanta.position.set(2.4, 8.2, -6.6); gr.add(roofSanta);
  makeVan(gr, 8.5, 3.5, -.3);
  houseGlow = new THREE.PointLight(0xff9ad8, 0, 40, 1.2); houseGlow.position.set(0, 6, 2); gr.add(houseGlow); const moon = new THREE.PointLight(0x8aa0ff, 6, 60, 1.2); moon.position.set(-10, 20, 12); gr.add(moon); const porch = new THREE.PointLight(0xffc890, 6, 12, 1.6); porch.position.set(0, 3.5, -2.5); gr.add(porch); }
// ---------------------------------------------------------------- 5) L'ESPACE (la maison vue de là-haut) + l'avion
const SPACE = V(9000, 3000, 0); let earth, beacon; const plane2 = new THREE.Group(); scene.add(plane2);
{ const gr = new THREE.Group(); gr.position.copy(SPACE); scene.add(gr);
  const et = canvasTex(1024, 512, (c) => { c.fillStyle = '#0a2a5a'; c.fillRect(0, 0, 1024, 512); c.fillStyle = '#2a5a3a'; const blob = (x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }; blob(520, 170, 60, 50); blob(560, 300, 50, 90); blob(700, 160, 150, 70); blob(260, 180, 90, 60); blob(300, 330, 50, 80); blob(820, 360, 50, 40);
    c.fillStyle = 'rgba(255,200,120,.5)'; for (let i = 0; i < 260; i++) c.fillRect(480 + Math.random() * 300, 120 + Math.random() * 120, 2, 2); });
  earth = new THREE.Mesh(new THREE.SphereGeometry(40, 64, 32), new THREE.MeshStandardMaterial({ map: et, roughness: .8, emissive: new THREE.Color('#0a1a3a'), emissiveIntensity: .3 })); earth.rotation.y = -1.75; earth.rotation.x = .45; gr.add(earth);
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(41.2, 48, 24), new THREE.MeshBasicMaterial({ color: '#5aa0ff', transparent: true, opacity: .12, side: THREE.BackSide })); gr.add(atmo);
  beacon = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); beacon.position.set(0, 14, 37.4); gr.add(beacon);
  for (let i = 0; i < 300; i++) { const r_ = rng(i + 900); const st = new THREE.Mesh(new THREE.SphereGeometry(.25, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); const a = r_() * 6.28, b = r_() * 3 - 1.5; st.position.set(Math.cos(a) * 160, b * 70, Math.sin(a) * 160 - 60); gr.add(st); }
  const sunL = new THREE.PointLight(0xffffff, 80, 400, 1.0); sunL.position.set(-90, 40, 80); gr.add(sunL);
  const wm = mat('#f6f7fa', { roughness: .35 }); const fus = new THREE.Mesh(new THREE.CapsuleGeometry(.5, 3.6, 6, 14), wm); fus.rotation.z = Math.PI / 2; plane2.add(fus); const wing = box(1.2, .08, 6, wm, .03); plane2.add(wing); const tail = box(.9, 1.1, .08, mat('#e8333a'), .03); tail.position.set(-2, .6, 0); tail.rotation.z = -.35; plane2.add(tail); const st_ = box(.8, .06, 2, wm); st_.position.set(-2, .2, 0); plane2.add(st_);
  const nav = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff3030', toneMapped: false })); nav.position.set(0, -.1, 3); plane2.add(nav); }
// ---------------------------------------------------------------- 6) le Chiquito décoré par Élisabeth
const barDeco = new THREE.Group(); scene.add(barDeco); barDeco.position.copy(BAR);
{ const tc = xtree(.42, 21); tc.position.set(-4.3, COUNTER_Y + .02, -2.4); barDeco.add(tc); for (let k = 0; k < 3; k++) { const gl = garland([V(-9.5, 5.6 - k * .2, -6.6 + k * 2.5), V(-4, 5.0 - k * .2, -6.6 + k * 2.5), V(0, 5.6 - k * .2, -6.6 + k * 2.5), V(4, 5.0 - k * .2, -6.6 + k * 2.5), V(9.5, 5.6 - k * .2, -6.6 + k * 2.5)], 36, k); barDeco.add(gl); }
  for (const x of [-7.5, 7.5]) { const tr = xtree(.95, 40 + x); tr.position.set(x, 0, -5.4); barDeco.add(tr); } const hat = new THREE.Group(); barDeco.add(hat); }
const elisaHat = (() => { const h = new THREE.Group(); h.position.set(0, 1.42, -.05); patron.userData.head.add(h); const band = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .38, 24), mat('#f8f6f2', { roughness: 1 })); h.add(band); const cone = new THREE.Mesh(new THREE.ConeGeometry(.82, 1.3, 24), mat('#d8232a', { roughness: .8 })); cone.position.set(.25, .75, 0); cone.rotation.z = -.5; h.add(cone); const pp = new THREE.Mesh(new THREE.SphereGeometry(.22, 14, 10), mat('#f8f6f2')); pp.position.set(.75, 1.25, 0); h.add(pp); return h; })();

// ---------------------------------------------------------------- particules
const confIm = new THREE.InstancedMesh(new THREE.PlaneGeometry(.16, .24), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), 180); confIm.frustumCulled = false; scene.add(confIm); confIm.visible = false; const confS = []; { const r_ = rng(13); const pal = ['#ffd23f', '#e8333a', '#2fbf71', '#3a8dff', '#ffffff', '#ff6fa8']; for (let i = 0; i < 180; i++) { confS.push([r_(), r_(), r_(), r_()]); confIm.setColorAt(i, new THREE.Color(pal[i % 6])); } }
function animConf2(t0, t, c, sx, top, sz = 6) { confIm.visible = true; confS.forEach((s, i) => { const tt = Math.max(0, t - t0 - s[3] * .4); DM.position.set(c.x + (s[0] - .5) * sx + Math.sin(tt * 3 + i) * .4, top - tt * (1.5 + s[2] * 1.4), c.z + (s[1] - .5) * sz); DM.rotation.set(tt * 6 * s[2], tt * 5 * s[0], i); DM.scale.setScalar(1); DM.updateMatrix(); confIm.setMatrixAt(i, DM.matrix); }); confIm.instanceMatrix.needsUpdate = true; }

// ---------------------------------------------------------------- chronologie
const w = i => CAP[Math.min(i, CAP.length - 1)].t + VO, we = i => CAP[Math.min(i, CAP.length - 1)].e + VO;
let CAMI_ = 5, SHAKE = 0;
// nombre de sapins dans le salon selon le moment
function nTrees(t) { if (t < w(20)) return 0; if (t < w(22)) return Math.min(14, Math.floor((t - w(20)) / (w(22) - w(20)) * 14) + 1); if (t < w(56)) return 14; if (t < w(78)) return 13; if (t < w(85)) return 13 + Math.min(2, Math.floor((t - w(81)) / .35) + 1) * (t > w(81) ? 1 : 0);
  if (t < w(113)) { const k = Math.floor((t - w(85)) / 1.2); return 15 + (k % 2 ? 1 : 0); } return 16; }
function update(t) {
  ALL2.forEach(c => { c.visible = false; c.scale.setScalar(1); c.userData.badge.visible = false; }); PROPS.forEach(p => p.visible = false); confIm.visible = false; plane2.visible = false; barDeco.visible = false; elisaHat.visible = false;
  CAMI_ = 5; SHAKE = 0; SEPIA = 0; const S = (a, b) => t >= w(a) && t < w(b);
  // salon : sapins, guirlandes, boules, cartons, éclairage jour / nuit
  const nt = nTrees(t); SAL_TREES.forEach((tr, i) => { tr.visible = i < nt; if (tr.visible) { const born = t < w(22) ? w(20) + i / 14 * (w(22) - w(20)) : -9; const k = easeBack(seg(t, born, born + .3)); tr.scale.setScalar((.85 + (i % 3) * .1) * (born > 0 ? k : 1)); } });
  const gl = t < w(22) ? 0 : t < w(27) ? Math.floor(seg(t, w(22), w(27)) * 6) : 6; SAL_GARL.forEach((g_, i) => { g_.visible = i < gl; blink(g_, t, 2.5, i); });
  const nb = t < w(35) ? 0 : Math.min(40, Math.floor((t - w(35)) * 18)); SAL_BALLS.forEach(([b, st], i) => { b.visible = st.visible = i < nb; });
  cartons.forEach(c_ => c_.visible = t < w(22));
  const nightSal = (S(56, 69) || (t >= w(85) && t < w(113) && Math.floor((t - w(85)) / 1.2) % 2 === 0));
  salonLights.amb.intensity = nightSal ? .4 : 10; salonLights.night.intensity = nightSal ? 8 : 0; salonLights.trees.intensity = nt > 0 ? (nightSal ? 10 : 4) : 0;
  // maison : niveau de déco qui monte
  const lvl = t < w(27) ? 0 : t < w(134) ? 5 : HG.length; HG.forEach((g_, i) => { g_.visible = i < lvl; blink(g_, t, t > w(134) ? 7 : 2.5, i); }); gardenTrees.forEach((o, i) => o.visible = t > w(134) || i < 2);
  roofSanta.visible = t >= w(27) && !S(102, 113); roofSanta.rotation.y = Math.sin(t * 3) * .2; roofSanta.position.y = 8.2 + Math.abs(Math.sin(t * 6)) * .15;
  houseGlow.intensity = t > w(134) ? 18 + 14 * Math.sin(t * 20) : 0; houseGlow.color.setHSL((t * .7) % 1, .8, .6);
  vanDoors.forEach(([p, sz]) => p.rotation.y = sz * (S(102, 113) ? lerp(1.9, 0, seg(t, w(110), w(112))) : 0));
  // chambre : réveil + flash de la fenêtre
  drawClock(t < w(48) ? '06:00' : t < w(56) ? '06:01' : '23:47'); winFlash.intensity = S(157, 169) ? 18 + 12 * Math.sin(t * 25) : 0; winFlash.color.setHSL((t * 1.3) % 1, .9, .6); blink(wcGarl, t, 3);
  if (beacon) { beacon.scale.setScalar(1 + .6 * Math.abs(Math.sin(t * 9))); beacon.material.color.setHSL((t * .9) % 1, 1, .7); }
  const NIGHT = S(27, 35) || S(41, 56) || nightSal || S(102, 113) || S(134, 141) || S(147, 182); hemi.intensity = NIGHT ? .3 : 1.35; sun.intensity = NIGHT ? .2 : 2.7;
  // A. intro : Sandrine, cartons à 6 h
  if (t < w(20)) { const R_ = SAL; place2(sandrine, R_.x + .3, 0, R_.z + 2.2, -.15); const carrying = t > w(16); pose4(sandrine, carrying ? 'carryBox' : t < w(8) ? 'cheer' : 'present', t); sandBox.visible = carrying; setFace2(sandrine, t < w(8) ? 'laugh' : 'happy', false, t); }
  // B. 14 sapins, guirlandes, Père Noël sur le toit, boules
  if (S(20, 41)) { const R_ = SAL; if (!S(27, 35)) { place2(sandrine, R_.x, 0, R_.z + 1.5, 0); pose4(sandrine, t < w(27) ? 'present' : 'cheer', t); setFace2(sandrine, 'laugh', false, t); } }
  // C/D. la chambre à 6 h
  if (S(41, 56)) { const C_ = CHB; place2(faridNu, C_.x + 1.0, .62, C_.z - 4.3, 0); pose4(faridNu, t < w(48) ? 'sitUpRage' : 'lieUp', t); if (t < w(48)) { faridNu.position.y = .85; faridNu.position.z = C_.z - 4.2; } setFace2(faridNu, t < w(48) ? 'grumpy' : 'sleep', t < we(47) && t > w(41), t);
    if (t >= w(48)) { place2(sandrine, C_.x - 2.6, 0, C_.z + 1.4, .9); pose4(sandrine, 'cheer', t); setFace2(sandrine, 'laugh', false, t); } }
  // E. le soir même… un sapin a disparu (nuit, salon)
  if (S(56, 69)) { const R_ = SAL; if (t < w(65)) { place2(faridNu, R_.x - 4 + seg(t, w(56), w(65)) * 8, 0, R_.z + 1.6, Math.PI / 2); pose4(faridNu, 'tiptoe', t); carryTree.visible = true; setFace2(faridNu, 'smug', false, t); }
    else { place2(sandrine, R_.x - 2.5, 0, R_.z + 1.5, -.4); pose4(sandrine, 'shrug', t); setFace2(sandrine, 'shock', false, t); } }
  // F. « Moi ? J'ai rien fait »
  if (S(69, 78)) { const R_ = SAL; place2(faridNu, R_.x + 1.5, 0, R_.z + .5, -.2); pose4(faridNu, 'innocent', t); setFace2(faridNu, 'smug', t < we(77), t); }
  // G. « j'en ai mis deux »
  if (S(78, 85)) { const R_ = SAL; place2(sandrine, R_.x - 1.2, 0, R_.z + .6, .3); pose4(sandrine, t > w(81) ? 'placeTree' : 'present', t); sandTree.visible = t > w(80) && t < w(83); setFace2(sandrine, 'smug', false, t); }
  // H. la guerre (nuit / jour en alternance), le Père Noël caché dans le camion
  if (S(85, 113)) { const R_ = SAL; const night = Math.floor((t - w(85)) / 1.2) % 2 === 0;
    if (t < w(102)) { if (night) { place2(faridNu, R_.x - 3 + ((t - w(85)) % 1.2) * 5, 0, R_.z + 1.6, Math.PI / 2); pose4(faridNu, 'tiptoe', t); carryTree.visible = true; setFace2(faridNu, 'smug', false, t); }
      else { place2(sandrine, R_.x + 3 - ((t - w(85)) % 1.2) * 4, 0, R_.z + 1.6, -Math.PI / 2); pose4(sandrine, 'carryTree', t); sandTree.visible = true; setFace2(sandrine, 'happy', false, t); } }
    else { const H_ = HOUSE; place2(faridNu, H_.x + 4.3, 0, H_.z + 2.4, Math.PI / 2); pose4(faridNu, t < w(110) ? 'idle' : 'shove', t); setFace2(faridNu, 'smug', false, t); } }
  // I. Farid explose dans le salon, puis les toilettes
  if (S(113, 128)) { if (t < w(126)) { const R_ = SAL; place2(faridNu, R_.x, 0, R_.z - .5, 0); pose4(faridNu, 'pointShout', t); setFace2(faridNu, 'grumpy', t < we(127), t); }
    else { const W_ = WC; place2(faridNu, W_.x - 1.6, 0, W_.z + .8, -.6); pose4(faridNu, 'rage', t); setFace2(faridNu, 'grumpy', true, t); } }
  // J. Sandrine fière
  if (S(128, 134)) { const W_ = WC; place2(sandrine, W_.x + 1.5, 0, W_.z + .6, .5); pose4(sandrine, 'present', t); setFace2(sandrine, 'smug', false, t); }
  // K. la maison vue de l'espace, les voisins, l'avion
  if (S(147, 152)) { const H_ = HOUSE; COP.forEach((c, i) => { place2(c, H_.x - 3 + i * 3, 0, H_.z + 6.5 + (i % 2) * .8, Math.PI); pose4(c, 'phoneUp', t + i); NEIGH_PH[i].visible = true; setFace2(c, 'shock', false, t); }); }
  if (S(152, 157)) { plane2.visible = true; const k = seg(t, w(152), w(157)); const H_ = HOUSE; const a = k * Math.PI; plane2.scale.setScalar(1.6); plane2.position.set(H_.x - 9 * Math.cos(a), 15 + Math.sin(a) * 1.5, H_.z - 10 + 5 * Math.sin(a)); plane2.rotation.set(0, -a + Math.PI, Math.sin(a) * .6); }
  // L. « ÇA SUFFIT ! » dans le lit, la fenêtre clignote
  if (S(157, 169)) { const C_ = CHB; place2(faridNu, C_.x + 1.0, .62, C_.z - 4.3, 0); pose4(faridNu, 'sitUpRage', t); faridNu.position.y = .85; faridNu.position.z = C_.z - 4.2; setFace2(faridNu, t < w(163) ? 'grumpy' : 'sleep', t < we(168), t); }
  // M. l'oreiller sous le bras, direction le Chiquito
  if (S(169, 182)) { if (t < w(176)) { const H_ = HOUSE; const k = seg(t, w(169), w(176)); place2(faridNu, H_.x + 1.2, 0, H_.z - 2.5 + k * 8, 0); faridNu.rotation.y = 0; pose4(faridNu, 'pillow', t); faridPillow.visible = true; setFace2(faridNu, 'grumpy', false, t); }
    else { const U_ = RUE; const k = seg(t, w(176), w(182)); place2(faridNu, U_.x - 5 + k * 8, 0, U_.z - 2.5, Math.PI / 2); pose4(faridNu, 'pillow', t); faridPillow.visible = true; setFace2(faridNu, 'grumpy', false, t); } }
  // N–Q. le Chiquito décoré
  if (t >= w(182) && t < w(216)) { const B_ = BAR; barDeco.visible = true; elisaHat.visible = true; place2(patron, B_.x - 2.8, 0, B_.z - 3.4, .15); pose4(patron, t < w(196) ? 'present' : 'idle', t); setFace2(patron, 'happy', false, t); patronBeer.visible = false;
    const fz = t >= w(196); place2(faridNu, B_.x + 2.7, 0, B_.z - .3, Math.PI + .35); faridNu.rotation.y = Math.PI + .35; if (!fz) { place2(faridNu, B_.x + 3.5 - seg(t, w(187), w(193)) * 1.9, 0, B_.z + 1.6 - seg(t, w(187), w(193)) * 1.9, Math.PI + .5); pose4(faridNu, t < w(193) ? 'pillow' : 'idle', t); faridPillow.visible = true; }
    else { pose4(faridNu, t < w(204) ? 'pillow' : 'frozen', t); faridPillow.visible = t < w(204); faridNuBeer.visible = t >= w(204); if (t < w(204)) { const { arms, legs, root } = faridNu.userData; legs[0].rotation.x = legs[1].rotation.x = 0; root.position.y = 0; } }
    setFace2(faridNu, t >= w(213) ? 'grumpy' : t >= w(204) ? 'shock' : t >= w(196) ? 'shock' : 'grumpy', (t > w(196) && t < we(203)) || (t > w(213) && t < we(215)), t);
    COP.slice(0, 2).forEach((c, i) => { place2(c, B_.x - 3.6 - i * 1.6, 0, B_.z - .8, Math.PI - .5); pose4(c, 'cheersUp', t + i); COPBEER[i].visible = true; setFace2(c, 'laugh', false, t); });
    if (t >= w(213)) { faridNu.visible = false; place2(farid, B_.x + 2.7, 0, B_.z - .3, Math.PI + .35); pose4(farid, 'cheersUp', t); faridBeer.visible = true; setFace2(farid, 'grumpy', t < we(215), t); } }
  // R. le score final
  if (t >= w(216)) { const R_ = SAL; place2(sandrine, R_.x, 0, R_.z + 1.2, 0); pose4(sandrine, t > w(223) ? 'cheer' : 'present', t); setFace2(sandrine, t > w(223) ? 'laugh' : 'smug', false, t); if (t > w(223)) animConf2(w(223), t, V(R_.x, 0, R_.z), 12, 7); }
  // verres droits
  scene.updateMatrixWorld(true); [faridBeer, faridNuBeer, patronBeer, ...COPBEER].forEach(b => { if (!b.visible) return; const q = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); b.quaternion.copy(q); });
}
// ---------------------------------------------------------------- plans
const FR = { macro: [2.6, .15, 34], cu: [5.0, .25, 32], mcu: [6.6, .45, 36], ms: [8.6, 1.0, 38], fs: [13, 2.2, 40], ws: [22, 4, 44], grp: [15, 3, 40], vast: [130, 10, 46] };
const SUBJ = { sandrine: () => sandrine, farid: () => (faridNu.visible ? faridNu : farid), patron: () => patron, voisin: () => COP[1] };
function buildShots() {
  const S = []; const A = (i, subj, fr, yaw = 0, part, move = 'push', dt = 0) => S.push({ t: (i < 0 ? 0 : w(i)) + dt, subj, fr, yaw, part, move });
  const R_ = SAL, C_ = CHB, W_ = WC, H_ = HOUSE, B_ = BAR, U_ = RUE, SP = SPACE;
  A(-1, 'sandrine', 'ms', 10, 'body', 'push'); A(4, 'sandrine', 'mcu', -10, null, 'static'); A(8, `@${R_.x},2,${R_.z}`, 'fs', 0, null, 'push'); A(16, 'sandrine', 'ms', 20, 'body', 'push');
  A(20, `@${R_.x},2.6,${R_.z - 3}`, 'ws', 0, null, 'pan'); A(22, `@${R_.x},4.8,${R_.z - 4}`, 'fs', 0, null, 'push'); A(27, `@${H_.x + 2.4},9,${H_.z - 6.6}`, 'ms', 0, null, 'push'); A(35, `@${R_.x},4.2,${R_.z - 2}`, 'ms', 15, null, 'pan');
  A(41, `@${C_.x + 1.0},2.6,${C_.z - 3.6}`, 'ms', 0, null, 'push'); A(44, `@${C_.x + 3.1},1.21,${C_.z - 4.87}`, 'macro', 0, null, 'push'); A(48, 'sandrine', 'ms', 0, 'body', 'push'); A(52, `@${C_.x + 3.1},1.21,${C_.z - 4.87}`, 'macro', 0, null, 'static'); A(54, 'sandrine', 'mcu', 0, null, 'push');
  A(56, `@${R_.x},2.4,${R_.z + 1}`, 'fs', 0, null, 'pan'); A(65, 'sandrine', 'mcu', 0, null, 'push'); A(69, 'farid', 'mcu', 0, null, 'push'); A(73, 'farid', 'cu', 10, null, 'static'); A(78, 'sandrine', 'ms', 0, 'body', 'push'); A(81, `@${R_.x},2.2,${R_.z - 1}`, 'fs', 0, null, 'push');
  A(85, `@${R_.x},2.2,${R_.z + 1}`, 'fs', 0, null, 'static'); A(96, `@${R_.x},2.6,${R_.z - 2}`, 'fs', 0, null, 'pan'); A(102, `@${H_.x + 6.5},1.9,${H_.z + 3.5},0.6`, 'fs', 0, null, 'push'); A(107, `@${H_.x + 5.6},1.8,${H_.z + 2.7},-0.9`, 'ms', 0, null, 'static');
  A(113, 'farid', 'mcu', 0, null, 'push'); A(117, 'farid', 'cu', 0, null, 'push'); A(121, `@${R_.x},3.2,${R_.z - 2.5}`, 'ws', 0, null, 'pan'); A(126, `@${W_.x},2.4,${W_.z - 2}`, 'fs', 0, null, 'push'); A(128, 'sandrine', 'mcu', -20, null, 'push');
  A(134, `@${H_.x},5,${H_.z - 4}`, 'ws', 0, null, 'push'); A(141, `@${SP.x},${SP.y + 14},${SP.z + 37.4}`, 'vast', 0, null, 'push'); A(144, `@${SP.x},${SP.y},${SP.z}`, 'vast', 0, null, 'push', .3);
  A(147, 'voisin', 'mcu', 0, null, 'push'); A(149, `@${H_.x},3,${H_.z + 3}`, 'fs', 0, null, 'static'); A(152, `@${H_.x},13,${H_.z - 8}`, 'ws', 0, null, 'static');
  A(157, 'farid', 'mcu', 0, null, 'push'); A(161, 'farid', 'cu', 0, null, 'push'); A(163, 'farid', 'cu', 0, null, 'push');
  A(169, 'farid', 'fs', 0, 'body', 'static'); A(176, `@${U_.x},3.2,${U_.z - 4}`, 'fs', 0, null, 'push');
  A(182, 'patron', 'ms', 0, 'body', 'push'); A(186, 'patron', 'mcu', 0, null, 'push'); A(190, `@${B_.x - 3.6},${COUNTER_Y + .9},${B_.z - 2.6}`, 'ms', 0, null, 'push');
  A(196, 'farid', 'mcu', 0, null, 'push'); A(200, `@${B_.x - 4.3},${COUNTER_Y + .9},${B_.z - 2.4}`, 'mcu', 0, null, 'static'); A(204, 'farid', 'mcu', 0, null, 'static'); A(209, 'farid', 'cu', 0, null, 'push'); A(213, 'farid', 'mcu', 0, null, 'push');
  A(216, 'sandrine', 'fs', 0, 'body', 'push'); A(223, 'sandrine', 'fs', 0, 'body', 'push');
  S.sort((a, b) => a.t - b.t); S[0].t = 0; return S;
}
const sizeOf = ch => Math.max(.06, ch.scale.x * ch.userData.root.scale.y / .5);
function subjectPoint(name, part) {
  if (name.startsWith('@')) { const [x, y, z, f] = name.slice(1).split(',').map(Number); return { p: V(x, y, z), face: f || 0, k: 1 }; }
  const ch = SUBJ[name](); ch.updateMatrixWorld(true); const p = part === 'body' ? ch.userData.torso.getWorldPosition(V(0, 0, 0)) : ch.userData.hd.getWorldPosition(V(0, 0, 0));
  return { p, face: ch.rotation.y, ch, k: sizeOf(ch) };
}
const RAY = new THREE.Raycaster();
function cameraAt(t) {
  let i = 0; for (let k = 0; k < SHOTS.length; k++) if (SHOTS[k].t <= t) i = k;
  const sh = SHOTS[i], t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t : END, k = seg(t, sh.t, t1);
  const sp = subjectPoint(sh.subj, sh.part), { p, face } = sp; const [D0, H0, fov] = FR[sh.fr]; const d0 = D0 * sp.k, h = H0 * sp.k;
  const d = d0 * (sh.move === 'push' || sh.move === 'topPush' ? lerp(1.08, .92, ease(k)) : 1), yaw = face + sh.yaw * Math.PI / 180 + (sh.move === 'pan' ? lerp(-.18, .18, ease(k)) : 0);
  const dir = V(Math.sin(yaw), 0, Math.cos(yaw)); let cam = p.clone().addScaledVector(dir, d).add(V(0, h, 0)); const look = p.clone();
  if (sh.move === 'top') cam = p.clone().addScaledVector(dir, d * .3).add(V(0, d * .95, 0));
  const toCam = cam.clone().sub(look), L = toCam.length(); RAY.set(look, toCam.normalize()); RAY.far = L;
  const hit = RAY.intersectObjects(BLOCKERS, false)[0]; if (hit && hit.distance > .5) cam = look.clone().addScaledVector(toCam, Math.max(1.0, hit.distance - .3));
  const sub = sp.ch, seg3 = look.clone().sub(cam), sl = seg3.length(); seg3.normalize();
  if (sub) for (const c of ALL2) { if (!c.visible || c === sub) continue; const ctr = c.userData.torso.getWorldPosition(V(0, 0, 0)), hp = c.userData.hd.getWorldPosition(V(0, 0, 0));
    for (const q of [ctr, hp]) { const rel = q.clone().sub(cam), along = rel.dot(seg3); if (along < .2 || along > sl - .8) continue; if (rel.addScaledVector(seg3, -along).length() < 1.3) { c.visible = false; break; } } }
  if (SHAKE > 0) { cam.x += Math.sin(t * 90) * .12 * SHAKE; cam.y += Math.cos(t * 77) * .1 * SHAKE; }
  return { p: cam, c: look, f: fov };
}
function project(v) { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, p.z]; }

function pill2(s, x, y, size, bg, fg, sc = 1) { g.save(); g.translate(x, y); g.scale(sc, sc); g.font = `900 ${size}px 'Inter Display'`; const tw = g.measureText(s).width + size * 1.1, th = size * 1.5; g.beginPath(); g.roundRect(-tw / 2, -th / 2, tw, th, th * .3); g.fillStyle = bg; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowOffsetY = 8; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 6; g.strokeStyle = '#1c1c22'; g.stroke(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 3); g.restore(); }
function cross2(x, y, t0, t) { const k = easeBack(seg(t, t0, t0 + .25)); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fillStyle = '#e8333a'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(-26, -26); g.lineTo(26, 26); g.moveTo(26, -26); g.lineTo(-26, 26); g.stroke(); g.restore(); }
function thought(x, y, t0, t, draw, r = 150) { const k = easeBack(seg(t, t0, t0 + .3)); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = 'rgba(255,255,255,.96)'; g.strokeStyle = '#1c1c22'; g.lineWidth = 7;
  for (const [cx, cy, cr] of [[-r * .7, r * 1.1, 18], [-r * .45, r * .85, 28]]) { g.beginPath(); g.arc(cx, cy, cr, 0, 7); g.fill(); g.stroke(); } g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; g.arc(Math.cos(a) * r * .78, Math.sin(a) * r * .55, r * .34, 0, 7); } g.fill(); g.beginPath(); g.ellipse(0, 0, r * 1.05, r * .8, 0, 0, 7); g.fill(); g.stroke(); draw(); g.restore(); }
function speech(text, x, y, t0, t, tail = -1, t1 = 1e9) { if (t < t0 || t > t1) return; const k = easeBack(seg(t, t0, t0 + .25)); g.save(); g.translate(x, y); g.scale(k, k); g.font = "800 54px 'Inter Display'"; const lines = text.split('\n'); const bw = Math.max(...lines.map(l => g.measureText(l).width)) + 80, bh = lines.length * 64 + 50;
  g.fillStyle = '#fff'; g.strokeStyle = '#1c1c22'; g.lineWidth = 7; g.beginPath(); g.moveTo(tail * 30, bh / 2 - 4); g.lineTo(tail * 90, bh / 2 + 60); g.lineTo(tail * -20, bh / 2 - 4); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-bw / 2, -bh / 2, bw, bh, 36); g.fill(); g.stroke();
  g.fillStyle = '#1c1c22'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, 0, (i - (lines.length - 1) / 2) * 64 + 3)); g.restore(); }
function headPx(ch, dy = 1.3) { ch.updateMatrixWorld(true); const p = ch.userData.hd.getWorldPosition(V(0, 0, 0)); p.y += dy * sizeOf(ch); return project(p); }
// ---------------------------------------------------------------- habillage 2D
function card(x, y, w_, h_, r, fill, stroke = '#1c1c22', lw = 6) { g.beginPath(); g.roundRect(x - w_ / 2, y - h_ / 2, w_, h_, r); g.fillStyle = fill; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowOffsetY = 8; g.shadowBlur = 10; g.fill(); g.shadowColor = 'transparent'; if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } }
function txt(s, x, y, size, col, align = 'center', weight = 900, stroke = 0) { g.font = `${weight} ${size}px 'Inter Display'`; g.textAlign = align; g.textBaseline = 'middle'; if (stroke) { g.lineJoin = 'round'; g.lineWidth = stroke; g.strokeStyle = '#1c1c22'; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }
function check2(x, y, t0, t, col = '#2fbf71') { const k = easeBack(seg(t, t0, t0 + .25)); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-22, 2); g.lineTo(-5, 19); g.lineTo(24, -17); g.stroke(); g.restore(); }
function crossS(x, y, t0, t) { const k = easeBack(seg(t, t0, t0 + .25)); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fillStyle = '#e8333a'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, -20); g.lineTo(20, 20); g.moveTo(20, -20); g.lineTo(-20, 20); g.stroke(); g.restore(); }
function stamp(s, x, y, t0, t, rot = -.18, col = '#e8333a', size = 96) { const k = seg(t, t0, t0 + .18); if (k <= 0) return; const sc = lerp(2.2, 1, easeOut(k)); g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = k; g.font = `900 ${size}px 'Inter Display'`; const tw = g.measureText(s).width + 60;
  g.lineWidth = 12; g.strokeStyle = col; g.strokeRect(-tw / 2, -size * .75, tw, size * 1.5); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 6); g.restore(); }
function pop(t0, t, dur = .25) { return easeBack(seg(t, t0, t0 + dur)); }
function onoma(s, x, y, t0, t, col = '#ffd23f', size = 170, rot = -.12, dur = 1.2) { if (t < t0 || t > t0 + dur) return; const k = pop(t0, t, .18); g.save(); g.translate(x, y); g.rotate(rot + Math.sin((t - t0) * 30) * .02); g.scale(k, k); g.globalAlpha = 1 - seg(t, t0 + dur - .2, t0 + dur); txt(s, 0, 0, size, col, 'center', 900, size * .16); g.restore(); }
function notes(t, x, y, t0, t1) { if (t < t0 || t > t1) return; for (let i = 0; i < 6; i++) { const ph = ((t - t0) * .8 + i / 6) % 1; g.save(); g.globalAlpha = Math.sin(ph * Math.PI); txt(i % 2 ? '♪' : '♫', x + Math.sin(ph * 6 + i) * 60 + (i - 3) * 30, y - ph * 260, 70, ['#ffd23f', '#ff6fa8', '#7ad8ff'][i % 3], 'center', 800, 10); g.restore(); } }
function scoreBox(t, t0) { const k = pop(t0, t, .35); if (k <= 0) return; g.save(); g.translate(540, 360); g.scale(k * .85, k * .85); g.rotate(-.03); card(0, 0, 860, 380, 34, '#ffffff'); txt('SCORE FINAL', 0, -130, 52, '#1c1c22');
  g.fillStyle = '#b3162a'; g.beginPath(); g.roundRect(-400, -80, 380, 240, 24); g.fill(); g.fillStyle = '#3a3a44'; g.beginPath(); g.roundRect(20, -80, 380, 240, 24); g.fill();
  txt('SANDRINE', -210, -35, 46, '#fff'); txt('FARID', 210, -35, 46, '#fff'); txt(String(Math.min(14, Math.floor(seg(t, t0 + .2, t0 + 1.2) * 14))), -210, 80, 130, '#ffd23f'); txt('0', 210, 80, 130, '#aaa'); g.restore(); }
function treeCounter(t, n, x = 540, y = 300) { g.save(); g.translate(x, y); card(0, 0, 420, 120, 30, '#1f6b3a', '#fff', 6); txt('SAPINS : ' + n, 0, 4, 62, '#fff'); g.restore(); }
function overlays(t) {
  const at = i => w(i);
  if (t > at(0) + .2 && t < at(8)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('SANDRINE', 0, 0, 88, '#b3162a', '#fff', pop(at(0) + .2, t)); g.restore(); g.save(); g.translate(540, 410); g.rotate(.03); pill2('REINE DE NOËL ★', 0, 0, 46, '#ffd23f', '#1c1c22', pop(at(3), t)); g.restore(); }
  if (t > at(8) && t < at(20)) { const k = pop(at(9), t); g.save(); g.translate(540, 330); g.scale(k, k); card(0, 0, 640, 200, 30, '#ffffff'); txt('1ER DÉCEMBRE', 0, -40, 64, '#b3162a'); txt('06:00', 0, 45, 80, '#1c1c22'); g.restore(); }
  if (t > at(20) && t < at(27)) treeCounter(t, nTrees(t));
  if (t > at(27) && t < at(35)) { notes(t, 620, 760, at(27), at(35)); g.save(); g.translate(540, 300); g.rotate(-.04); pill2('♪ HO HO HO ♪', 0, 0, 64, '#c8102a', '#fff', pop(at(29), t)); g.restore(); }
  [[38, 'PARTOUT !', 360, -.1], [39, 'PARTOUT !!', 640, .08], [40, 'PARTOUT !!!', 900, -.05]].forEach(([i, s, y, r]) => onoma(s, 540, y, at(i), t, '#ffd23f', 110, r, at(41) - at(i)));
  if (t > at(48) && t < at(56)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('06:01 !', 0, 0, 90, '#ffd23f', '#1c1c22', pop(at(49), t)); g.restore(); }
  if (t > at(56) && t < at(69)) { if (t > at(65)) { treeCounter(t, 13); onoma('?!', 800, 300, at(66), t, '#ff6a3a', 130, .12, 3); } else { g.save(); g.translate(540, 300); pill2('LA NUIT…', 0, 0, 64, '#1a2a5a', '#fff', pop(at(56), t)); g.restore(); } }
  if (t > at(74) && t < at(78)) stamp('MENTEUR', 540, 360, at(74), t, -.12, '#e8333a', 90);
  if (t > at(81) && t < at(85)) onoma('+2', 540, 360, at(82), t, '#2fbf71', 200, -.08, 2.5);
  if (t > at(85) && t < at(102)) { const night = Math.floor((t - at(85)) / 1.2) % 2 === 0; g.save(); g.translate(540, 300); pill2(night ? 'NUIT : − 1' : 'MATIN : + 2', 0, 0, 62, night ? '#1a2a5a' : '#ffd23f', night ? '#fff' : '#1c1c22'); g.restore(); treeCounter(t, nTrees(t), 540, 430); }
  if (t > at(107) && t < at(113)) stamp('CAMION EMS', 540, 330, at(108), t, -.1, '#d0101b', 80);
  if (t > at(126) && t < at(128)) { g.save(); g.translate(540, 300); pill2('WC', 0, 0, 90, '#2a64d8', '#fff', pop(at(126), t)); g.restore(); }
  if (t > at(134) && t < at(147)) { if (t > at(141)) { g.save(); g.translate(540, 300); pill2('VUE DE L’ESPACE', 0, 0, 60, '#0a0e2a', '#7ad8ff', pop(at(141), t)); g.restore(); } }
  if (t > at(147) && t < at(152)) { for (let i = 0; i < 4; i++) { const tt = at(147) + .3 + i * .5; if (t > tt && t < tt + .12) { g.save(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, 0, W, H); g.restore(); } } onoma('CLIC CLIC', 540, 330, at(148), t, '#ffffff', 90, -.06, 3); }
  if (t > at(152) && t < at(157)) { g.save(); g.translate(540, 330); g.rotate(-.04); pill2('DEMI-TOUR ↺', 0, 0, 70, '#e8333a', '#fff', pop(at(155), t)); g.restore(); }
  if (t > at(157) && t < at(169)) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .12 + .08 * Math.sin(t * 25); g.fillStyle = `hsl(${(t * 470) % 360},90%,55%)`; g.fillRect(0, 0, W, H); g.restore(); onoma('ÇA SUFFIT !', 540, 360, at(157), t, '#ff3a3a', 150, -.08, 3); if (t > at(167)) onoma('ÇA CLIGNOTE !', 540, 560, at(167), t, '#ffd23f', 110, .06, 2.5); }
  if (t > at(176) && t < at(182)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('DIRECTION LE CHIQUITO', 0, 0, 56, '#ff3fa0', '#fff', pop(at(176), t)); g.restore(); }
  if (t > at(182) && t < at(196)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('ÉLISABETH ♥ FARID', 0, 0, 62, '#e8c46a', '#1c1c22', pop(at(183), t)); g.restore(); }
  if (t > at(196) && t < at(204)) onoma('?!', 820, 330, at(197), t, '#ff6a3a', 170, .12, 4);
  if (t > at(204) && t < at(213)) { const k = pop(at(206), t); const m = Math.min(10, (t - at(206)) * 2.4); g.save(); g.translate(540, 320); g.scale(k, k); card(0, 0, 420, 150, 30, '#1c1c22', '#ffd23f', 6); txt('FIGÉ', 0, -32, 40, '#ffd23f'); txt(`${String(Math.floor(m)).padStart(2, '0')}:${String(Math.floor((m % 1) * 60)).padStart(2, '0')}`, 0, 30, 70, '#fff'); g.restore(); }
  if (t > at(216)) scoreBox(t, at(217));
}

let CH = [];
function buildChunks() { CH = []; let cur = []; CAP.forEach((c, i) => { cur.push(i); if (/[.,!?:…]$/.test(c.w) || cur.length >= 3) { CH.push(cur); cur = []; } }); if (cur.length) CH.push(cur); }
function caption(t) { let ci = -1; for (let k = 0; k < CH.length; k++) if (w(CH[k][0]) - .05 <= t) ci = k; if (ci < 0) return; const ch = CH[ci]; if (t > we(ch[ch.length - 1]) + .5) return;
  const words = ch.map(i => CAP[i].w.toUpperCase().replace(/([^\s])([!?:;]+)$/, '$1\u00a0$2')), size = 76; g.save(); g.font = `900 ${size}px 'Inter Display'`; const sp = 40, ws = words.map(s => g.measureText(s).width); const tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  const sc = Math.min(1, 980 / tot) * (1 + .1 * (1 - easeOut((t - w(ch[0]) + .05) / .15))); g.translate(540, 1560); g.scale(sc, sc); let x = -tot / 2; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  ch.forEach((i, j) => { const act = t >= w(i) - .05; g.save(); g.translate(x + ws[j] / 2, 0); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 14; g.shadowOffsetY = 4; g.lineWidth = 18; g.strokeStyle = '#000'; g.strokeText(words[j], 0, 0); g.shadowColor = 'transparent'; g.fillStyle = act ? (CAP[i].sp === 'F' ? '#ff7a3a' : '#ffd23f') : '#fff'; g.fillText(words[j], 0, 0); g.restore(); x += ws[j] + sp; }); g.restore(); }
// ---------------------------------------------------------------- rendu
window.setTiming = d => { CAP = d.captions; buildChunks(); END = (d.duration || CAP[CAP.length - 1].e) + VO + .9; SHOTS = buildShots(); window.DURATION = END; window.SHOTS = SHOTS; return END; };
window.render = function (t) {
  update(t); scene.updateMatrixWorld(true);
  const cam = cameraAt(t); camera.position.copy(cam.p); camera.lookAt(cam.c); camera.fov = cam.f; const fd = cam.p.distanceTo(cam.c); camera.near = .03; camera.far = 9000; camera.updateProjectionMatrix();
  bokeh.uniforms.focus.value = fd; bokeh.uniforms.aperture.value = fd < 4 ? .006 : fd < 8 ? .004 : .0015; bokeh.uniforms.maxblur.value = .009;
  const s = 30, tex = 2 * s / sun.shadow.mapSize.x; const ctr = V(Math.round(cam.c.x / tex) * tex, Math.round(cam.c.y / tex) * tex, Math.round(cam.c.z / tex) * tex);
  sun.target.position.copy(ctr); sun.position.copy(ctr).addScaledVector(SUN_DIR, s * 3); const sc = sun.shadow.camera; if (sc.right !== s) { sc.left = -s; sc.right = s; sc.top = s; sc.bottom = -s; sc.near = .1; sc.far = s * 8; sc.updateProjectionMatrix(); }
  const back = cam.c.clone().sub(cam.p).setY(0).normalize(); rim.target.position.copy(cam.c); rim.position.copy(cam.c).addScaledVector(back, 20).add(V(0, 12, 0));
  camLight.position.copy(cam.p).add(V(0, 1, 0)).lerp(cam.c, .3); camLight.intensity = CAMI_ * clamp(fd / 5, .2, 1);
  grade.uniforms.sep.value = SEPIA;
  composer.render();
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(glc, 0, 0, W, H);
  overlays(t);
  const v = g.createRadialGradient(540, 900, 600, 540, 960, 1300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  caption(t);
  if (t > END - .5) { g.fillStyle = `rgba(0,0,0,${clamp((t - END + .5) / .5)})`; g.fillRect(0, 0, W, H); }
};
window.ready = Promise.resolve().then(() => { window.__ready = true; });
window.__loaded = true;