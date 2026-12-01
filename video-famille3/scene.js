// « L’aller simple » (vidéo famille) — rendu déterministe : window.render(t)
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
function xtree(s = 1, seed = 1) { const g_ = new THREE.Group(); const r_ = rng(seed); const trunk = box(.3, .5, .3, mat('#5a3a22')); trunk.position.y = .25; g_.add(trunk); const pot = new THREE.Mesh(new THREE.CylinderGeometry(.42, .34, .45, 16), mat(['#b3122a', '#d8b060', '#f4f4f4'][seed % 3], { roughness: .5 })); pot.position.y = .22; g_.add(pot);
  for (let i = 0; i < 4; i++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(1.2 - i * .24, 1.2, 10), mat('#1f6b3a', { roughness: .85 })); cn.position.y = .95 + i * .62; cn.castShadow = true; g_.add(cn); }
  const bc = ['#ff4040', '#ffd23f', '#40a0ff', '#ffffff', '#ff7ac0']; for (let i = 0; i < 18; i++) { const a = r_() * 6.28, h = .7 + r_() * 2.4, rad = Math.max(.15, 1.1 - (h - .7) * .38); const bl = new THREE.Mesh(new THREE.SphereGeometry(.07 + r_() * .04, 8, 6), new THREE.MeshBasicMaterial({ color: bc[i % 5], toneMapped: false })); bl.position.set(Math.cos(a) * rad, h, Math.sin(a) * rad); g_.add(bl); }
  const st = new THREE.Mesh(new THREE.OctahedronGeometry(.18), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false })); st.position.y = 3.35; g_.add(st); g_.scale.setScalar(s); return g_; }

// ================================================================ FAMILLE ÉLARGIE
function glasses(head, col = '#1c1c22', round = false) { const g_ = new THREE.Group(); head.add(g_); const m = mat(col, { metalness: .6, roughness: .3 });
  for (const s of [-1, 1]) { const r = round ? new THREE.Mesh(new THREE.TorusGeometry(.2, .03, 8, 24), m) : new THREE.Mesh(new THREE.TorusGeometry(.2, .03, 4, 4), m); if (!round) { r.rotation.z = Math.PI / 4; r.scale.set(1.15, .8, 1); } r.position.set(s * .32, .74, .74); g_.add(r);
    const arm = box(.03, .03, .7, m); arm.position.set(s * .54, .76, .4); g_.add(arm); }
  const br = box(.2, .03, .03, m); br.position.set(0, .76, .74); g_.add(br); return g_; }
const HB = (hairG, M_) => (w_, h, d, x, y, z, r = .12) => { const b = box(w_, h, d, M_, r); b.position.set(x, y, z); b.castShadow = true; hairG.add(b); return b; };
const hairTex = (base, light, dark) => new THREE.MeshStandardMaterial({ roughness: .7, map: canvasTex(256, 256, (c) => { c.fillStyle = base; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 1100; i++) { const x = Math.random() * 256, y = Math.random() * 256, l = 12 + Math.random() * 26, k = Math.random(); c.strokeStyle = k > .7 ? light : dark; c.globalAlpha = .45; c.lineWidth = 1 + Math.random() * 1.5; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 5, y + l * .3, x - 5, y + l * .6, x + 2, y + l); c.stroke(); } }) });
function suitParts(root, S, col, shirt, tie) { const sh = box(.9, 1.9, .08, mat(shirt, { roughness: .6 }), .03); sh.position.set(0, 3.0, .52); root.add(sh);
  const vn = new THREE.Mesh(new THREE.ShapeGeometry((() => { const p = new THREE.Shape(); p.moveTo(-.3, 0); p.lineTo(.3, 0); p.lineTo(0, -.9); p.closePath(); return p; })()), mat(shirt, { roughness: .6 })); vn.position.set(0, 3.98, .57); root.add(vn);
  for (const s of [-1, 1]) { const lap = box(.52, 1.98, .14, mat(col, { roughness: .6 }), .05); lap.position.set(s * .74, 3.0, .52); root.add(lap); const rev = box(.24, 1.0, .05, mat(col, { roughness: .45 }), .03); rev.position.set(s * .46, 3.45, .6); rev.rotation.z = -s * .25; root.add(rev); }
  for (let i = 0; i < 2; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .03, 12), mat('#111')); b.rotation.x = Math.PI / 2; b.position.set(.42, 2.6 - i * .4, .6); root.add(b); }
  if (tie) { const k = box(.16, .14, .06, mat(tie), .03); k.position.set(0, 3.86, .6); root.add(k); const t_ = box(.2, 1.1, .04, mat(tie, { roughness: .4 }), .03); t_.position.set(0, 3.25, .59); root.add(t_); } }
// --- Catherine : tailleur bleu nuit, chemisier blanc, cheveux noirs au carré, lunettes
function makeCatherine() { return makeChar2({ shirt: '#1e2640', pants: '#1e2640', hair: '#141214', hairStyle: 'bald', iris: '#3a2a1e', lashes: true, skin: '#ecc0a0', shoe: '#141414', scale: .95, extras: (root, head, hairG, S, hands) => {
  suitParts(root, S, '#1e2640', '#f6f6f2', null); const pearl = new THREE.Mesh(new THREE.TorusGeometry(.36, .04, 8, 30, Math.PI), mat('#f4efe4', { roughness: .2 })); pearl.rotation.z = Math.PI; pearl.position.set(0, 3.92, .6); root.add(pearl);
  hairG.children.slice().forEach(h => hairG.remove(h)); const HM = hairTex('#141214', '#3a3438', '#060506'); const H = HB(hairG, HM);
  H(1.62, .32, 1.56, 0, 1.46, -.03, .2); const part = H(.9, .22, .5, -.3, 1.36, .55, .1); part.rotation.z = .15; const part2 = H(.6, .2, .5, .45, 1.4, .55, .1); part2.rotation.z = -.25;
  for (const s of [-1, 1]) { const sd = H(.28, 1.25, 1.25, s * .85, .7, -.06, .12); } H(1.66, 1.25, .38, 0, .72, -.7, .14);
  glasses(head, '#5a1a2a'); } }); }
// --- Franck : costume anthracite, cravate bordeaux, très fin, dégarni, lunettes fines
function makeFranck() { const c = makeChar2({ shirt: '#2a2c32', pants: '#2a2c32', hair: '#3a3634', hairStyle: 'bald', iris: '#3a3a3a', skin: '#e8c0a4', shoe: '#0c0c0e', scale: 1.04, extras: (root, head, hairG, S, hands) => {
  suitParts(root, S, '#2a2c32', '#ffffff', '#6a1424'); const pk = box(.3, .08, .03, mat('#f6f6f2')); pk.position.set(-.72, 3.55, .6); root.add(pk);
  hairG.children.forEach(h => h.material = mat('#3a3634', { roughness: .8 })); glasses(head, '#8a8e94', true);
  const mo = box(.5, .08, .04, mat('#3a3634')); mo.visible = false; head.add(mo); } }); c.userData.root.scale.x *= .82; c.userData.root.scale.z *= .88; return c; }
// --- Anaëlle (30 ans) : cheveux châtain foncé longs, pull crème, jean, baskets
function makeAnaelle() { return makeChar2({ shirt: '#efe4d2', pants: '#3a4a6a', hair: '#3a2418', hairStyle: 'bald', iris: '#4a3020', lashes: true, skin: '#eec4a2', shoe: '#f4f4f4', scale: .93, extras: (root, head, hairG, S, hands) => {
  const knit = canvasTex(64, 64, (c) => { c.fillStyle = '#efe4d2'; c.fillRect(0, 0, 64, 64); c.strokeStyle = 'rgba(0,0,0,.06)'; for (let x = 0; x < 64; x += 8) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 64); c.stroke(); } }); knit.wrapS = knit.wrapT = THREE.RepeatWrapping;
  root.traverse(o => { if (o.material && o.material.color && o.material.color.getHexString() === 'efe4d2') o.material = new THREE.MeshStandardMaterial({ map: knit, roughness: .95 }); });
  hairG.children.slice().forEach(h => hairG.remove(h)); const H = HB(hairG, hairTex('#3a2418', '#7a5236', '#1e120c'));
  H(1.64, .36, 1.56, 0, 1.46, -.03, .2); const sw = H(1.2, .26, .5, .2, 1.34, .55, .12); sw.rotation.z = -.18;
  for (const s of [-1, 1]) H(.3, 1.9, 1.2, s * .86, .35, -.08, .14); H(1.7, 2.0, .4, 0, .35, -.7, .16);
  const gold = mat('#d8b060', { metalness: .9, roughness: .25 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), gold); e.position.set(s * .8, .45, .05); head.add(e); } } }); }
// --- Papi Bernard : cardigan beige, chemise bleu ciel, cheveux blancs, lunettes
function makeBernard() { return makeChar2({ shirt: '#c8b088', pants: '#5a4a3a', hair: '#e8e8e6', hairStyle: 'bald', iris: '#5a4a3a', skin: '#ecc4a6', shoe: '#4a3020', scale: .95, extras: (root, head, hairG, S, hands) => {
  const sh = box(.9, 1.9, .07, mat('#a8c4e0', { roughness: .7 }), .03); sh.position.set(0, 3.0, .52); root.add(sh);
  for (const s of [-1, 1]) { const lap = box(.54, 1.98, .14, mat('#c8b088', { roughness: .95 }), .05); lap.position.set(s * .73, 3.0, .52); root.add(lap); } for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .03, 10), mat('#6a4a2a')); b.rotation.x = Math.PI / 2; b.position.set(.48, 3.6 - i * .45, .6); root.add(b); }
  hairG.children.forEach(h => h.material = mat('#ecebe8', { roughness: .9 })); glasses(head, '#6a5a4a'); } }); }
// --- Mamie Marie-Rose : cheveux blancs bouclés courts, chemisier rose, gilet, collier
function makeMarieRose() { return makeChar2({ shirt: '#d88aa8', pants: '#5a5a6a', hair: '#dcdcde', hairStyle: 'curly', iris: '#4a5a7a', lashes: true, skin: '#f0caae', shoe: '#6a3a3a', scale: .88, extras: (root, head, hairG, S, hands) => {
  for (const s of [-1, 1]) { const g_ = box(.55, 1.98, .14, mat('#9a8ab8', { roughness: .95 }), .05); g_.position.set(s * .73, 3.0, .52); root.add(g_); }
  const pr = new THREE.Mesh(new THREE.TorusGeometry(.34, .045, 8, 30, Math.PI), mat('#f6f0e6', { roughness: .2 })); pr.rotation.z = Math.PI; pr.position.set(0, 3.9, .58); root.add(pr);
  hairG.children.forEach(h => h.material = mat('#e2e2e4', { roughness: .9 })); glasses(head, '#c8a060', true); } }); }
// --- Mona : mini caniche abricot
function makeMona() { const g_ = new THREE.Group(); const fur = mat('#e2b07a', { roughness: 1 }), dark = mat('#2a1a10'); const ball = (r, x, y, z) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), fur); b.position.set(x, y, z); b.castShadow = true; g_.add(b); return b; };
  ball(.42, 0, .95, 0); ball(.36, 0, .95, -.45); ball(.34, 0, 1.55, .42); ball(.22, 0, 1.92, .38); for (const s of [-1, 1]) { ball(.18, s * .26, 1.5, .4).scale.set(.7, 1.5, .8); for (const z of [.3, -.55]) { const l = box(.15, .55, .15, fur, .05); l.position.set(s * .2, .35, z); g_.add(l); ball(.13, s * .2, .12, z); } }
  const snout = box(.2, .16, .3, fur, .07); snout.position.set(0, 1.45, .75); g_.add(snout); const nose = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), dark); nose.position.set(0, 1.5, .9); g_.add(nose);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 6), dark); e.position.set(s * .13, 1.62, .66); g_.add(e); } ball(.15, 0, 1.25, -.9); const tl = box(.06, .3, .06, fur); tl.position.set(0, 1.05, -.85); tl.rotation.x = -.5; g_.add(tl);
  g_.scale.setScalar(.75); scene.add(g_); return g_; }
// --- Lilly Beth : chatte gris clair, yeux verts
function makeLillyBeth() { const g_ = new THREE.Group(); const fur = mat('#9ea4ac', { roughness: .95 }), wh = mat('#eef0f2'); const bd = box(.55, .5, 1.1, fur, .2); bd.position.y = .65; g_.add(bd); const ch = box(.4, .3, .1, wh, .08); ch.position.set(0, .7, .56); g_.add(ch);
  for (const s of [-1, 1]) for (const z of [.35, -.35]) { const l = box(.14, .45, .14, fur, .05); l.position.set(s * .18, .22, z); g_.add(l); const p = box(.16, .08, .18, wh, .04); p.position.set(s * .18, .04, z + .02); g_.add(p); }
  const hd = box(.55, .48, .48, fur, .18); hd.position.set(0, 1.05, .62); g_.add(hd); for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(.12, .22, 4), fur); ear.position.set(s * .17, 1.38, .58); ear.rotation.y = Math.PI / 4; g_.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshStandardMaterial({ color: '#6ad06a', emissive: new THREE.Color('#1a4a1a'), roughness: .2 })); eye.position.set(s * .12, 1.1, .87); g_.add(eye); const pu = box(.02, .08, .02, mat('#111')); pu.position.set(s * .12, 1.1, .92); g_.add(pu);
    for (const k of [-1, 1]) { const wsk = box(.25, .01, .01, wh); wsk.position.set(s * .3, .98 + k * .03, .86); wsk.rotation.z = s * k * .15; g_.add(wsk); } }
  const nose = box(.06, .05, .03, mat('#e89aa8')); nose.position.set(0, 1.0, .88); g_.add(nose);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, .7, -.5), V(0, .9, -.8), V(0, 1.4, -.85), V(.1, 1.6, -.7)]), 20, .06, 8), fur); g_.add(tail); g_.traverse(o => o.castShadow = true); g_.scale.setScalar(.95); scene.add(g_); return g_; }
// --- Jean-Paul : ami de Catherine et Franck, dégarni, costume tweed marron, nœud papillon, toujours là
function makeJeanPaul() { const c = makeChar2({ shirt: '#6a5a44', pants: '#5a4a38', hair: '#8a8680', hairStyle: 'bald', iris: '#4a4a4a', skin: '#e6bea0', shoe: '#3a2418', scale: 1.0, extras: (root, head, hairG, S, hands) => {
  suitParts(root, S, '#6a5a44', '#f2eee4', null); const bt = new THREE.Group(); bt.position.set(0, 3.86, .6); root.add(bt); for (const s of [-1, 1]) { const w_ = box(.26, .2, .08, mat('#1e3a6a', { roughness: .4 }), .05); w_.position.x = s * .15; w_.rotation.z = s * .25; bt.add(w_); } bt.add(box(.1, .12, .1, mat('#1e3a6a'), .03));
  const tw = canvasTex(64, 64, (cc) => { cc.fillStyle = '#6a5a44'; cc.fillRect(0, 0, 64, 64); cc.strokeStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 64; i += 4) { cc.beginPath(); cc.moveTo(i, 0); cc.lineTo(i + 8, 64); cc.stroke(); } }); tw.wrapS = tw.wrapT = THREE.RepeatWrapping;
  root.traverse(o => { if (o.material && o.material.color && o.material.color.getHexString() === '6a5a44') o.material = new THREE.MeshStandardMaterial({ map: tw, roughness: .9 }); });
  hairG.children.forEach(h => h.material = mat('#9a968e', { roughness: .9 })); glasses(head, '#3a2a1a', false); } }); c.userData.root.scale.x *= .9; return c; }
function bigGlasses(head, col) { const g_ = new THREE.Group(); head.add(g_); const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: .25, clearcoat: .8, transparent: true, opacity: .95 });
  const rr = (w, h, r) => { const p = new THREE.Shape(); p.moveTo(-w / 2 + r, -h / 2); p.lineTo(w / 2 - r, -h / 2); p.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); p.lineTo(w / 2, h / 2 - r); p.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); p.lineTo(-w / 2 + r, h / 2); p.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); p.lineTo(-w / 2, -h / 2 + r); p.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return p; };
  for (const s of [-1, 1]) { const sh = rr(.56, .46, .14); sh.holes.push(rr(.44, .34, .1)); const f = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .05, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), m); f.position.set(s * .33, .74, .72); g_.add(f);
    const lens = new THREE.Mesh(new THREE.PlaneGeometry(.44, .34), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .12, roughness: 0 })); lens.position.set(s * .33, .74, .745); g_.add(lens);
    const arm = box(.04, .05, .72, m); arm.position.set(s * .6, .82, .4); g_.add(arm); }
  const br = box(.14, .05, .05, m, .02); br.position.set(0, .8, .76); g_.add(br); return g_; }
function drumstick() { const g_ = new THREE.Group(); const meat = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), new THREE.MeshStandardMaterial({ color: '#a8622a', roughness: .45, metalness: .05 })); meat.scale.set(1, 1.45, 1); meat.position.y = .3; g_.add(meat);
  for (let k = 0; k < 6; k++) { const sp = new THREE.Mesh(new THREE.SphereGeometry(.03, 6, 4), mat('#6a3a14')); const a = k * 1.1; sp.position.set(Math.cos(a) * .2, .25 + (k % 3) * .1, Math.sin(a) * .2); g_.add(sp); }
  const bone = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .32, 10), mat('#f4ecd8', { roughness: .5 })); bone.position.y = -.08; g_.add(bone); for (const s of [-1, 1]) { const kn = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), mat('#f4ecd8', { roughness: .5 })); kn.position.set(s * .05, -.26, 0); g_.add(kn); } return g_; }
function makeMorgane(variant = 'cuir') { const leather = variant === 'cuir'; return makeChar2({ shirt: leather ? '#121214' : '#55585f', pants: '#18181c', hair: '#4a0c18', hairStyle: 'bald', iris: '#4a3020', lashes: true, skin: '#f0c8a8', shoe: '#0e0e10', scale: .9, extras: (root, head, hairG, S, hands) => {
  const gold = mat('#d8b060', { metalness: .9, roughness: .25 }), silver = mat('#c8ccd2', { metalness: .9, roughness: .25 });
  if (leather) { // veste en cuir noire perfecto, t-shirt blanc
    const lea = new THREE.MeshPhysicalMaterial({ color: '#121214', roughness: .32, clearcoat: .6, clearcoatRoughness: .3 }); root.traverse(o => { if (o.material && o.material.color && o.material.color.getHexString() === '121214') o.material = lea; });
    const tee = box(.9, 1.9, .08, mat('#f4f2ee', { roughness: .85 }), .03); tee.position.set(0, 3.0, .52); root.add(tee);
    for (const s of [-1, 1]) { const flap = box(.54, 1.98, .14, lea, .05); flap.position.set(s * .74, 3.0, .53); root.add(flap); const rev = box(.3, .7, .05, lea, .03); rev.position.set(s * .5, 3.62, .62); rev.rotation.z = -s * .35; root.add(rev);
      const zp = box(.03, 1.8, .03, silver); zp.position.set(s * .48, 2.95, .61); root.add(zp); const pz = box(.4, .03, .03, silver); pz.position.set(s * .72, 2.45, .61); pz.rotation.z = s * .3; root.add(pz); }
    const hem = box(2.08, .22, 1.12, lea, .08); hem.position.set(0, 2.08, 0); root.add(hem); }
  else { // joli manteau gris long, col roulé noir
    const grey = mat('#55585f', { roughness: .9 }), greyD = mat('#3e4148', { roughness: .9 }), black = mat('#141416', { roughness: .85 });
    const top = box(.98, 1.95, .08, black, .03); top.position.set(0, 3.0, .52); root.add(top); const neck = box(1.0, .32, 1.0, black, .12); neck.position.set(0, 4.05, 0); root.add(neck);
    for (const s of [-1, 1]) { const flap = box(.5, 3.3, .14, grey, .05); flap.position.set(s * .76, 2.35, .52); root.add(flap); const rev = box(.28, 1.0, .05, greyD, .03); rev.position.set(s * .5, 3.5, .6); rev.rotation.z = -s * .22; root.add(rev);
      const side = box(.12, 3.3, 1.0, grey, .04); side.position.set(s * 1.0, 2.35, 0); root.add(side); for (let b = 0; b < 2; b++) { const bt = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .03, 12), black); bt.rotation.x = Math.PI / 2; bt.position.set(s * .62, 2.9 - b * .5, .6); root.add(bt); } }
    const back = box(2.0, 3.3, .12, grey, .05); back.position.set(0, 2.35, -.52); root.add(back); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.TorusGeometry(.07, .015, 6, 16), gold); e.position.set(s * .8, .42, .02); e.rotation.y = Math.PI / 2; head.add(e); }
  // cheveux bordeaux longs, frange rideau
  hairG.children.slice().forEach(h => hairG.remove(h)); const H = HB(hairG, hairTex('#4a0c18', '#7a1a2c', '#260408'));
  H(1.64, .34, 1.56, 0, 1.47, -.03, .2);
  for (const s of [-1, 1]) { const cb = H(.6, .2, .4, s * .42, 1.3, .58, .1); cb.rotation.z = -s * .42; const cb2 = H(.26, .62, .3, s * .7, .98, .62, .1); cb2.rotation.z = -s * .1; }   // frange rideau ouverte au milieu
  for (const s of [-1, 1]) { const sd = H(.3, 2.5, 1.2, s * .86, .2, -.08, .14); sd.rotation.z = s * .04; } H(1.72, 2.6, .4, 0, .15, -.7, .16);
  for (let k = 0; k < 4; k++) { const wv = H(.44, .3, .4, -.6 + k * .4, -1.1, -.66, .12); wv.rotation.z = (k - 1.5) * .14; } for (const s of [-1, 1]) { const tip = H(.36, .3, .5, s * .92, -1.08, .25, .12); tip.rotation.z = s * .2; }
  bigGlasses(head, '#7a4a26');
  /* cuisse de poulet : drumstick() dispo si besoin dans un gag */ } }); }

// ================================================================ « LE REPAS CHEZ CATHERINE ET FRANCK » — Beauvais, appartement-bibliothèque
const faridF = makePapa(false, false); faridF.userData.badge.visible = false;
const sandF = makeSandrine(true); sandF.userData.badge.visible = false;
const catherine = makeCatherine(), franck = makeFranck(), anaelle = makeAnaelle(), papi = makeBernard(), mamie = makeMarieRose(), morgane = makeMorgane('cuir');
[catherine, franck, anaelle, papi, mamie, morgane].forEach(c => { c.userData.badge.visible = false; c.visible = false; });
const mona = makeMona(), lilly = makeLillyBeth(); mona.visible = lilly.visible = false;
const CAST = { MEHDI: moi, FARID: faridF, SANDRINE: sandF, CATHERINE: catherine, FRANCK: franck, 'ANAËLLE': anaelle, PAPI: papi, MAMIE: mamie, MORGANE: morgane };
const SPC = { MEHDI: '#ffd23f', FARID: '#ff8a3a', SANDRINE: '#ff7ac0', CATHERINE: '#7ad8ff', FRANCK: '#c8d2e0', 'ANAËLLE': '#c89aff', MORGANE: '#ff5a6a', PAPI: '#9fe08a', MAMIE: '#ffb8d8', TOUS: '#ffffff' };
const NAMES = { FARID: 'FARID', SANDRINE: 'SANDRINE', CATHERINE: 'CATHERINE', FRANCK: 'FRANCK', 'ANAËLLE': 'ANAËLLE', MORGANE: 'MORGANE', PAPI: 'PAPI BERNARD', MAMIE: 'MAMIE MARIE-ROSE', TOUS: 'TOUT LE MONDE' };
// ---------------------------------------------------------------- poses en plus
function pose5(ch, kind, t, k = 0) {
  const extra = ['migraine', 'clap', 'earHand', 'holdBook', 'eat', 'laughBend', 'write', 'dictate', 'antlers', 'passBread', 'facepalm'];
  if (!extra.includes(kind)) return pose4(ch, kind, t, k);
  pose2(ch, 'idle', t); const { legs, arms, elbows, hands, head, root } = ch.userData; const s = Math.sin(t * 7);
  switch (kind) {
    case 'migraine': arms[1].rotation.set(-2.3, 0, -.75); elbows[1].rotation.x = -1.7; head.rotation.set(.1, 0, .16); break;
    case 'facepalm': arms[1].rotation.set(-2.0, 0, -.25); elbows[1].rotation.x = -2.0; head.rotation.set(.3, 0, 0); break;
    case 'clap': { const q = Math.abs(Math.sin(t * 9)); arms[0].rotation.set(-1.1, 0, .2 + q * .35); arms[1].rotation.set(-1.1, 0, -.2 - q * .35); elbows[0].rotation.x = elbows[1].rotation.x = -.9; root.rotation.x = -.04; break; }
    case 'earHand': arms[1].rotation.set(-2.0, 0, -.6); elbows[1].rotation.x = -2.1; head.rotation.set(0, .35, .1); break;
    case 'holdBook': arms[0].rotation.set(-1.1, 0, .3); elbows[0].rotation.x = -.8; arms[1].rotation.set(-1.1, 0, -.3); elbows[1].rotation.x = -.8; head.rotation.x = .25; break;
    case 'dictate': arms[0].rotation.set(-1.1, 0, .3); elbows[0].rotation.x = -.8; arms[1].rotation.set(-1.4 + Math.sin(t * 2) * .1, 0, -.4); elbows[1].rotation.x = -.6; head.rotation.x = .05; break;
    case 'eat': { const q = Math.max(0, Math.sin(t * 6)); arms[1].rotation.set(-1.0 - q * .9, 0, -.15); elbows[1].rotation.x = -1.4 - q * .5; arms[0].rotation.set(-.75, 0, .12); elbows[0].rotation.x = -.7; break; }
    case 'laughBend': { const q = Math.sin(t * 12); arms[0].rotation.set(-.9, 0, .5); elbows[0].rotation.x = -1.5; arms[1].rotation.set(-.9, 0, -.5); elbows[1].rotation.x = -1.5; root.rotation.x = .22 + q * .05; head.rotation.x = -.25 + q * .06; break; }
    case 'write': arms[1].rotation.set(-.95 + Math.sin(t * 14) * .05, 0, -.1); elbows[1].rotation.x = -.75; arms[0].rotation.set(-.85, 0, .2); elbows[0].rotation.x = -.8; head.rotation.x = .42; break;
    case 'antlers': arms[0].rotation.set(-2.6, 0, .25); elbows[0].rotation.x = -.6; arms[1].rotation.set(-2.6, 0, -.25); elbows[1].rotation.x = -.6; head.rotation.y = -.4; break;
    case 'passBread': arms[1].rotation.set(-1.3, -.6, -.6); elbows[1].rotation.x = -.3; head.rotation.y = -.5; break;
  }
}
const seatY = ch => .75 - .55 * ch.userData.root.scale.y;
function sit(ch) { const { legs, root } = ch.userData; legs[0].rotation.x = legs[1].rotation.x = -1.5; root.position.y = -1.45 * root.scale.y; }
// ---------------------------------------------------------------- accessoires
function bigBook(col = '#6a2a1a', title = 'TOLSTOÏ') { const g_ = new THREE.Group(); const cov = box(.95, 1.25, .5, mat(col, { roughness: .6 }), .04); g_.add(cov); const pages = box(.88, 1.18, .46, mat('#f2ead6')); pages.position.x = .05; g_.add(pages);
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(.8, .5), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(256, 160, (c) => { c.fillStyle = '#d8b060'; c.font = "900 46px 'Inter Display'"; c.textAlign = 'center'; c.fillText(title, 128, 70); c.font = "800 26px 'Inter Display'"; c.fillText('900 PAGES', 128, 120); }) })); lb.position.set(0, .1, .26); g_.add(lb); return g_; }
const franckBook = attach(franck, 1, bigBook(), -.75, .35, -1.2); franckBook.scale.setScalar(.75);
const antlers = (() => { const a_ = new THREE.Group(); faridF.userData.head.add(a_); const br = mat('#7a4a2a'); const band = new THREE.Mesh(new THREE.TorusGeometry(.9, .05, 8, 40, Math.PI), br); band.position.set(0, .75, -.05); a_.add(band);
  for (const s of [-1, 1]) { const g_ = new THREE.Group(); g_.position.set(s * .6, 1.6, 0); g_.rotation.z = -s * .3; a_.add(g_); const st = box(.1, .7, .1, br, .04); st.position.y = .35; g_.add(st); const b2 = box(.08, .35, .08, br, .03); b2.position.set(s * .17, .45, 0); b2.rotation.z = -s * .8; g_.add(b2);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), mat('#d8b060', { metalness: .8, roughness: .3 })); bell.position.y = .75; g_.add(bell); } a_.visible = false; return a_; })();
const bread = new THREE.Mesh(new THREE.CapsuleGeometry(.12, .7, 6, 12), mat('#d8a050', { roughness: .7 })); bread.rotation.z = Math.PI / 2; scene.add(bread); bread.castShadow = true;
// ---------------------------------------------------------------- L'APPARTEMENT (Beauvais)
const APT = V(3800, 0, 0); const TY = 1.2; const TBL = []; const BOOKS = []; let bookIm, foodPile, turkey; const PAPERS = [];
const SEATS = { PAPI: [-5, -3.25, 0], MAMIE: [-3, -3.25, 0], FRANCK: [-1, -3.25, 0], CATHERINE: [1, -3.25, 0], 'ANAËLLE': [3, -3.25, 0], SANDRINE: [5, -3.25, 0], FARID: [7.05, -1, -Math.PI / 2], MORGANE: [-1.5, 1.25, Math.PI], MEHDI: [1.5, 1.25, Math.PI] };
{ const r = room('apt', APT.x, APT.z, { w_: 28, d: 20, h: 7.2, wall: '#efe4d0', floor: '#7a5234', ceil: '#f6f0e4' });
  const parquet = canvasTex(512, 512, (c) => { c.fillStyle = '#7a5234'; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 512; y += 32) for (let x = (y / 32 % 2) * 64; x < 512; x += 128) { c.fillStyle = ['#7a5234', '#6e4a2e', '#86603e'][(x + y) % 3]; c.fillRect(x + 1, y + 1, 126, 30); } });
  // bibliothèques : mur du fond + mur gauche, livres instanciés (pour le domino)
  const wood = mat('#4a3020', { roughness: .6 }); const shelvesY = [.15, 1.1, 2.05, 3.0, 3.95, 4.9, 5.85];
  const back = box(27.6, 6.9, .5, wood); back.position.set(0, 3.45, -9.55); r.add(back);
  for (const y of shelvesY) { const sh = box(27.6, .1, 1.0, wood); sh.position.set(0, y, -9.1); r.add(sh); const sh2 = box(1.0, .1, 15, wood); sh2.position.set(-13.4, y, -1); r.add(sh2); }
  for (let x = -13.5; x <= 13.6; x += 3.45) { const up = box(.12, 6.9, 1.0, wood); up.position.set(x, 3.45, -9.1); r.add(up); }
  const lback = box(.5, 6.9, 15, wood); lback.position.set(-13.75, 3.45, -1); r.add(lback);
  const N = 1600; bookIm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .75 }), N); bookIm.castShadow = true; bookIm.receiveShadow = true; scene.add(bookIm); bookIm.frustumCulled = false;
  const pal = ['#7a1a1a', '#1a3a6a', '#2a5a2a', '#6a4a1a', '#3a2a4a', '#c8b088', '#1a1a1a', '#8a6a3a', '#5a1a2a', '#2a4a5a', '#d8c8a8']; const rr = rng(42); let n = 0;
  for (let row = 0; row < 6 && n < N; row++) { let x = -13.4; while (x < 13.4 && n < N) { const w_ = .16 + rr() * .16, h = .62 + rr() * .24, d = .55 + rr() * .2; BOOKS.push({ wall: 0, x: x + w_ / 2, y: shelvesY[row] + .05, z: -9.1, w: w_, h, d, tilt: rr() < .06 ? .25 : 0, order: (x + 13.4) / 26.8 + row * .02 }); bookIm.setColorAt(n, new THREE.Color(pal[Math.floor(rr() * pal.length)])); x += w_ + .01; n++; } }
  for (let row = 0; row < 6 && n < N; row++) { let z = -8.3; while (z < 6.3 && n < N) { const w_ = .16 + rr() * .16, h = .62 + rr() * .24; BOOKS.push({ wall: 1, x: -13.4, y: shelvesY[row] + .05, z: z + w_ / 2, w: .6, h, d: w_, tilt: 0, order: 2 }); bookIm.setColorAt(n, new THREE.Color(pal[Math.floor(rr() * pal.length)])); z += w_ + .01; n++; } }
  bookIm.count = n; bookIm.instanceColor.needsUpdate = true;
  // table, nappe, chaises, couverts
  const cloth = box(13.4, .06, 3.6, mat('#f6f2e6', { roughness: .9 }), .02); cloth.position.set(0, TY + .03, -1); r.add(cloth); const run = box(13.4, .065, .9, mat('#1e5a3a', { roughness: .8 })); run.position.set(0, TY + .035, -1); r.add(run);
  const top_ = box(13.2, .1, 3.4, mat('#4a2e1c', { roughness: .45 }), .03); top_.position.set(0, TY - .05, -1); r.add(top_); for (const sx of [-6.2, 6.2]) for (const sz of [-2.4, .4]) { const lg = box(.2, TY - .1, .2, mat('#3a2418')); lg.position.set(sx, (TY - .1) / 2, sz); r.add(lg); }
  const chair = (x, z, ry) => { const c_ = new THREE.Group(); c_.position.set(x, 0, z); c_.rotation.y = ry; r.add(c_); const m_ = mat('#3a2418', { roughness: .5 }); const seat = box(1.1, .12, 1.0, m_, .03); seat.position.y = .7; c_.add(seat); const bk = box(1.1, 1.4, .1, m_, .03); bk.position.set(0, 1.4, -.5); c_.add(bk); for (const sx of [-.45, .45]) for (const sz of [-.4, .4]) { const l = box(.08, .65, .08, m_); l.position.set(sx, .33, sz); c_.add(l); } return c_; };
  Object.values(SEATS).forEach(([x, z, ry]) => { const back_ = z < -1 ? -3.25 - .1 : z > 0 ? 1.25 + .1 : -1; chair(x + (ry === -Math.PI / 2 ? .1 : 0), z + (z < -1 ? -.1 : z > 0 ? .1 : 0), ry); });
  Object.entries(SEATS).forEach(([who, [x, z, ry]]) => { const px = ry === -Math.PI / 2 ? x - 1.0 : x, pz = z < -1 ? -2.2 : z > 0 ? .2 : z; const p = plateMesh(); p.position.set(px, TY + .065, pz); r.add(p); TBL.push({ o: p, y: p.position.y, k: .3 });
    const wg = wineGlass(); wg.scale.setScalar(1.5); wg.position.set(px + (ry === -Math.PI / 2 ? -.1 : .6), TY + .065, pz + (ry === -Math.PI / 2 ? .7 : z < -1 ? .4 : -.4)); r.add(wg); TBL.push({ o: wg, y: wg.position.y, k: .6 });
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(.7, .9), mat('#fbfaf4', { roughness: .9 })); paper.rotation.x = -Math.PI / 2; paper.rotation.z = -ry; paper.position.set(px + (ry === -Math.PI / 2 ? -.2 : .0), TY + .14, pz + (z < -1 ? .1 : z > 0 ? -.1 : 0)); r.add(paper); paper.visible = false; PAPERS.push(paper); });
  turkey = new THREE.Group(); turkey.position.set(0, TY + .1, -1); r.add(turkey); const dish = new THREE.Mesh(new THREE.CylinderGeometry(.85, .7, .1, 32), mat('#fbfbf7', { roughness: .3 })); turkey.add(dish); const bird = new THREE.Mesh(new THREE.SphereGeometry(.5, 20, 12), mat('#b8702a', { roughness: .45 })); bird.scale.set(1.25, .7, 1); bird.position.y = .3; turkey.add(bird);
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.SphereGeometry(.18, 12, 8), mat('#a8622a', { roughness: .45 })); leg.scale.set(1.4, .8, .8); leg.position.set(s * .45, .4, .25); turkey.add(leg); } TBL.push({ o: turkey, y: turkey.position.y, k: .5 });
  for (const x of [-4.1, -1.2]) { const b = wineBottle(); b.scale.setScalar(1.5); b.position.set(x, TY + .065, -1.9); r.add(b); TBL.push({ o: b, y: b.position.y, k: .7 }); const cd = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .5, 12), mat('#f4ecd8')); cd.position.set(x * .5, TY + .3, -1); r.add(cd); TBL.push({ o: cd, y: cd.position.y, k: .5 }); }
  foodPile = new THREE.Group(); foodPile.position.set(-1.5, TY + .1, .2); r.add(foodPile); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.14, 10, 8), mat(['#b8702a', '#e8c070', '#5a8a3a', '#d8a050'][i % 4])); b.position.set((i % 3 - 1) * .2, .08 + Math.floor(i / 3) * .2, ((i * 7) % 3 - 1) * .15); foodPile.add(b); }
  // canapé (Lilly Beth), lampe suspendue, fenêtres, petit sapin sobre, tapis
  const sofa = box(2, 1.0, 5.5, mat('#5a6a5a', { roughness: .9 }), .2); sofa.position.set(-11.2, .5, 5.5); r.add(sofa); const sb = box(.5, 1.5, 5.5, mat('#5a6a5a', { roughness: .9 }), .2); sb.position.set(-12.2, 1.2, 5.5); r.add(sb);
  for (const z of [2.8, 8.2]) { const arm = box(2, 1.3, .5, mat('#4e5e4e'), .2); arm.position.set(-11.2, .65, z); r.add(arm); }
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, .04, 48), mat('#8a2a2a', { roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); rug.scale.z = .6; rug.position.set(0, .02, -1); r.add(rug);
  const lampCone = new THREE.Mesh(new THREE.ConeGeometry(1.0, .7, 24, 1, true), mat('#2a3a2a', { side: THREE.DoubleSide })); lampCone.position.set(0, 5.4, -1); r.add(lampCone); const lamp = new THREE.PointLight(0xffd8a0, 16, 18, 1.4); lamp.position.set(0, 4.6, -1); r.add(lamp);
  const lamp2 = new THREE.PointLight(0xffe0b8, 8, 18, 1.5); lamp2.position.set(-9, 4.5, 4); r.add(lamp2); const lamp3 = new THREE.PointLight(0xffe0b8, 8, 18, 1.5); lamp3.position.set(9, 4.5, 3); r.add(lamp3);
  windowPane(r, 13.84, 3.8, -4, 3, 2.6, '#2a3a7a', true); r.children[r.children.length - 1].rotation.y = -Math.PI / 2;
  const door = box(.2, 4.2, 2.2, mat('#6a4a2e')); door.position.set(13.8, 2.1, 5); r.add(door); const knob = new THREE.Mesh(new THREE.SphereGeometry(.08, 10, 8), mat('#d8b060', { metalness: .9 })); knob.position.set(13.65, 2.0, 4.2); r.add(knob);
  const tree = xtree(.85, 3); tree.position.set(11.5, 0, -7.6); r.add(tree);
  const stand = box(1.2, .9, .9, mat('#4a3020')); stand.position.set(9.5, .45, 8.5); r.add(stand); const bk = bigBook('#1a3a6a', 'HISTOIRE'); bk.position.set(9.5, 1.15, 8.5); bk.rotation.x = -Math.PI / 2; r.add(bk); }
// livres : position de base / chute
function setBooks(t, t0) { const D = new THREE.Object3D(); BOOKS.forEach((b, i) => { const td = t0 + (b.wall === 0 ? b.order * 4.6 : 4.8 + (b.z + 8.3) / 14.6 * 1.2 + (b.y * .02)); let k = t0 > 0 ? (t - td) : -1;
    const bx = APT.x + b.x, bz = APT.z + b.z; let rx = 0, rz = b.tilt, y = b.y + b.h / 2, x = bx, z = bz;
    if (k > 0) { const tip = Math.min(1, k * 3.2); const fall = Math.max(0, k - .3); const ang = tip * Math.PI / 2;
      if (b.wall === 0) { rx = ang; y = b.y + Math.cos(ang) * b.h / 2 + Math.sin(ang) * b.d / 2; z = bz + .3 + Math.sin(ang) * b.h / 2; if (fall > 0) { const fy = Math.max(.1 + (i % 5) * .02, y - 9.8 * fall * fall); z += Math.min(1.6, fall * 3) * (1 + (i % 3) * .3); y = fy; } }
      else { rz = -ang; y = b.y + Math.cos(ang) * b.h / 2; x = bx + .3 + Math.sin(ang) * b.h / 2; if (fall > 0) { y = Math.max(.1 + (i % 5) * .02, y - 9.8 * fall * fall); x += Math.min(1.6, fall * 3); } } }
    D.position.set(x, y, z); D.rotation.set(rx, 0, rz); D.scale.set(b.w, b.h, b.d); D.updateMatrix(); bookIm.setMatrixAt(i, D.matrix); }); bookIm.instanceMatrix.needsUpdate = true; }
// ---------------------------------------------------------------- PARTIE 3 : « L'ALLER SIMPLE »
const META = {"LS": [0, 14, 23, 29, 36, 49, 51, 55, 63, 69, 81, 95, 100, 105, 120, 121, 129, 142, 154, 158, 163, 167, 178, 196, 197, 202, 204, 206, 207, 208, 210, 218, 223, 231, 235, 242, 254, 262, 269, 271, 275], "SPK": ["MEHDI", "MEHDI", "FARID", "ÉLISABETH", "FARID", "MEHDI", "POLICIER", "FARID", "POLICIER", "MEHDI", "POLICIER", "FARID", "POLICIER", "POLICIER", "FARID", "ÉLISABETH", "MEHDI", "FRANCK", "PAPI", "SANDRINE", "MORGANE", "CATHERINE", "POLICIER", "CATHERINE", "CATHERINE", "PAPI", "CATHERINE", "TOUS", "MORGANE", "SANDRINE", "MAMIE", "PAPI", "FRANCK", "MEHDI", "JEAN-PAUL", "ANAËLLE", "CATHERINE", "MEHDI", "FARID", "POLICIER", "MEHDI"]}; const LS = META.LS;
const jeanpaul = makeJeanPaul(); jeanpaul.userData.badge.visible = false; jeanpaul.visible = false; CAST['JEAN-PAUL'] = jeanpaul; SPC['JEAN-PAUL'] = '#d8c098'; NAMES['JEAN-PAUL'] = 'JEAN-PAUL';
// ---- police
function makeCop(skin, iris = '#3a2a1a') {
  return makeChar2({ shirt: '#1f2c4c', pants: '#18203a', hair: '#222', hairStyle: 'bald', skin, iris, shoe: '#111', extras: (root, head) => {
    const capM = mat('#141c34', { roughness: .5 }); const cap = new THREE.Mesh(new THREE.CylinderGeometry(.9, .88, .42, 24), capM); cap.position.y = 1.5; cap.castShadow = true; head.add(cap);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(.98, .92, .1, 24), capM); top.position.y = 1.74; head.add(top);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(.92, .92, .12, 24), mat('#d8b060', { metalness: .6, roughness: .4 })); band.position.y = 1.35; head.add(band);
    const visor = box(1.3, .06, .5, mat('#0a0a10', { roughness: .2 }), .02); visor.position.set(0, 1.3, .98); visor.rotation.x = .12; head.add(visor);
    const badge = new THREE.Mesh(new THREE.CircleGeometry(.14, 16), mat('#e8c860', { metalness: .8, roughness: .3 })); badge.position.set(0, 1.56, .91); head.add(badge);
    const lbl = (z, ry, y) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .45), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(256, 68, (c) => { c.fillStyle = '#ffffff'; c.font = "900 54px 'Inter Display'"; c.textAlign = 'center'; c.fillText('POLICE', 128, 56); }) })); p.position.set(0, y, z); p.rotation.y = ry; root.add(p); };
    lbl(.54, 0, 3.4); lbl(-.54, Math.PI, 3.25);
    const belt = box(2.06, .22, 1.1, mat('#111')); belt.position.y = 2.1; root.add(belt);
    for (const s of [-1, 1]) { const ep = box(.5, .08, .6, mat('#d8dce8'), .02); ep.position.set(s * .8, 4.02, 0); root.add(ep); } } });
}
const chief = makeCop('#e0b090'), adj = makeCop('#9a6440'); [chief, adj].forEach(c => { c.userData.badge.visible = false; c.visible = false; });
CAST.POLICIER = chief; CAST['ÉLISABETH'] = patron;
Object.assign(SPC, { POLICIER: '#6aa0ff', 'ÉLISABETH': '#e8c46a' }); Object.assign(NAMES, { POLICIER: 'LE POLICIER', 'ÉLISABETH': 'ÉLISABETH' });
// ---- accessoires
const faridBeer3 = attach(faridF, 1, beerGlass(.85), -.55, .25, 0); faridBeer3.scale.setScalar(2.0);
const patronGlass = attach(patron, 1, beerGlass(0), -.55, .3, 0); patronGlass.scale.setScalar(2.0);
const listTex = canvasTex(256, 340, (c) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, 256, 340); c.strokeStyle = '#a9c4e8'; c.lineWidth = 2; for (let y = 70; y < 340; y += 34) { c.beginPath(); c.moveTo(10, y); c.lineTo(246, y); c.stroke(); } c.fillStyle = '#1c3a8a'; c.textAlign = 'center'; c.font = "900 30px 'Inter Display'"; c.fillText('Liste de Noël', 128, 48); c.font = "800 64px 'Inter Display'"; c.fillText('RIEN.', 128, 180); c.font = "800 34px 'Inter Display'"; c.fillText('Farid', 160, 290); });
const listPaper = attach(chief, 1, new THREE.Mesh(new THREE.PlaneGeometry(.75, 1.0), new THREE.MeshBasicMaterial({ map: listTex, side: THREE.DoubleSide })), -.5, .35, -1.3);
const chiefPhone = attach(chief, 1, phoneMesh(), -.45, .35, -1.0); chiefPhone.scale.setScalar(.9);
const catPhone = attach(catherine, 1, phoneMesh(), -.45, .35, -1.0); catPhone.scale.setScalar(.9);
const champ = attach(papi, 1, wineBottle('#1a2a14', '#d8b060'), -.4, .2, 0); champ.scale.setScalar(1.6);
const cuffM = mat('#b8bcc4', { metalness: .9, roughness: .25 });
const CUFFS = [0, 1].map(s => { const r_ = new THREE.Mesh(new THREE.TorusGeometry(.17, .05, 8, 20), cuffM); r_.rotation.x = Math.PI / 2; const g_ = new THREE.Group(); g_.add(r_); faridF.userData.hands[s].add(g_); g_.position.set(0, -.12, 0); return prop(g_); });
const chain = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1, 6), cuffM); scene.add(chain); chain.visible = false;
const UPV = V(0, 1, 0);
function updChain() { const a = faridF.userData.hands[0].getWorldPosition(V(0, 0, 0)).add(V(0, -.06, 0)), b = faridF.userData.hands[1].getWorldPosition(V(0, 0, 0)).add(V(0, -.06, 0)); const d = b.clone().sub(a); chain.position.copy(a).addScaledVector(d, .5); chain.scale.set(1, Math.max(.05, d.length()), 1); chain.quaternion.setFromUnitVectors(UPV, d.normalize()); chain.visible = true; }
// ---- bar : lumières de la police + bol de cacahuètes
const B = BAR; const copLights = [new THREE.PointLight(0x2a5aff, 0, 16, 1.4), new THREE.PointLight(0xff2a3a, 0, 16, 1.4)]; copLights[0].position.set(B.x - 2, 3.2, B.z + 5); copLights[1].position.set(B.x + 3, 3.2, B.z + 5); copLights.forEach(l => scene.add(l));
const bowl = new THREE.Group(); { const b_ = new THREE.Mesh(new THREE.CylinderGeometry(.28, .18, .16, 20, 1, true), mat('#c8a060', { side: THREE.DoubleSide, roughness: .5 })); b_.position.y = .08; bowl.add(b_); const bt = new THREE.Mesh(new THREE.CircleGeometry(.18, 16), mat('#c8a060')); bt.rotation.x = -Math.PI / 2; bt.position.y = .01; bowl.add(bt); } scene.add(bowl);
const NUTS = []; for (let i = 0; i < 14; i++) { const n_ = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 6), mat('#b8803a', { roughness: .7 })); n_.scale.set(1, .7, 1.3); scene.add(n_); NUTS.push(n_); }
// ---- voiture de police (devant le Chiquito)
const CAR = V(RUE.x + 1.5, 0, RUE.z - 2.2); const carLights = []; const carBars = [];
{ const g_ = new THREE.Group(); g_.position.copy(CAR); scene.add(g_); const wh = mat('#f4f4f6', { roughness: .3, metalness: .2 }), blu = mat('#1a3a9a', { roughness: .4 }), blk = mat('#151518', { roughness: .6 });
  const body = box(6.2, 1.1, 2.8, wh, .25); body.position.y = 1.0; g_.add(body); const st = box(6.24, .3, 2.84, blu, .05); st.position.y = .9; g_.add(st);
  for (const x of [-2.3, -.2, 1.6]) for (const z of [-1.32, 1.32]) { const p = box(.14, 1.55, .14, wh, .03); p.position.set(x, 2.33, z); g_.add(p); }
  const roof = box(4.2, .14, 2.8, wh, .04); roof.position.set(-.35, 3.12, 0); g_.add(roof);
  const lb = new THREE.Group(); lb.position.set(-.3, 3.32, 0); g_.add(lb); lb.add(box(1.4, .08, .5, blk));
  for (const [s, c] of [[-1, '#2a5aff'], [1, '#ff2a3a']]) { const m_ = new THREE.MeshBasicMaterial({ color: c, toneMapped: false }); const q = box(.62, .2, .44, m_, .04); q.position.set(s * .34, .12, 0); lb.add(q); carBars.push(m_); const pl = new THREE.PointLight(c, 0, 14, 1.4); pl.position.set(s * .5, .6, 0); lb.add(pl); carLights.push(pl); }
  for (const x of [-2.0, 2.0]) for (const z of [-1.35, 1.35]) { const w_ = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .4, 20), blk); w_.rotation.x = Math.PI / 2; w_.position.set(x, .55, z); g_.add(w_); }
  for (const [z, ry] of [[1.43, 0], [-1.43, Math.PI]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .5), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(256, 50, (c) => { c.fillStyle = '#1a3a9a'; c.font = "900 46px 'Inter Display'"; c.textAlign = 'center'; c.fillText('POLICE', 128, 44); }) })); p.position.set(-.3, 1.32, z); p.rotation.y = ry; g_.add(p); }
  const dash = box(.5, .3, 2.5, blk); dash.position.set(2.0, 1.65, 0); g_.add(dash); g_.visible = false; window.__car = g_; }
const carG = window.__car;
// ---- appartement : téléphone sur la table, lumières disco, confettis
const tablePhone = phoneMesh(); tablePhone.rotation.x = -Math.PI / 2; tablePhone.scale.setScalar(.7); scene.add(tablePhone); const TP0 = V(APT.x + 1.75, TY + .12, APT.z - 1.85);
const disco = ['#ff3fa0', '#3fa0ff', '#7aff6a', '#ffd23f'].map((c, i) => { const l = new THREE.PointLight(c, 0, 16, 1.3); l.position.set(APT.x + 2 + (i % 2) * 5, 5.2, APT.z + 2.5 + Math.floor(i / 2) * 3.5); scene.add(l); return l; });
const NCF = 900; const confIm = new THREE.InstancedMesh(new THREE.PlaneGeometry(.16, .1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), NCF); confIm.frustumCulled = false; scene.add(confIm); confIm.visible = false;
const CFS = []; { const r_ = rng(9); const pal = ['#ff3a5a', '#ffd23f', '#3fa0ff', '#7aff6a', '#ff7ac0', '#ffffff', '#c89aff']; for (let i = 0; i < NCF; i++) { CFS.push([r_(), r_(), r_(), r_(), r_()]); confIm.setColorAt(i, new THREE.Color(pal[i % pal.length])); } confIm.instanceColor.needsUpdate = true; }
const CD = new THREE.Object3D();
function animConfetti(t, t0, src) { confIm.visible = true; const k = 1.6, gr = 4.0;
  CFS.forEach((s, i) => { const ti = t0 + i * .022; const tau = t - ti; if (tau < 0) { CD.scale.setScalar(0); CD.position.set(0, -50, 0); }
    else { const vx = (s[0] - .5) * 7, vz = (s[1] - .5) * 7, vy = 5 + s[2] * 4; const e = (1 - Math.exp(-k * tau)) / k; let x = src.x + vx * e, z = src.z + vz * e, y = src.y + (vy + gr / k) * e - gr / k * tau; let rot = tau * (4 + s[3] * 6);
      if (y < .03) { y = .03 + s[4] * .01; rot = 0; } CD.position.set(x, y, z); CD.rotation.set(y > .05 ? rot : -Math.PI / 2, s[3] * 6, y > .05 ? rot * .7 : 0); CD.scale.setScalar(1); }
    CD.updateMatrix(); confIm.setMatrixAt(i, CD.matrix); }); confIm.instanceMatrix.needsUpdate = true; }
// ---- poses en plus
function pose6(ch, kind, t, k = 0) {
  const extra = ['cuffed', 'search', 'wipe', 'throw', 'stiff', 'danceB', 'danceC', 'handsUp'];
  if (!extra.includes(kind)) return pose5(ch, kind, t, k);
  pose2(ch, 'idle', t); const { legs, arms, elbows, hands, head, root } = ch.userData; const q = Math.sin(t * 8);
  switch (kind) {
    case 'cuffed': arms[0].rotation.set(.55, 0, .3); arms[1].rotation.set(.55, 0, -.3); elbows[0].rotation.x = elbows[1].rotation.x = .25; root.rotation.z = Math.sin(t * 22) * .03 * k; head.rotation.x = -.05; break;
    case 'handsUp': arms[0].rotation.set(0, 0, -2.6); arms[1].rotation.set(0, 0, 2.6); elbows[0].rotation.z = -.4; elbows[1].rotation.z = .4; break;
    case 'search': { const p = Math.sin(t * 11); arms[0].rotation.set(-.9 + p * .25, 0, .25); arms[1].rotation.set(-.9 - p * .25, 0, -.25); elbows[0].rotation.x = elbows[1].rotation.x = -.6; root.rotation.x = .15; head.rotation.x = .25; break; }
    case 'wipe': arms[1].rotation.set(-1.05, 0, -.15 + Math.sin(t * 6) * .25); elbows[1].rotation.x = -1.0; arms[0].rotation.set(-1.0, 0, .2); elbows[0].rotation.x = -1.3; head.rotation.x = .2; break;
    case 'throw': { const p = Math.max(0, Math.sin(t * 5)); arms[0].rotation.set(-.3, 0, -2.3 - p * .4); arms[1].rotation.set(-.3, 0, 2.3 + p * .4); elbows[0].rotation.z = -.3; elbows[1].rotation.z = .3; root.position.y = p * .2; break; }
    case 'stiff': { const p = Math.sign(Math.sin(t * 4)); arms[0].rotation.set(-1.5 * (p > 0 ? 1 : .3), 0, .1); arms[1].rotation.set(-1.5 * (p < 0 ? 1 : .3), 0, -.1); elbows[0].rotation.x = elbows[1].rotation.x = -1.4; root.rotation.y = p * .12; head.rotation.y = -p * .1; break; }
    case 'danceB': { arms[1].rotation.set(0, 0, q > 0 ? 2.8 : .5); elbows[1].rotation.z = .2; arms[0].rotation.set(-.6, 0, -.4); elbows[0].rotation.x = -1.4; root.rotation.y = q * .3; legs[0].rotation.x = q * .35; legs[1].rotation.x = -q * .35; root.position.y = Math.abs(q) * .15; head.rotation.z = q * .12; break; }
    case 'danceC': { const p = Math.sin(t * 6); arms[0].rotation.set(-1.2, 0, .5 + p * .4); arms[1].rotation.set(-1.2, 0, -.5 + p * .4); elbows[0].rotation.x = elbows[1].rotation.x = -.8; root.position.x = p * .3; root.rotation.z = -p * .1; legs[0].rotation.x = p * .3; legs[1].rotation.x = -p * .3; break; }
  }
}
// ---------------------------------------------------------------- chronologie
const w = i => CAP[Math.min(i, CAP.length - 1)].t + VO, we = i => CAP[Math.min(i, CAP.length - 1)].e + VO;
const lnN = k => w(LS[Math.min(k, LS.length - 1)]); const ln = lnN; const lnE = k => k + 1 < LS.length ? w(LS[k + 1]) : END;
let CAMI_ = 5, SHAKE = 0;
function speakerAt(t) { let s = null; for (const c of CAP) { if (c.t + VO - .05 <= t && t <= c.e + VO + .15) s = c.sp; if (c.t + VO > t) break; } return s; }
function lineAt(t) { let k = 0; for (let j = 0; j < LS.length; j++) if (t >= lnN(j) - .05) k = j; return k; }
function seatChar(key, ch, pose = 'sitT', t = 0, expr = 'smile') { const [x, z, ry] = SEATS[key]; place2(ch, APT.x + x, seatY(ch), APT.z + z, ry); pose6(ch, pose, t); sit(ch); setFace2(ch, expr, false, t); }
const facing = (x0, z0, x1, z1) => Math.atan2(x1 - x0, z1 - z0);
function sitOn(ch, y) { const { legs, root } = ch.userData; legs[0].rotation.x = legs[1].rotation.x = -1.5; root.position.y = -1.45 * root.scale.y; ch.position.y = y; }
const DANCE = { SANDRINE: [7.2, 3.8, 'dance'], 'ANAËLLE': [7.2, 5.5, 'danceB'], PAPI: [5.0, 2.9, 'cheersUp'], CATHERINE: [5.0, 4.6, 'danceC'], MORGANE: [5.0, 6.3, 'danceB'], MAMIE: [2.8, 3.7, 'clap'], MEHDI: [2.8, 5.5, 'dance'], FRANCK: [0.8, 3.0, 'stiff'], 'JEAN-PAUL': [0.8, 6.6, 'throw'] };
const LIL = [8.9, 4.7], MON = [8.7, 6.6];
function update(t) {
  ALL2.forEach(c => { c.visible = false; c.scale.setScalar(1); c.userData.badge.visible = false; }); PROPS.forEach(p => p.visible = false); mona.visible = lilly.visible = false; antlers.visible = false; bread.visible = false; snowIm.visible = false;
  chain.visible = false; confIm.visible = false; carG.visible = false; copLights.forEach(l => l.intensity = 0); carLights.forEach(l => l.intensity = 0); disco.forEach(l => l.intensity = 0); neonSign.visible = true;
  CAMI_ = 5; SHAKE = 0; SEPIA = 0; const A = APT; const L = lineAt(t);
  setBooks(t, -1); PAPERS.forEach(p => p.visible = false); foodPile.visible = L < 27;
  const raid = t > w(51) - .35; const flash = Math.floor(t * 3) % 2;
  // ============ LE CHIQUITO
  place2(patron, B.x - 2.6, 0, B.z - 3.4, .25); setFace2(patron, L === 15 ? 'smug' : L >= 6 ? 'shock' : 'happy', false, t);
  pose6(patron, L <= 4 ? 'pour' : L >= 15 ? 'wipe' : L >= 6 && L <= 8 ? 'handsUp' : 'idle', t); patronGlass.visible = L >= 15; patronBeer.visible = L <= 4;
  if (raid) { copLights[0].intensity = flash ? 22 : 4; copLights[1].intensity = flash ? 4 : 22; }
  // bol de cacahuètes (renversé pendant la fouille)
  { const tip = seg(t, w(76), w(76) + .3); bowl.position.set(B.x + 2.0, COUNTER_Y + .02, B.z - 1.75); bowl.rotation.set(0, 0, tip * 1.9);
    NUTS.forEach((n_, i) => { const a = i * 2.4, r0 = .08 + (i % 3) * .04; const e = easeOut(seg(t, w(76) + .05, w(76) + .6)); n_.position.set(B.x + 2.0 + Math.cos(a) * r0 + e * (.4 + (i % 5) * .15), COUNTER_Y + .1 + (1 - e) * .02 + Math.sin(e * Math.PI) * .25, B.z - 1.75 + Math.sin(a) * r0 + e * ((i % 4) - 1.5) * .15); }); }
  if (L <= 15) {
    const cuffT = we(104) - .35; const cuffed = t > cuffT;
    if (L < 8) { place2(faridF, B.x + .9, .84, B.z - .8, 0); pose6(faridF, L >= 6 ? 'handsUp' : L === 2 || L === 4 ? 'drink' : 'sitT', t, L === 2 ? Math.max(0, Math.sin((t - lnN(2)) * 1.3)) : .15); sitOn(faridF, .84); faridBeer3.visible = L < 6;
      setFace2(faridF, L >= 6 ? 'shock' : L === 4 ? 'grumpy' : 'smile', false, t); }
    else if (!cuffed) { const turn = L >= 11; place2(faridF, B.x + .9, 0, B.z - 1.0, turn ? facing(B.x + .9, B.z - 1, B.x + 3, B.z + 1) : Math.PI); pose6(faridF, turn ? 'rage' : 'lean', t); setFace2(faridF, turn ? 'grumpy' : 'worried', false, t); }
    else { const out = seg(t, lnN(15) + .6, lnE(15)); const x = B.x + .9 + out * 1.5, z = B.z - 1.0 + out * 7.5; place2(faridF, x, 0, z, out > 0 ? 0 : L === 12 ? Math.PI : facing(B.x + .9, B.z - 1, B.x + 3, B.z + 1)); pose6(faridF, 'cuffed', t, L === 14 ? 3 : 1);
      if (out > 0) { const s = Math.sin(t * 7); faridF.userData.legs[0].rotation.x = s * .5; faridF.userData.legs[1].rotation.x = -s * .5; } setFace2(faridF, L === 14 ? 'grumpy' : 'shock', false, t); CUFFS.forEach(c => c.visible = true); }
    if (raid) { // entrée des policiers
      const e = easeOut(seg(t, w(51) - .35, w(51) + .7)); const out = seg(t, lnN(15) + .6, lnE(15));
      const cx = lerp(B.x + 1.5, B.x + 3.0, e) + out * 1.0, cz = lerp(B.z + 6.5, B.z + 1.0, e) + out * 6.5; place2(chief, cx, 0, cz, e < 1 ? Math.PI : out > 0 ? 0 : facing(B.x + 3, B.z + 1, B.x + .9, B.z - 1));
      let cp = e < 1 || out > 0 ? 'walk' : L === 6 || L === 8 || L === 12 ? 'pointShout' : L === 10 ? 'pointArm' : L === 13 ? 'pointShout' : 'crossed'; pose6(chief, cp, t); listPaper.visible = L === 10 || L === 11;
      setFace2(chief, L === 13 && t > w(112) ? 'smug' : L === 15 ? 'neutral' : 'grumpy', false, t);
      const ax = L >= 12 ? B.x - .1 : L === 9 ? B.x + .1 : lerp(B.x + 1.0, B.x - 1.0, e), az = L >= 12 ? B.z - .9 : L === 9 ? B.z - .9 : lerp(B.z + 6.8, B.z + .9, e);
      place2(adj, ax + out * 1.5, 0, az + out * 7.5, L >= 9 ? Math.PI / 2 : e < 1 ? Math.PI : .6); pose6(adj, out > 0 || e < 1 ? 'walk' : L === 9 ? 'search' : L >= 12 ? 'pour' : 'crossed', t + 1); setFace2(adj, 'focus', false, t); }
  }
  // ============ LA VOITURE (appel + fin)
  if (L >= 16) { carG.visible = true; carLights[0].intensity = flash ? 18 : 2; carLights[1].intensity = flash ? 2 : 18; carBars[0].color.set(flash ? '#4a7aff' : '#10204a'); carBars[1].color.set(flash ? '#4a1018' : '#ff3a4a');
    place2(faridF, CAR.x - 1.1, .83, CAR.z + .45, Math.PI / 2); pose6(faridF, 'cuffed', t, L === 38 ? 3 : 0); sitOn(faridF, .83); CUFFS.forEach(c => c.visible = true); setFace2(faridF, L === 38 ? 'grumpy' : L >= 37 ? 'shock' : 'sad', false, t);
    place2(chief, CAR.x + .9, .83, CAR.z - .6, Math.PI / 2); pose6(chief, L === 22 || L >= 37 ? 'phone' : 'idle', t); sitOn(chief, .83); chiefPhone.visible = L === 22 || L >= 37; setFace2(chief, L === 39 ? 'smug' : 'neutral', false, t);
    if (L === 22 || L >= 37) { animSnow(t, V(RUE.x, 0, RUE.z - 1), 26, 10, 10); if (L >= 37) { chiefPhone.rotation.x = -1.6; } } }
  if (L <= 1 && t > w(14) - .1) animSnow(t, V(RUE.x, 0, RUE.z - 1), 26, 10, 10);
  // ============ L'APPARTEMENT
  const party = L >= 27;
  const P = { PAPI: 'eat', MAMIE: 'eat', FRANCK: 'eat', CATHERINE: 'eat', 'ANAËLLE': 'sitT', SANDRINE: 'eat', MORGANE: 'eat', MEHDI: 'eat' };
  const E = { PAPI: 'smile', MAMIE: 'happy', FRANCK: 'focus', CATHERINE: 'neutral', 'ANAËLLE': 'smug', SANDRINE: 'happy', MORGANE: 'happy', MEHDI: 'smile' };
  if (L === 19) { E.SANDRINE = 'worried'; } if (L === 20) { E.MORGANE = 'smug'; E['ANAËLLE'] = 'laugh'; }
  if (L >= 21 && L <= 26) { Object.keys(P).forEach(k => { P[k] = 'sitT'; }); P.CATHERINE = t > w(173) - .3 && L <= 23 ? 'earHand' : 'sitT'; catPhone.visible = P.CATHERINE === 'earHand'; E.CATHERINE = L === 21 ? (t < w(173) ? 'grumpy' : 'neutral') : L === 22 ? 'focus' : 'shock';
    if (L >= 22) Object.keys(E).forEach(k => { if (k !== 'CATHERINE') E[k] = L >= 26 ? 'smug' : L >= 23 ? 'shock' : 'worried'; }); if (L === 23 && t > we(196) + .2) { const hd = catherine.userData.head; } }
  const ring = t > w(167) - 1.3 && t < w(173) - .3; tablePhone.visible = !(t > w(173) - .3 && t < lnE(23) + 3) && !party; tablePhone.position.copy(TP0); tablePhone.rotation.z = ring ? Math.sin(t * 60) * .12 : 0; tablePhone.position.y += ring ? Math.abs(Math.sin(t * 60)) * .02 : 0;
  if (!party) {
    Object.entries(CAST).forEach(([k, ch]) => { if (SEATS[k] && k !== 'FARID') seatChar(k, ch, P[k], t + k.length, E[k]); });
    if (L === 17) { const [x, z] = SEATS.FRANCK; place2(franck, A.x + x, 0, A.z + z + .35, 0); pose6(franck, 'pour', t); setFace2(franck, 'focus', false, t); }
    if (L === 23 && t > we(196) + .2) { const k = seg(t, we(196) + .2, lnE(23) - .2); catherine.userData.head.rotation.y = Math.sin(k * Math.PI * 2) * .7; }
    const spots = [[-9.5, -6.8, .3], [10.4, -6.2, -.4], [-11.2, 4.2, 1.4], [8.6, -1.0, -1.57], [-7.6, -5.4, .5], [3.8, -5.6, .1]]; const sp_ = spots[Math.floor(L / 4) % spots.length]; place2(jeanpaul, A.x + sp_[0], 0, A.z + sp_[1], sp_[2]); pose6(jeanpaul, 'idle', t); setFace2(jeanpaul, 'neutral', false, t);
    lilly.visible = true; lilly.position.set(A.x - 11.0, 1.0, A.z + 5.2); lilly.rotation.set(0, 1.4, 0);
    mona.visible = true; const ma = t * .4; mona.position.set(A.x + Math.cos(ma) * 7.8, 0, A.z - 1 + Math.sin(ma) * 3.4); mona.rotation.set(0, -ma + Math.PI, 0);
  } else {
    disco.forEach((l, i) => l.intensity = L >= 28 ? 9 * (.5 + .5 * Math.sin(t * 7 + i * 1.7)) : 0); CAMI_ = L >= 28 ? 3.5 : 5;
    Object.entries(DANCE).forEach(([k, [x, z, pk]], i) => { const ch = CAST[k]; let pp = L === 27 ? 'cheer' : pk; let ex = 'laugh';
      if (k === 'FRANCK') { pp = L === 27 ? 'idle' : t < w(229) ? 'idle' : 'stiff'; ex = t < w(229) ? 'focus' : 'happy'; }
      if (k === 'JEAN-PAUL') { pp = t > w(235) ? 'throw' : 'idle'; ex = 'neutral'; }
      if (k === 'PAPI') { champ.visible = L >= 31; if (L < 31 && L > 27) pp = 'dance'; }
      if (k === 'CATHERINE' && L === 35) { pp = 'phoneUp'; catPhone.visible = true; } if (k === 'ANAËLLE' && L === 35) { pp = 'whisper'; ex = 'smug'; }
      place2(ch, A.x + x, 0, A.z + z, Math.PI / 2 + Math.sin(t * 1.3 + i) * .15); pose6(ch, pp, t + i * .37); setFace2(ch, ex, false, t); });
    lilly.visible = true; if (L >= 33) { const hop = Math.abs(Math.sin(t * 5)); lilly.position.set(A.x + LIL[0], hop * .45, A.z + LIL[1]); lilly.rotation.set(0, Math.PI / 2 + Math.sin(t * 2.5) * 1.2, Math.sin(t * 10) * .12); } else { lilly.position.set(A.x - 11.0, 1.0, A.z + 5.2); lilly.rotation.set(0, 1.4, 0); }
    mona.visible = true; { const hop = Math.abs(Math.sin(t * 6 + 1)); mona.position.set(A.x + MON[0], hop * .5, A.z + MON[1]); mona.rotation.set(0, Math.PI / 2 + Math.sin(t * 3) * .8, 0); }
    if (t > w(235)) { const jp = jeanpaul.userData.hands[1].getWorldPosition(V(0, 0, 0)); animConfetti(t, w(235), V(A.x + DANCE['JEAN-PAUL'][0] + .3, 3.4, A.z + DANCE['JEAN-PAUL'][1] - .4)); }
  }
  if (L === 14) SHAKE = .8 * (1 - seg(t, lnN(14), lnN(14) + 1)); if (L === 38) SHAKE = .7; if (t > w(51) - .35 && t < w(51) + .4) SHAKE = .9; if (L === 27) SHAKE = .4;
  const sp = speakerAt(t); if (sp && CAST[sp] && CAST[sp].visible) { const ch = CAST[sp]; const ex = ch.userData.faceM.map; const cur = Object.keys(FACES2).find(key => FACES2[key] === ex) || ''; const e0 = ['laugh', 'happy', 'smile', 'shock', 'worried', 'grumpy', 'smug', 'focus', 'neutral', 'sad', 'tender', 'cry'].find(x => cur.startsWith(x)) || 'smile'; setFace2(ch, e0, true, t); }
  scene.updateMatrixWorld(true);
  if (CUFFS[0].visible) updChain();
  [faridBeer3, patronBeer, patronGlass].forEach(b => { if (!b.visible) return; const q = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); b.quaternion.copy(q); });
}
// ---------------------------------------------------------------- plans
const FR = { macro: [2.6, .15, 34], cu: [5.0, .25, 32], mcu: [6.6, .45, 36], ms: [8.6, 1.0, 38], fs: [13, 2.2, 40], ws: [22, 4, 44], grp: [16, 3.4, 40] };
const SUBJ = { jeanpaul: () => jeanpaul, mehdi: () => moi, farid: () => faridF, sandrine: () => sandF, catherine: () => catherine, franck: () => franck, anaelle: () => anaelle, papi: () => papi, mamie: () => mamie, morgane: () => morgane, chief: () => chief, adj: () => adj, elisabeth: () => patron };
const SH = { FARID: 'farid', SANDRINE: 'sandrine', CATHERINE: 'catherine', FRANCK: 'franck', 'ANAËLLE': 'anaelle', PAPI: 'papi', MAMIE: 'mamie', MORGANE: 'morgane', 'JEAN-PAUL': 'jeanpaul', POLICIER: 'chief', 'ÉLISABETH': 'elisabeth' };
function buildShots() {
  const S = []; const At = (t, subj, fr, yaw = 0, part = null, move = 'push') => S.push({ t, subj, fr, yaw, part, move });
  const A2 = (k, subj, fr, yaw = 0, part = null, move = 'push', dt = 0) => At(lnN(k) + dt, subj, fr, yaw, part, move);
  const P = APT, DANCECAM = `#${P.x + 13.3},6.0,${P.z + 4.7},${P.x + 3.6},1.6,${P.z + 4.7},52`, TABLECAM = `#${P.x + 9.5},6.4,${P.z + 7.5},${P.x},1.0,${P.z - 1.5},48`;
  const BARW = `@${B.x},2.2,${B.z - 1.5}`, DOOR = `@${B.x + 1.2},2.4,${B.z + 3.5},${Math.PI}`, FAC = `@${RUE.x},3.4,${RUE.z - 5}`, CARW = `@${CAR.x},2.0,${CAR.z},0`, CHAIR = `@${P.x + 7.05},2.0,${P.z - 1},${-Math.PI / 2}`;
  META.SPK.forEach((sp, k) => { if (sp === 'MEHDI') return; if (sp === 'TOUS') A2(k, DANCECAM, 'ws', 0, null, 'push'); else A2(k, SH[sp], ['FARID', 'POLICIER'].includes(sp) && [7, 11, 14, 38].includes(k) ? 'cu' : 'mcu', ((k % 3) - 1) * 12, null, k % 2 ? 'static' : 'push'); });
  // ouverture
  At(0, TABLECAM, 'ws', 0, null, 'push'); At(w(11) - .1, `#${P.x + 2.2},3.4,${P.z + 1.6},${P.x + 7.05},1.5,${P.z - 1},42`, 'ms', 0, null, 'push'); At(w(14), FAC, 'fs', 0, null, 'push'); At(w(21) - .1, 'farid', 'ms', 0, 'body', 'push');
  A2(5, BARW, 'fs', 0, null, 'push'); At(w(51) - .4, DOOR, 'fs', 0, null, 'static'); At(w(52) + .1, 'chief', 'mcu', 0, null, 'push');
  A2(9, 'farid', 'ms', 150, 'body', 'push'); At(w(76) - .1, `@${B.x + 2.0},1.6,${B.z - 1.75}`, 'mcu', 0, null, 'static');
  A2(10, 'chief', 'ms', 0, 'body', 'push'); A2(12, 'farid', 'ms', 180, 'body', 'static', .3); At(we(104) - .4, 'farid', 'ms', 180, 'body', 'push');
  At(w(116), 'farid', 'cu', 0, null, 'push'); A2(15, 'elisabeth', 'mcu', 10, null, 'push'); At(lnN(15) + 1.2, BARW, 'fs', 0, null, 'static');
  // appartement
  A2(16, TABLECAM, 'ws', 0, null, 'push'); At(w(139) - .2, `@${P.x},${TY + .5},${P.z - 1}`, 'mcu', 0, null, 'push');
  A2(17, 'franck', 'ms', 0, 'body', 'push'); At(w(167) - 1.35, `#${TP0.x + .5},${TP0.y + 1.7},${TP0.z + 1.5},${TP0.x},${TP0.y},${TP0.z},40`, 'mcu', 0, null, 'push'); A2(21, 'catherine', 'mcu', 0, null, 'push', .0);
  A2(22, 'chief', 'mcu', 10, null, 'push'); At(w(186), 'catherine', 'cu', 0, null, 'push'); At(w(192), 'chief', 'cu', 0, null, 'static');
  A2(23, 'catherine', 'cu', 0, null, 'push'); ['papi', 'mamie', 'franck', 'anaelle', 'sandrine', 'morgane', 'mehdi', 'jeanpaul'].forEach((s, j) => At(we(196) + .35 + j * .3, s, 'mcu', 0, null, 'static')); At(we(196) + .35 + 8 * .3, 'catherine', 'cu', 0, null, 'push');
  A2(27, DANCECAM, 'ws', 0, null, 'push'); At(lnN(28) + 1.0, DANCECAM, 'ws', 0, null, 'static');
  A2(32, 'franck', 'ms', 0, 'body', 'static'); At(w(229), 'franck', 'ms', 25, 'body', 'push');
  A2(33, `@${P.x + LIL[0]},.8,${P.z + LIL[1]},${Math.PI / 2}`, 'mcu', 0, null, 'push'); A2(34, 'jeanpaul', 'ms', 0, 'body', 'push'); At(w(238), DANCECAM, 'ws', 0, null, 'static');
  A2(35, 'anaelle', 'mcu', -15, null, 'push'); A2(36, 'catherine', 'mcu', 0, null, 'push');
  A2(37, CARW, 'fs', 0, null, 'push'); A2(38, 'farid', 'cu', 25, null, 'push'); A2(39, 'chief', 'mcu', 0, null, 'push'); A2(40, DANCECAM, 'ws', 0, null, 'push');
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
  if (sh.subj.startsWith('#')) { const [x, y, z, lx, ly, lz, f] = sh.subj.slice(1).split(',').map(Number); const look = V(lx, ly, lz); let cam = V(x, y, z); if (sh.move === 'push') cam = cam.lerp(look, lerp(0, .12, ease(k)));
    if (SHAKE > 0) { cam.x += Math.sin(t * 90) * .12 * SHAKE; cam.y += Math.cos(t * 77) * .1 * SHAKE; } return { p: cam, c: look, f }; }
  const sp = subjectPoint(sh.subj, sh.part), { p, face } = sp; const [D0, H0, fov] = FR[sh.fr]; const d0 = D0 * sp.k, h = H0 * sp.k;
  const d = d0 * (sh.move === 'push' ? lerp(1.08, .92, ease(k)) : 1), yaw = face + sh.yaw * Math.PI / 180 + (sh.move === 'pan' ? lerp(-.18, .18, ease(k)) : 0);
  const dir = V(Math.sin(yaw), 0, Math.cos(yaw)); let cam = p.clone().addScaledVector(dir, d).add(V(0, h, 0)); const look = p.clone();
  const toCam = cam.clone().sub(look), L = toCam.length(); RAY.set(look, toCam.normalize()); RAY.far = L;
  const hit = RAY.intersectObjects(BLOCKERS, false)[0]; if (hit && hit.distance > .5) cam = look.clone().addScaledVector(toCam, Math.max(1.0, hit.distance - .3));
  const sub = sp.ch, seg3 = look.clone().sub(cam), sl = seg3.length(); seg3.normalize();
  if (sub) for (const c of ALL2) { if (!c.visible || c === sub) continue; const ctr = c.userData.torso.getWorldPosition(V(0, 0, 0)), hp = c.userData.hd.getWorldPosition(V(0, 0, 0));
    for (const q of [ctr, hp]) { const rel = q.clone().sub(cam), along = rel.dot(seg3); if (along < .2 || along > sl - .8) continue; if (rel.addScaledVector(seg3, -along).length() < (t > lnN(27) ? 2.3 : 1.3)) { c.visible = false; break; } } }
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
function headCount(t, n, y = 300) { g.save(); g.translate(540, y); g.rotate(-.04); pill2('« J’AI MAL AU CRÂNE » ×' + n, 0, 0, 50, '#7ad8ff', '#1c1c22', pop(t0s[n], t)); g.restore(); }
let t0s = {};
function speakerTag(t) { const sp = speakerAt(t); if (!sp || sp === 'MEHDI') return; g.save(); g.translate(540, 1470); g.font = "900 38px 'Inter Display'"; const s = NAMES[sp] || sp; const tw = g.measureText(s).width + 50; g.beginPath(); g.roundRect(-tw / 2, -30, tw, 60, 30); g.fillStyle = SPC[sp] || '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#1c1c22'; g.stroke(); txt(s, 0, 2, 38, '#1c1c22'); g.restore(); }
function sheet(t, t0) { const k = pop(t0, t, .3); if (k <= 0) return; g.save(); g.translate(540, 520); g.rotate(-.05); g.scale(k, k); card(0, 0, 640, 520, 12, '#fbfaf4', '#c8c0a8', 4); g.strokeStyle = '#a9c4e8'; g.lineWidth = 2; for (let y = -170; y < 250; y += 46) { g.beginPath(); g.moveTo(-290, y); g.lineTo(290, y); g.stroke(); }
  txt('DICTÉE — FARID', 0, -210, 40, '#1c3a8a'); g.save(); g.rotate(-.04); txt('Chiquito', -40, -60, 110, '#1c3a8a', 'center', 800); txt('Chiquito', 40, 70, 90, '#1c3a8a', 'center', 800); g.restore(); g.restore(); }

function P2(s, y, size, bg, fg, t0, t, rot = -.04) { g.save(); g.translate(540, y); g.rotate(rot); pill2(s, 0, 0, size, bg, fg, pop(t0, t)); g.restore(); }
function boarding(t, t0) { const k = pop(t0, t, .35); if (k <= 0) return; g.save(); g.translate(540, 470); g.rotate(-.05); g.scale(k, k); card(0, 0, 860, 420, 26, '#ffffff', '#1c1c22', 8);
  g.beginPath(); g.roundRect(-430, -210, 860, 90, [26, 26, 0, 0]); g.fillStyle = '#1a6a3a'; g.fill(); txt('CARTE D’EMBARQUEMENT ✈', 0, -164, 46, '#ffffff');
  txt('PASSAGER', -380, -80, 30, '#888', 'left', 800); txt('FARID', -380, -36, 64, '#1c1c22', 'left'); txt('DESTINATION', 60, -80, 30, '#888', 'left', 800); txt('ALGÉRIE', 60, -36, 64, '#1a6a3a', 'left');
  txt('DÉPART', -380, 40, 30, '#888', 'left', 800); txt('24 DÉC. • CE SOIR', -380, 84, 44, '#1c1c22', 'left'); txt('RETOUR', 60, 40, 30, '#888', 'left', 800); txt('—', 60, 84, 54, '#e8333a', 'left');
  g.setLineDash([12, 10]); g.lineWidth = 4; g.strokeStyle = '#bbb'; g.beginPath(); g.moveTo(-400, 140); g.lineTo(400, 140); g.stroke(); g.setLineDash([]); for (let i = 0; i < 40; i++) { g.fillStyle = '#1c1c22'; g.fillRect(-380 + i * 19, 160, i % 3 ? 6 : 11, 34); } g.restore(); }
function listCard(t, t0) { const k = pop(t0, t, .3); if (k <= 0) return; g.save(); g.translate(540, 500); g.rotate(.05); g.scale(k, k); card(0, 0, 520, 600, 10, '#fbfaf4', '#c8c0a8', 4); g.strokeStyle = '#a9c4e8'; g.lineWidth = 2; for (let y = -180; y < 280; y += 50) { g.beginPath(); g.moveTo(-240, y); g.lineTo(240, y); g.stroke(); }
  txt('Liste de Noël', 0, -240, 52, '#1c3a8a', 'center', 800); txt('RIEN.', 0, 20, 130, '#1c3a8a', 'center', 800); txt('— Farid', 90, 210, 54, '#1c3a8a', 'center', 800); g.restore(); }
function callCard(t, t0) { const k = pop(t0, t, .3); if (k <= 0) return; g.save(); g.translate(540, 470); g.rotate(-.03); g.scale(k, k); card(0, 0, 640, 300, 50, '#1c1c22', '#ffffff', 6); txt('📞 APPEL EN COURS', 0, -80, 48, '#7aff9a'); txt('Chez Catherine & Franck', 0, -8, 44, '#ffffff', 'center', 800);
  const s = Math.floor(Math.max(0, t - t0) + 154); txt(`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}  •  HAUT-PARLEUR 🔊`, 0, 70, 40, '#c8c8d0', 'center', 800); g.restore(); }
function sirenTint(t, a) { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; const f = Math.floor(t * 3) % 2; const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, f ? `rgba(40,80,255,${a})` : 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, f ? 'rgba(0,0,0,0)' : `rgba(255,30,50,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); }
function overlays(t) {
  const at = k => lnN(k);
  if (t < at(0) + 3.2) { P2('SOIR DE NOËL', 290, 84, '#ffd23f', '#1c1c22', .1, t); g.save(); g.translate(540, 400); g.rotate(.03); pill2('24 DÉCEMBRE • 21 H', 0, 0, 50, '#c8102a', '#fff', pop(.4, t)); g.restore(); }
  if (t > w(11) && t < at(1)) P2('PLACE VIDE', 300, 72, '#1c1c22', '#fff', w(12), t);
  if (t > w(20) && t < at(2) + .5) P2('🍺 LE CHIQUITO', 300, 70, '#ff7ac0', '#1c1c22', w(20), t);
  if (t > at(4) && t < at(5)) { if (t > w(36)) P2('📚 ×2000 + JEAN-PAUL', 300, 56, '#d8c098', '#1c1c22', w(36), t); }
  if (t > at(5) && t < at(6)) P2('ZEN 🧘', 300, 80, '#7ad8ff', '#1c1c22', at(5) + .3, t);
  sirenTint(t, t > w(51) - .35 && t < at(16) ? .16 : t > at(37) && t < at(40) ? .1 : 0);
  if (t > w(51) - .35 && t < at(7)) { onoma('BAM !', 540, 820, w(51) - .35, t, '#ffd23f', 210, -.1, 1.4); if (t > w(51) - .35 && t < w(51) - .15) { g.save(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, 0, W, H); g.restore(); } }
  if (t > at(6) && t < at(8)) P2('🚨 POLICE', 300, 90, '#1a3a9a', '#fff', w(51), t);
  if (t > at(8) && t < at(9)) stamp('PERQUISITION', 540, 360, w(63), t, -.1, '#1a3a9a', 84);
  if (t > at(9) && t < at(10)) { if (t > w(72)) P2('POCHES ✔', 290, 54, '#ffffff', '#1c1c22', w(72), t); if (t > w(74)) P2('MANTEAU ✔', 380, 54, '#ffffff', '#1c1c22', w(74), t, .03); if (t > w(76)) P2('CACAHUÈTES 🥜', 470, 58, '#e8333a', '#fff', w(76), t); }
  if (t > at(10) && t < at(11)) { if (t > w(81)) P2('🎟 TICKET PMU', 290, 52, '#2a8a3a', '#fff', w(81), t); if (t > w(85)) P2('🦷 CURE-DENT', 380, 52, '#ffffff', '#1c1c22', w(85), t, .03); if (t > w(88)) listCard(t, w(88)); }
  if (t > at(11) && t < at(12)) stamp('PIÈCE À CONVICTION', 540, 330, at(11) + .2, t, -.08, '#e8333a', 66);
  if (t > we(104) - .35 && t < at(13) + .5) onoma('CLIC !', 540, 380, we(104) - .35, t, '#ffffff', 130, -.05, 1.6);
  if (t > w(116) - .1 && t < at(14)) { boarding(t, w(116) - .1); stamp('ALLER SIMPLE', 600, 760, w(117), t, -.14, '#e8333a', 86); }
  if (t > at(14) && t < at(15)) onoma('QUOI ?!', 540, 380, at(14), t, '#ff3a3a', 190, -.06, 1.8);
  if (t > at(15) && t < at(16)) P2('ARDOISE : +1 🍺', 300, 64, '#1c1c22', '#ffd23f', w(124), t);
  if (t > at(16) && t < at(17)) P2('PENDANT CE TEMPS…', 300, 64, '#ffd23f', '#1c1c22', at(16) + .1, t);
  if (t > at(17) && t < at(18)) P2('📐 45°', 300, 84, '#c8d2e0', '#1c1c22', w(147), t);
  if (t > w(167) - 1.3 && t < w(173)) onoma('DRIIING !', 540, 380, w(167) - 1.3, t, '#ffffff', 130, -.05, 1.6);
  if (t > at(22) && t < at(23)) { P2('📞 POLICE NATIONALE', 300, 56, '#1a3a9a', '#fff', at(22) + .2, t); if (t > w(194)) stamp('ALLER SIMPLE', 540, 760, w(194), t, -.12, '#e8333a', 86); }
  if (t > we(196) + .3 && t < at(24)) { const k = seg(t, we(196) + .3, at(24) - .2); g.save(); g.globalAlpha = .9; txt('. . .', 540, 360, 140, '#ffffff', 'center', 900, 20); g.restore(); }
  if (t > at(27) && t < at(28) + .5) onoma('OUAAAIS !', 540, 400, at(27), t, '#ffd23f', 180, -.08, 2.2);
  notes(t, 300, 700, at(28), at(37)); notes(t, 780, 640, at(28) + .4, at(37));
  if (t > at(30) && t < at(31)) P2('🧶 PULL « BLED » EN COURS', 300, 50, '#ffb8d8', '#1c1c22', w(215), t);
  if (t > at(31) && t < at(32)) onoma('POP ! 🍾', 540, 400, w(220), t, '#ffd23f', 130, .06, 1.8);
  if (t > w(229) && t < at(33)) { P2('FRANCK DANSE', 300, 70, '#c8d2e0', '#1c1c22', w(229), t); stamp('HISTORIQUE', 540, 430, w(230), t, -.1, '#e8333a', 70); }
  if (t > at(33) && t < at(34)) P2('🐈 LILLY BETH', 300, 80, '#9ea4ac', '#fff', w(232), t);
  if (t > at(34) && t < at(35)) { P2('ORIGINE DES CONFETTIS :', 290, 46, '#d8c098', '#1c1c22', w(238), t); if (t > w(239)) P2('INCONNUE', 380, 60, '#1c1c22', '#fff', w(239), t, .03); }
  if (t > at(35) && t < at(36)) { if (t > w(248)) P2('📮 CARTE POSTALE', 300, 60, '#c89aff', '#1c1c22', w(248), t); if (t > w(251)) crossS(860, 300, w(251), t); }
  if (t > at(36) && t < at(37)) { P2('« J’AI MAL AU CRÂNE » ×0', 300, 50, '#7ad8ff', '#1c1c22', w(258), t); }
  if (t > at(37) && t < at(39)) callCard(t, w(264));
  if (t > at(38) && t < at(39)) onoma('💢', 820, 560, at(38), t, '#fff', 150, 0, 1.5);
  if (t > at(40)) { const k = pop(at(40) + .2, t, .35); if (k > 0) { g.save(); g.translate(540, 380); g.rotate(-.04); g.scale(k, k); txt('JOYEUX NOËL', 0, -40, 124, '#ffffff', 'center', 900, 22); txt('BON VOYAGE FARID ✈', 0, 80, 62, '#e8333a', 'center', 900, 14); g.restore(); } }
  speakerTag(t);
}

let CH = [];
function buildChunks() { CH = []; let cur = []; CAP.forEach((c, i) => { cur.push(i); if (/[.,!?:…]$/.test(c.w) || cur.length >= 3) { CH.push(cur); cur = []; } }); if (cur.length) CH.push(cur); }
function caption(t) { let ci = -1; for (let k = 0; k < CH.length; k++) if (w(CH[k][0]) - .05 <= t) ci = k; if (ci < 0) return; const ch = CH[ci]; if (t > we(ch[ch.length - 1]) + .5) return;
  const words = ch.map(i => CAP[i].w.toUpperCase().replace(/([^\s])([!?:;]+)$/, '$1\u00a0$2')), size = 76; g.save(); g.font = `900 ${size}px 'Inter Display'`; const sp = 40, ws = words.map(s => g.measureText(s).width); const tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  const sc = Math.min(1, 980 / tot) * (1 + .1 * (1 - easeOut((t - w(ch[0]) + .05) / .15))); g.translate(540, 1560); g.scale(sc, sc); let x = -tot / 2; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  ch.forEach((i, j) => { const act = t >= w(i) - .05; g.save(); g.translate(x + ws[j] / 2, 0); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 14; g.shadowOffsetY = 4; g.lineWidth = 18; g.strokeStyle = '#000'; g.strokeText(words[j], 0, 0); g.shadowColor = 'transparent'; g.fillStyle = act ? (SPC[CAP[i].sp] || '#ffd23f') : '#fff'; g.fillText(words[j], 0, 0); g.restore(); x += ws[j] + sp; }); g.restore(); }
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