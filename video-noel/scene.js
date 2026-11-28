// « Ma liste de Noël » (vidéo famille) — rendu déterministe : window.render(t)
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
const grade = new ShaderPass({ uniforms: { tDiffuse: { value: null }, sat: { value: 1.14 }, con: { value: 1.06 }, warm: { value: .03 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float sat, con, warm; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(.299,.587,.114)); vec3 r = mix(vec3(l), c.rgb, sat); r = (r - .5) * con + .5; r += vec3(warm, warm * .4, -warm * .6); gl_FragColor = vec4(clamp(r, 0., 1.), c.a); }' });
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
// VW Polo VI GTI (AW, 2020) noire — modèle 3D procédural
// cotes réelles : L 4,07 m, l 1,75 m, h 1,44 m, empattement 2,55 m, porte-à-faux AR .71 / AV .81
// x = longueur (avant vers +x), y = hauteur, z = largeur (+z = côté droit). Origine : centre au sol.
// Carrosserie = un seul maillage lissé (sections de même topologie) ; vitres, joints, feux, calandre
// sont dessinés au pixel près dans le shader (pas d'escalier, pas de z-fighting).
function buildPolo(THREE, opts = {}) {
  const { RoundedBoxGeometry } = opts;
  const car = new THREE.Group();
  const L = 4.07, X0 = -L / 2;
  const M = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const lerp = (a, b, k) => a + (b - a) * k;
  // interpolation monotone (pas d'oscillation entre les points clés)
  function pchip(P) { const n = P.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
    return (x) => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++;
      const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * P[i + 1][1] + (t3 - t2) * h * m[i + 1]; }; }

  // ---- profils (x local : 0 = pare-chocs AR … L = pare-chocs AV)
  const AX = [.71, .71 + 2.55], RW = .315, RA = .372;
  const top = pchip([[0, .95], [.03, .995], [.08, 1.05], [.14, 1.12], [.26, 1.25], [.40, 1.355], [.55, 1.405], [.9, 1.43], [1.6, 1.44], [2.0, 1.438], [2.2, 1.418], [2.36, 1.36], [2.62, 1.235], [2.9, 1.08], [3.1, .99], [3.25, .955], [3.55, .905], [3.8, .862], [3.92, .83], [3.98, .80], [4.02, .76], [4.05, .70], [4.065, .62], [4.07, .55]]);
  const shoulder = pchip([[0, .935], [.3, .925], [2, .895], [3.3, .875], [3.9, .845], [4.07, .80]]);
  const belt = pchip([[0, .99], [.5, 1.03], [.85, 1.03], [1.1, 1.004], [2.0, .987], [3.1, .965], [3.5, .96]]);
  const halfW = pchip([[0, .55], [.02, .70], [.06, .79], [.12, .84], [.25, .868], [.4, .875], [3.4, .876], [3.6, .868], [3.75, .845], [3.88, .80], [3.97, .73], [4.03, .63], [4.06, .5], [4.07, .36]]);
  const roofW = pchip([[0, .5], [.4, .585], [1.0, .615], [2.0, .615], [2.4, .595], [3.1, .54]]);
  const frontB = pchip([[3.85, 0], [3.95, .03], [4.02, .08], [4.055, .16], [4.07, .25]]);
  function bottom(x) { let b = .2 + .11 * (1 - sstep(0, .42, x)) + (x > 3.85 ? frontB(x) : 0);
    for (const ax of AX) { const d = Math.abs(x - ax); if (d < RA) b = Math.max(b, RW + Math.sqrt(RA * RA - d * d)); } return b; }
  function half(x) { // demi-section : du bas (axe) jusqu'au toit (axe), 10 points de contrôle
    const w = halfW(x), b = bottom(x), T = top(x), be = belt(x), sh = Math.min(shoulder(x), T - .05);
    const g = sstep(.03, .2, T - be), Wt = lerp(w * .6, roofW(x), g);
    const Yb = lerp(Math.min(sh + .05, T - .02), be + .01, g), Yt = T - lerp(.015, .065, g);
    return [[0, b], [w - .1, b], [w - .05, b + .05], [w - .022, lerp(b, sh, .4)], [w, sh - .02], [w - .02, sh + .012],
      [lerp(w - .11, w - .10, g), Yb], [Wt, Yt], [lerp(w * .3, Wt * .78, g), T - lerp(.004, .014, g)], [0, T]]; }
  const NSEG = 9;
  function cat(P, t) { const i = Math.min(NSEG - 1, Math.floor(t)), f = t - i; const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(NSEG, i + 2)];
    const cr = (a, b, c, d) => .5 * ((2 * b) + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (-a + 3 * b - 3 * c + d) * f * f * f);
    return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]; }

  // ---- matériau carrosserie : peinture noire métallisée + vitres/joints/feux/calandre dans le shader
  const body = new THREE.MeshPhysicalMaterial({ color: '#030305', metalness: .15, roughness: .5, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.25, side: THREE.DoubleSide });
  const glowU = { value: 1 };
  body.onBeforeCompile = (sh) => {
    sh.uniforms.uGlow = glowU;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aT; varying float vT; varying vec3 vLoc;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvT = aT; vLoc = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying float vT; varying vec3 vLoc; uniform float uGlow;
float aaw(float v){ return fwidth(v) * .75 + 1e-5; }
float over(float v, float a){ float w = aaw(v); return smoothstep(a - w, a + w, v); }
float band(float v, float a, float b){ return over(v, a) * (1. - over(v, b)); }
float lineA(float v, float hw){ float w = aaw(v); return 1. - smoothstep(hw - w, hw + w, abs(v)); }
float hexd(vec2 p){ vec2 r = vec2(1., 1.732), h = r * .5; vec2 a = mod(p, r) - h, b = mod(p - h, r) - h; vec2 g = dot(a, a) < dot(b, b) ? a : b; vec2 q = abs(g); return max(dot(q, vec2(.5, .866)), q.x); }
`).replace('#include <color_fragment>', `#include <color_fragment>
float x = vLoc.x - (${X0.toFixed(4)}), y = vLoc.y, az = abs(vLoc.z), t = vT;
vec3 C = diffuseColor.rgb; float Rg = roughness, Mt = metalness, CC = 1.; vec3 E = vec3(0.);
// vitres latérales (entre ceinture et toit), montant B noir laqué
float sideG = band(t, 6.05, 6.95);
float xA = 3.06 - (y - .97) * 1.95;
float dlo = sideG * over(x, .80 + (y - 1.03) * 1.0) * (1. - over(x, xA - .055));
float bpil = dlo * band(x, 1.965, 2.05);
float ws = over(t, 7.32) * band(x, 2.255, 3.075);
float rg = over(t, 7.3) * band(x, .115, .43);
float glassM = max(dlo, max(ws, rg));
C = mix(C, vec3(.004, .005, .007), glassM); Rg = mix(Rg, .025, glassM); Mt = mix(Mt, 0., glassM); CC = mix(CC, .3, glassM);
C = mix(C, vec3(.002), bpil); Rg = mix(Rg, .1, bpil);
// sérigraphie noire mate autour du pare-brise / lunette
float frit = ws * (1. - band(x, 2.29, 3.0)) + rg * (1. - band(x, .14, .41));
C = mix(C, vec3(.003), frit); Rg = mix(Rg, .6, frit);
float cowl = over(t, 7.) * band(x, 3.075, 3.12); C = mix(C, vec3(.01), cowl); Rg = mix(Rg, .7, cowl);
// joints de portes / capot
float side = band(t, 1.3, 6.02);
float gap = side * max(max(lineA(x - (2.88 + (y - .2) * .28), .0028), lineA(x - (1.995 - (y - .6) * .02), .0028) * over(y, .26)),
  lineA(x - (1.09 - (y - .65) * .3), .0028) * over(y, .62));
gap = max(gap, side * lineA(y - .262, .0025) * band(x, 1.1, 2.88));
gap = max(gap, band(t, 5.6, 6.6) * over(x, 3.13) * lineA(t - 6.08, .025));
gap = max(gap, over(t, 3.5) * over(x, 3.86) * lineA(y - .832, .0028));
C = mix(C, vec3(0.), gap); Rg = mix(Rg, 1., gap); CC = mix(CC, 0., gap);
// --- face avant (zone du nez au-dessus du bouclier)
float nose = over(x, 3.86) * (t < 0. ? 1. : 1.);
float hlIn = .335, hlOut = .80;
float hl = nose * band(az, hlIn, hlOut) * band(y, .708 + (az - hlIn) * .07, .826 - (az - hlIn) * .015);
float grl = nose * (1. - over(az, hlIn - .008)) * band(y, .712, .80);
float strip = nose * band(y, .698, .709) * (1. - over(az, .62));
vec2 hp = vec2(vLoc.z, y) / .016; float hx = hexd(hp); float honey = smoothstep(.36, .41, hx);
C = mix(C, mix(vec3(.0), vec3(.03), honey), grl); Rg = mix(Rg, mix(.9, .25, honey), grl); Mt = mix(Mt, 0., grl);
// phare : verre fumé, réflecteur chromé, projecteur, LED de jour en bas
float proj = 1. - smoothstep(.028, .031, length(vec2(az - .47, y - .765)));
float drl = hl * lineA(y - (.722 + (az - hlIn) * .07), .0035) * over(az, .38);
float hlFrame = hl * (1. - band(az, hlIn + .015, hlOut - .02) * band(y, .714 + (az - hlIn) * .07, .818 - (az - hlIn) * .015));
C = mix(C, vec3(.14, .145, .155), hl); Rg = mix(Rg, .18, hl); Mt = mix(Mt, 1., hl); C = mix(C, vec3(.01), hlFrame); Mt = mix(Mt, 0., hlFrame);
C = mix(C, vec3(.55, .57, .6), hl * proj); Mt = mix(Mt, 1., hl * proj); Rg = mix(Rg, .12, hl * proj);
E += vec3(1., .97, .92) * drl * 2.2 * uGlow + vec3(.5, .52, .55) * hl * (uGlow - 1.) * .25;
C = mix(C, vec3(.52, .02, .03), strip); Rg = mix(Rg, .3, strip); E += vec3(.25, 0., .01) * strip;
// --- bouclier avant (face plane x = L)
float fr = over(x, 3.9) * (1. - over(y, .62));
float intake = fr * band(y, .27, .5) * (1. - over(az, .47 - (y - .27) * .2));
float vent = fr * band(y, .28, .52) * band(az, .56 + (y - .28) * .05, .77);
float lipM = fr * (1. - over(y, .262));
float hz = max(intake, vent);
C = mix(C, mix(vec3(0.), vec3(.03), honey), hz); Rg = mix(Rg, mix(.9, .25, honey), hz); Mt = mix(Mt, 0., hz);
C = mix(C, vec3(.004), lipM); Rg = mix(Rg, .12, lipM);
// --- arrière : feux (enveloppants), catadioptres, diffuseur
float rearF = 1. - over(x, .075);
float tlS = band(t, 2.8, 6.04) * (1. - over(x, .19 - (y - .845) * .45)) * band(y, .845, .995);
float tlR = rearF * band(y, .845, .995) * over(az, .38 + (.995 - y) * .45);
float tl = max(tlS, tlR);
float led = tl * max(lineA(y - .972, .004), lineA(y - .872 - max(0., .6 - az) * .1, .003));
C = mix(C, vec3(.28, .01, .02), tl); Rg = mix(Rg, .04, tl); Mt = mix(Mt, 0., tl);
E += vec3(.9, .02, .03) * led * 1.6 + vec3(.05, 0., 0.) * tl;
float diff = rearF * (1. - over(y, .36));
C = mix(C, mix(vec3(.0), vec3(.025), honey), diff); Rg = mix(Rg, .3, diff);
float refR = rearF * band(y, .43, .45) * band(az, .6, .74); C = mix(C, vec3(.25, 0., .01), refR); Rg = mix(Rg, .2, refR);
diffuseColor.rgb = C;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = Rg;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = Mt;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += E;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat *= CC;');
  };

  // ---- loft : sections espacées finement aux extrémités
  const xs = []; { let x = 0; while (x < L) { xs.push(x); x += (x < .2 || x > 3.8) ? .004 : .01; } xs.push(L); }
  const NS = 72; const tv = []; for (let k = 0; k < NS; k++) tv.push(k / (NS - 1) * NSEG);
  const ringT = tv.slice().reverse().concat(tv.slice(1)); const RING = ringT.length;
  const pos = [], aT = [], idx = [];
  for (const x of xs) { const P = half(x); const hs = tv.map((t) => cat(P, t));
    const ring = hs.slice().reverse().map(([z, y]) => [-z, y]).concat(hs.slice(1));
    ring.forEach(([z, y], j) => { pos.push(x + X0, y, z); aT.push(ringT[j]); }); }
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < RING - 1; j++) { const a = i * RING + j, b = a + RING; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  // bouchons AR / AV (faces planes) triangulés à partir du contour
  for (const [x, flip] of [[0, false], [L, true]]) { const P = half(x); const hs = tv.map((t) => cat(P, t)); const ring = hs.slice().reverse().map(([z, y]) => [-z, y]).concat(hs.slice(1, -1));
    const shp = new THREE.Shape(ring.map(([z, y]) => new THREE.Vector2(z, y))); const sg = new THREE.ShapeGeometry(shp, 1);
    const p = sg.attributes.position, base = pos.length / 3; for (let k = 0; k < p.count; k++) { pos.push(x + X0, p.getY(k), p.getX(k)); aT.push(-1); }
    const ix = sg.index.array; for (let k = 0; k < ix.length; k += 3) flip ? idx.push(base + ix[k], base + ix[k + 1], base + ix[k + 2]) : idx.push(base + ix[k], base + ix[k + 2], base + ix[k + 1]); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1)); bg.setIndex(idx); bg.computeVertexNormals();
  car.add(M(new THREE.Mesh(bg, body)));
  // point de surface (pour poser les pièces) : x local, paramètre de section t
  const surf = (x, t) => cat(half(x), t);

  // ---- matériaux des pièces
  const gloss = new THREE.MeshPhysicalMaterial({ color: '#050608', roughness: .12, metalness: .2, clearcoat: 1, clearcoatRoughness: .03 });
  const paintP = new THREE.MeshPhysicalMaterial({ color: '#030305', metalness: .15, roughness: .5, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.25 });
  const chrome = new THREE.MeshStandardMaterial({ color: '#dfe3e8', metalness: 1, roughness: .1 });
  const black = new THREE.MeshStandardMaterial({ color: '#0b0b0d', roughness: .75 });
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

  // ---- roues 18" (5 doubles branches gris foncé diamantées) + étriers rouges + passages
  const tireM = new THREE.MeshStandardMaterial({ color: '#121214', roughness: .9 });
  const rimM = new THREE.MeshPhysicalMaterial({ color: '#2e3136', metalness: .8, roughness: .3, clearcoat: .7 });
  const machM = new THREE.MeshStandardMaterial({ color: '#c9cdd3', metalness: 1, roughness: .18 });
  function wheel() { const g = new THREE.Group(); const R = RW, Wd = .225, RR = .232;
    const prof = [[RR - .01, -Wd / 2], [RR + .01, -Wd / 2 - .005], [R - .03, -Wd / 2 - .008], [R - .005, -Wd / 2 + .02], [R, 0], [R - .005, Wd / 2 - .02], [R - .03, Wd / 2 + .008], [RR + .012, Wd / 2 + .006], [RR, Wd / 2]];
    const tire = M(new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, z)), 64), tireM)); tire.rotation.x = Math.PI / 2; g.add(tire);
    const barrel = M(new THREE.Mesh(new THREE.CylinderGeometry(RR, RR, Wd * .95, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#1a1b1e', metalness: .6, roughness: .5, side: THREE.DoubleSide }))); barrel.rotation.x = Math.PI / 2; g.add(barrel);
    const lip = M(new THREE.Mesh(new THREE.TorusGeometry(RR - .004, .009, 8, 64), machM)); lip.position.z = Wd * .47; g.add(lip);
    for (let i = 0; i < 5; i++) for (const sgn of [-1, 1]) { const a = i / 5 * Math.PI * 2 + sgn * .17;
      const sp = new THREE.Group(); sp.rotation.z = -a; sp.position.z = Wd * .42; g.add(sp);
      const arm = M(new THREE.Mesh(new THREE.BoxGeometry(.032, .17, .03), rimM)); arm.position.y = .135; arm.rotation.z = sgn * .16; arm.rotation.y = sgn * .25; sp.add(arm);
      const face = M(new THREE.Mesh(new THREE.BoxGeometry(.014, .165, .004), machM)); face.position.set(-sgn * .004, .135, .017); face.rotation.z = sgn * .16; sp.add(face); }
    const hub = M(new THREE.Mesh(new THREE.CylinderGeometry(.062, .075, .05, 32), rimM)); hub.rotation.x = Math.PI / 2; hub.position.z = Wd * .43; g.add(hub);
    const cap = M(new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .012, 32), new THREE.MeshStandardMaterial({ color: '#0d0e10', metalness: .5, roughness: .3 }))); cap.rotation.x = Math.PI / 2; cap.position.z = Wd * .49; g.add(cap);
    const logo = M(new THREE.Mesh(new THREE.TorusGeometry(.03, .0035, 6, 32), chrome)); logo.position.z = Wd * .5; g.add(logo);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + Math.PI / 5; const nut = M(new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .02, 6), chrome)); nut.rotation.x = Math.PI / 2; nut.position.set(Math.sin(a) * .05, Math.cos(a) * .05, Wd * .46); g.add(nut); }
    const disc = M(new THREE.Mesh(new THREE.CylinderGeometry(.165, .165, .022, 48), new THREE.MeshStandardMaterial({ color: '#80848a', metalness: .9, roughness: .45 }))); disc.rotation.x = Math.PI / 2; disc.position.z = Wd * .15; g.add(disc);
    return g; }
  const calM = new THREE.MeshPhysicalMaterial({ color: '#c8101c', roughness: .35, clearcoat: .8 });
  const WHEELS = [];
  for (const [ai, ax] of AX.entries()) for (const s of [-1, 1]) { const x = ax + X0;
    const wh = wheel(); wh.position.set(x, RW, s * .748); if (s < 0) wh.rotation.y = Math.PI; car.add(wh); WHEELS.push(wh);
    // étrier fixe (ne tourne pas avec la roue)
    const cal = M(new THREE.Mesh(RoundedBoxGeometry ? new RoundedBoxGeometry(.09, .15, .065, 2, .015) : new THREE.BoxGeometry(.09, .15, .065), calM));
    cal.position.set(x + (ai ? -.11 : .11), RW + .07, s * .685); cal.rotation.z = ai ? .55 : -.55; car.add(cal);
    const liner = M(new THREE.Mesh(new THREE.CylinderGeometry(RA - .004, RA - .004, .34, 48, 1, true, Math.PI - 1.5, 3.0), new THREE.MeshStandardMaterial({ color: '#050506', roughness: 1, side: THREE.DoubleSide })));
    liner.rotation.x = Math.PI / 2; liner.position.set(x, RW, s * .72); car.add(liner);
    const back = new THREE.Mesh(new THREE.CircleGeometry(RA, 40, 0, Math.PI), new THREE.MeshStandardMaterial({ color: '#050506', roughness: 1, side: THREE.DoubleSide })); back.position.set(x, RW, s * .55); car.add(back);
    const back2 = new THREE.Mesh(new THREE.PlaneGeometry(2 * RA, RW - .12), back.material); back2.position.set(x, (RW + .12) / 2, s * .55); car.add(back2); }

  // ---- logos
  // logo VW (dessin plat 2019) : anneau + V + W aux traits parallèles, découpés dans le cercle
  const vwTex = tex(1024, 1024, (c, W) => { const k = W / 2; c.translate(k, k); c.scale(k, -k);
    c.fillStyle = '#07080b'; c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#eef1f4'; c.lineWidth = .085; c.beginPath(); c.arc(0, 0, .955, 0, Math.PI * 2); c.stroke();
    c.save(); c.beginPath(); c.arc(0, 0, .875, 0, Math.PI * 2); c.clip();
    c.lineWidth = .135; c.lineJoin = 'miter'; c.miterLimit = 10; c.lineCap = 'butt'; const s = .42;
    c.beginPath(); c.moveTo(-1.1 * s - .02, 1.2); c.lineTo(0, .1); c.lineTo(1.1 * s + .02, 1.2); c.stroke();
    const yb = -.79, xb = (.12 + .79) * s * .78; c.beginPath(); c.moveTo(-xb - 1.6 * s, yb + 1.6); c.lineTo(-xb, yb); c.lineTo(0, -.13); c.lineTo(xb, yb); c.lineTo(xb + 1.6 * s, yb + 1.6); c.stroke();
    c.restore(); });
  function vwLogo(r) { const g = new THREE.Group();
    const face = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshPhysicalMaterial({ map: vwTex, metalness: .55, roughness: .16, clearcoat: 1 })); g.add(face);
    const rim = M(new THREE.Mesh(new THREE.TorusGeometry(r * .995, r * .03, 8, 64), chrome)); g.add(rim); return g; }
  // sigle GTI : lettres dessinées au trait (rouge, liseré chrome), en italique
  const gtiTex = tex(512, 160, (c) => { c.setTransform(1, 0, -.22, 1, 30, 0);
    const path = () => { c.beginPath(); c.moveTo(178, 50); c.lineTo(178, 42); c.quadraticCurveTo(178, 28, 160, 28); c.lineTo(108, 28); c.quadraticCurveTo(88, 28, 88, 48); c.lineTo(88, 112); c.quadraticCurveTo(88, 132, 108, 132); c.lineTo(160, 132); c.quadraticCurveTo(178, 132, 178, 116); c.lineTo(178, 84); c.lineTo(138, 84);
      c.moveTo(212, 28); c.lineTo(322, 28); c.moveTo(267, 28); c.lineTo(267, 134); c.moveTo(366, 28); c.lineTo(366, 134); };
    c.lineCap = 'butt'; c.lineJoin = 'round'; path(); c.strokeStyle = '#dfe3e8'; c.lineWidth = 34; c.stroke(); path(); c.strokeStyle = '#d0101b'; c.lineWidth = 20; c.stroke(); });
  const badge = (w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: gtiTex, transparent: true, metalness: .3, roughness: .3, alphaTest: .05 }));
  // logo VW avant : posé sur le nez incliné
  { let a = 3.9, b = L; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; top(m) > .758 ? a = m : b = m; } const xn = a, sl = (top(xn + .002) - top(xn - .002)) / .004;
    const hold = new THREE.Group(); hold.position.set(xn + X0 + .012, .758, 0); car.add(hold);
    const n = new THREE.Vector2(-sl, 1).normalize(); hold.rotation.z = Math.atan2(n.y, n.x);
    const lg = vwLogo(.068); lg.rotation.y = Math.PI / 2; hold.add(lg);
    const gb = badge(.15, .047); gb.rotation.y = Math.PI / 2; gb.position.set(.003, -.008, .2); hold.add(gb); }
  // logo VW arrière + GTI sous le feu gauche
  const vwR = vwLogo(.072); vwR.position.set(X0 - .004, .9, 0); vwR.rotation.y = -Math.PI / 2; car.add(vwR);
  const gR = badge(.15, .047); gR.position.set(X0 - .003, .815, -.5); gR.rotation.y = -Math.PI / 2; car.add(gR);

  // ---- becquet de toit + 3e feu stop, essuie-glace, antenne requin
  { const sp = new THREE.Shape(); sp.moveTo(.50, 1.428); sp.lineTo(.36, 1.418); sp.lineTo(.17, 1.37); sp.lineTo(.155, 1.345); sp.lineTo(.2, 1.343); sp.lineTo(.40, 1.392); sp.closePath();
    const g = new THREE.ExtrudeGeometry(sp, { depth: 1.12, bevelEnabled: true, bevelSize: .012, bevelThickness: .03, bevelSegments: 3, curveSegments: 4 }); g.translate(X0, 0, -.56);
    car.add(M(new THREE.Mesh(g, paintP)));
    const b3 = new THREE.Mesh(new THREE.BoxGeometry(.006, .012, .34), new THREE.MeshBasicMaterial({ color: '#ff1a28' })); b3.position.set(X0 + .155, 1.352, 0); b3.rotation.z = -.4; car.add(b3);
    const wa = M(new THREE.Mesh(new THREE.BoxGeometry(.016, .014, .5), black)); wa.position.set(X0 + .2, top(.2) + .012, .08); wa.rotation.set(-.1, 0, .72); car.add(wa);
    const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(.16, 0); fin.quadraticCurveTo(.05, .02, .02, .06); fin.closePath();
    const fg = new THREE.ExtrudeGeometry(fin, { depth: .04, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }); fg.translate(0, 0, -.02);
    const fm = M(new THREE.Mesh(fg, paintP)); fm.position.set(X0 + .55, top(.6) - .003, 0); car.add(fm); }

  // ---- rétroviseurs (sur la porte), poignées
  for (const s of [-1, 1]) { const xm = 2.97, [zb] = surf(xm, 6.1); const m = new THREE.Group(); m.position.set(xm + X0, 1.02, s * zb); car.add(m);
    const arm = M(new THREE.Mesh(new THREE.BoxGeometry(.09, .035, .1), gloss)); arm.position.set(0, -.01, s * .045); m.add(arm);
    const capG = RoundedBoxGeometry ? new RoundedBoxGeometry(.12, .115, .225, 4, .045) : new THREE.BoxGeometry(.12, .115, .225);
    const cap = M(new THREE.Mesh(capG, paintP)); cap.position.set(-.01, .035, s * .15); cap.rotation.y = s * .1; m.add(cap);
    const mg = new THREE.Mesh(new THREE.PlaneGeometry(.19, .09), new THREE.MeshStandardMaterial({ color: '#30343a', metalness: 1, roughness: .05 })); mg.position.set(-.072, .035, s * .15); mg.rotation.y = -Math.PI / 2 + s * .1; m.add(mg);
    for (const xd of [2.28, 1.27]) { const [zh] = surf(xd, 4.6); const h = M(new THREE.Mesh(RoundedBoxGeometry ? new RoundedBoxGeometry(.17, .03, .03, 2, .012) : new THREE.BoxGeometry(.17, .03, .03), paintP)); h.position.set(xd + X0, .905, s * (zh + .004)); car.add(h); } }

  // ---- échappements doubles à gauche (z < 0)
  const exM = new THREE.MeshStandardMaterial({ color: '#c3c7cc', metalness: 1, roughness: .16, side: THREE.DoubleSide });
  for (const dz of [-.47, -.585]) { const ex = M(new THREE.Mesh(new THREE.CylinderGeometry(.043, .043, .12, 32, 1, true), exM)); ex.rotation.z = Math.PI / 2; ex.position.set(X0 + .02, .285, dz); car.add(ex);
    const rim = M(new THREE.Mesh(new THREE.TorusGeometry(.043, .004, 8, 32), exM)); rim.rotation.y = Math.PI / 2; rim.position.set(X0 - .04, .285, dz); car.add(rim);
    const inn = new THREE.Mesh(new THREE.CircleGeometry(.04, 24), new THREE.MeshBasicMaterial({ color: '#020202' })); inn.position.set(X0 - .01, .285, dz); inn.rotation.y = -Math.PI / 2; car.add(inn); }

  car.userData = { WHEELS, length: L, X0, glow: glowU };
  return car;
}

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

// ================================================================ « MA LISTE DE NOËL » — décors, accessoires, chronologie, plans
const ROOMENV = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
const K = 1.53;   // échelle voiture (m -> unités perso)
// ---------------------------------------------------------------- personnages
const moi = makeMoi(false);
const hote = makeChar2({ shirt: '#b3122a', pants: '#1a1a22', hair: '#5e4028', hairStyle: 'fringe', iris: '#3f9a4e', skin: '#f0c9a8', fh: '#7a5236', shoe: '#111', extras: (root) => {
  const shirt_ = box(.9, 1.9, .1, mat('#f4f4f4'), .03); shirt_.position.set(0, 3, .5); root.add(shirt_);
  for (const s of [-1, 1]) { const lap = box(.62, 1.98, .14, mat('#9c0f24', { roughness: .45 }), .05); lap.position.set(s * .72, 3, .5); lap.rotation.z = s * .05; root.add(lap); }
  const bow = new THREE.Group(); bow.position.set(0, 3.82, .6); root.add(bow); for (const s of [-1, 1]) { const w_ = box(.34, .26, .1, mat('#111', { roughness: .3 }), .06); w_.position.x = s * .2; w_.rotation.z = s * .25; bow.add(w_); } bow.add(box(.12, .14, .12, mat('#111'), .03));
  const mic = new THREE.Group(); mic.position.set(-.72, 3.5, .62); root.add(mic); const mh = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), mat('#222')); mic.add(mh);
} });
const AMIS = [['#3aa889', '#2a2a3a', '#2a1a10', 'short', '#c9906a'], ['#f0b429', '#2d3a5a', '#6b3a2a', 'pony', '#ffe2c8', true], ['#7a5bd6', '#2a2a3a', '#151515', 'curly', '#9a6440']].map(([sh, pa, ha, hs, sk, la]) => makeChar2({ shirt: sh, pants: pa, hair: ha, hairStyle: hs, skin: sk, lashes: !!la, iris: '#4a3020' }));
[moi, hote, ...AMIS].forEach(c => { c.userData.badge.visible = false; });
// poses supplémentaires
function pose3(ch, kind, t) {
  const custom = ['kneel', 'show', 'pat', 'host', 'drum', 'suitcase', 'nozzle', 'wave', 'buzz', 'sitPhone', 'sitWrite', 'shrug', 'photo', 'catch'];
  if (!custom.includes(kind)) return pose2(ch, kind, t);
  pose2(ch, 'idle', t); const { legs, arms, elbows, hands, head, root } = ch.userData; const SC = root.scale.y; const s = Math.sin(t * 7);
  switch (kind) {
    case 'kneel': legs[0].rotation.x = -1.5; legs[1].rotation.x = .15; root.position.y = -1.0 * SC; arms[1].rotation.set(-1.25 + Math.sin(t * 9) * .18, 0, -.1); elbows[1].rotation.x = -.5; arms[0].rotation.set(-.9, 0, .2); elbows[0].rotation.x = -.6; head.rotation.x = .25; break;
    case 'show': arms[1].rotation.set(-1.75, 0, -.25); elbows[1].rotation.x = -1.0; head.rotation.set(-.05, -.15, 0); arms[0].rotation.z = -.15; break;
    case 'pat': arms[1].rotation.set(-1.05, 0, -.1); elbows[1].rotation.x = -.35 - Math.max(0, Math.sin(t * 11)) * .35; head.rotation.x = .2; break;
    case 'host': arms[1].rotation.set(-.5, 0, .95 + Math.sin(t * 3) * .1); elbows[1].rotation.x = -.4; arms[0].rotation.set(-1.1, 0, .25); elbows[0].rotation.x = -1.5; break;
    case 'drum': arms[0].rotation.set(-.9 - Math.max(0, s) * .5, 0, .2); arms[1].rotation.set(-.9 - Math.max(0, -s) * .5, 0, -.2); elbows[0].rotation.x = -.6; elbows[1].rotation.x = -.6; head.rotation.x = .15; break;
    case 'buzz': arms[1].rotation.set(-1.2 - Math.max(0, Math.sin(t * 14)) * .35, 0, -.1); elbows[1].rotation.x = -.5; head.rotation.x = .1; break;
    case 'suitcase': legs[0].rotation.x = s * .5; legs[1].rotation.x = -s * .5; arms[0].rotation.x = -s * .45; elbows[0].rotation.x = -.3; arms[1].rotation.set(0, 0, .12); root.position.y = Math.abs(Math.cos(t * 7)) * .1 * SC; break;
    case 'nozzle': arms[1].rotation.set(-1.15, 0, .15); elbows[1].rotation.x = -.35; arms[0].rotation.z = -.1; break;
    case 'wave': arms[1].rotation.set(0, 0, 2.6 + Math.sin(t * 9) * .35); elbows[1].rotation.z = .3; break;
    case 'sitPhone': legs[0].rotation.x = -1.5; legs[1].rotation.x = -1.5; root.position.y = -1.45 * SC; arms[1].rotation.set(-.75, 0, -.2); elbows[1].rotation.x = -1.5; arms[0].rotation.set(-.5, 0, .25); elbows[0].rotation.x = -1.2; head.rotation.x = .38; break;
    case 'sitWrite': legs[0].rotation.x = -1.5; legs[1].rotation.x = -1.5; root.position.y = -1.45 * SC; arms[1].rotation.set(-1.0 + Math.sin(t * 13) * .05, 0, -.1); elbows[1].rotation.x = -.7; arms[0].rotation.set(-.9, 0, .2); elbows[0].rotation.x = -.8; head.rotation.x = .4; break;
    case 'shrug': { const q = Math.min(1, Math.abs(Math.sin(t * 2.2)) * 1.6); arms[0].rotation.set(-.3, 0, -.9 * q); arms[1].rotation.set(-.3, 0, .9 * q); elbows[0].rotation.x = -1.2; elbows[1].rotation.x = -1.2; head.rotation.z = .15 * q; break; }
    case 'photo': arms[0].rotation.set(-1.55, 0, .35); elbows[0].rotation.x = -.6; arms[1].rotation.set(-1.55, 0, -.35); elbows[1].rotation.x = -.6; head.rotation.x = -.05; break;
    case 'catch': arms[0].rotation.set(-1.3, 0, .3); elbows[0].rotation.x = -.5; arms[1].rotation.set(-1.3, 0, -.3); elbows[1].rotation.x = -.5; head.rotation.x = -.35; root.position.y = Math.abs(Math.sin(t * 6)) * .25 * SC; break;
  }
}

// ---------------------------------------------------------------- accessoires
const billTex = canvasTex(256, 132, (c) => { const gr = c.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#f2a65a'); gr.addColorStop(1, '#e98a3c'); c.fillStyle = gr; c.fillRect(0, 0, 256, 132); c.strokeStyle = '#fff3e0'; c.lineWidth = 6; c.strokeRect(8, 8, 240, 116);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(190, 66, 40, 0, 7); c.fill(); c.fillStyle = '#7a3a10'; c.font = "900 64px 'Inter Display'"; c.fillText('50', 22, 86); c.font = "900 30px 'Inter Display'"; c.fillText('€', 104, 84); c.fillStyle = '#5a2a08'; c.font = "800 16px 'Inter Display'"; c.fillText('EURO', 24, 114); });
const billMat = new THREE.MeshStandardMaterial({ map: billTex, side: THREE.DoubleSide, roughness: .7 });
const billGeo = new THREE.PlaneGeometry(1.1, .57);
function billMesh() { const m = new THREE.Mesh(billGeo, billMat); m.castShadow = true; return m; }
function rainBills(n, seed) { const im = new THREE.InstancedMesh(billGeo, billMat, n); im.frustumCulled = false; im.userData.seeds = []; const r = rng(seed); for (let i = 0; i < n; i++) im.userData.seeds.push([r(), r(), r(), r(), r()]); scene.add(im); im.visible = false; return im; }
const DM = new THREE.Object3D();
function animRain(im, t0, t, c, sx, sz, top, speed = 3.2, floor = 0) { im.visible = true; im.userData.seeds.forEach((s, i) => { const tt = t - t0 - s[3] * 1.2; const y = top - Math.max(0, tt) * speed * (.8 + s[4] * .5);
    DM.position.set(c.x + (s[0] - .5) * sx + Math.sin(tt * 2 + i) * .6, Math.max(floor + .06, y), c.z + (s[1] - .5) * sz); DM.rotation.set(tt * 3 * (s[2] - .5) + (y <= floor + .03 ? -Math.PI / 2 : 0), tt * 2 + i, Math.sin(tt * 4 + i) * .8);
    if (y <= floor + .07) { DM.rotation.set(-Math.PI / 2, 0, i); DM.position.y = floor + .06 + (i % 7) * .004; } DM.scale.setScalar(tt < -0 ? 0 : 1); DM.updateMatrix(); im.setMatrixAt(i, DM.matrix); }); im.instanceMatrix.needsUpdate = true; }
const confGeo = new THREE.PlaneGeometry(.18, .26);
function confetti(n, seed) { const im = new THREE.InstancedMesh(confGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), n); im.frustumCulled = false; const r = rng(seed); const pal = ['#ffd23f', '#e8333a', '#2fbf71', '#3a8dff', '#ffffff', '#ff6fa8'];
  im.userData.seeds = []; for (let i = 0; i < n; i++) { im.userData.seeds.push([r(), r(), r(), r()]); im.setColorAt(i, new THREE.Color(pal[i % pal.length])); } scene.add(im); im.visible = false; return im; }
function animConf(im, t0, t, c, sx, top, sz = 6) { im.visible = true; im.userData.seeds.forEach((s, i) => { const tt = Math.max(0, t - t0 - s[3] * .4); DM.position.set(c.x + (s[0] - .5) * sx + Math.sin(tt * 3 + i) * .4, top - tt * (1.6 + s[2] * 1.5) + Math.max(0, 1 - tt * 3) * 2 * s[1], c.z + (s[1] - .5) * sz);
    DM.rotation.set(tt * 6 * s[2], tt * 5 * s[0], i); DM.scale.setScalar(1); DM.updateMatrix(); im.setMatrixAt(i, DM.matrix); }); im.instanceMatrix.needsUpdate = true; }
const snowIm = new THREE.InstancedMesh(new THREE.SphereGeometry(.06, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 260); snowIm.frustumCulled = false; scene.add(snowIm); snowIm.visible = false; const snowSeeds = []; { const r = rng(77); for (let i = 0; i < 260; i++) snowSeeds.push([r(), r(), r()]); }
function animSnow(t, c, sx, h, sz) { snowIm.visible = true; snowSeeds.forEach((s, i) => { DM.position.set(c.x + (s[0] - .5) * sx + Math.sin(t + i) * .3, c.y + h - ((t * (.6 + s[2] * .5) + s[1] * h) % h), c.z + (s[2] - .5) * sz); DM.rotation.set(0, 0, 0); DM.scale.setScalar(1); DM.updateMatrix(); snowIm.setMatrixAt(i, DM.matrix); }); snowIm.instanceMatrix.needsUpdate = true; }
function sparkPlug() { const g_ = new THREE.Group(); const cer = new THREE.Mesh(new THREE.CylinderGeometry(.07, .08, .42, 16), mat('#f4f1ea', { roughness: .3 })); cer.position.y = .25; g_.add(cer); const hex = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .14, 6), mat('#c9ccd1', { metalness: .9, roughness: .25 })); g_.add(hex);
  const th = new THREE.Mesh(new THREE.CylinderGeometry(.075, .075, .24, 16), mat('#9aa0a6', { metalness: .9, roughness: .4 })); th.position.y = -.18; g_.add(th); const tip = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .1, 8), mat('#d8d8d8', { metalness: .9 })); tip.position.y = .5; g_.add(tip); g_.scale.setScalar(1.6); return g_; }
function coil() { const g_ = new THREE.Group(); const head_ = box(.42, .22, .3, mat('#141416', { roughness: .45 }), .05); head_.position.y = .25; g_.add(head_); const plug = box(.16, .14, .2, mat('#2a2a2e'), .03); plug.position.set(.2, .32, 0); g_.add(plug);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .7, 16), mat('#1c1c1f', { roughness: .5 })); tube.position.y = -.18; g_.add(tube); const boot = new THREE.Mesh(new THREE.CylinderGeometry(.06, .05, .16, 12), mat('#7a1a1a')); boot.position.y = -.6; g_.add(boot); g_.scale.setScalar(1.4); return g_; }
function oilJug() { const g_ = new THREE.Group(); const b = box(.55, .75, .3, mat('#f2c230', { roughness: .4 }), .08); g_.add(b); const lab = box(.5, .32, .02, mat('#111')); lab.position.set(0, -.05, .16); g_.add(lab); const cap_ = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .1, 12), mat('#111')); cap_.position.set(.15, .42, 0); g_.add(cap_); return g_; }
function remoteMesh() { const g_ = box(.22, .7, .1, mat('#222', { roughness: .4 }), .04); const b = box(.08, .08, .04, mat('#e33')); b.position.set(0, .22, .06); g_.add(b); return g_; }
function suitcaseMesh() { const g_ = new THREE.Group(); g_.add(box(1.0, 1.3, .5, mat('#2f6fd6', { roughness: .4 }), .12)); const hdl = box(.4, .08, .08, mat('#111')); hdl.position.y = .7; g_.add(hdl); for (const s of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .08, 12), mat('#111')); wh.rotation.x = Math.PI / 2; wh.position.set(s * .38, -.68, 0); g_.add(wh); } const st = box(.5, .3, .02, mat('#ffd23f')); st.position.set(.1, .1, .26); st.rotation.z = .2; g_.add(st); return g_; }
const phoneScr = canvasTex(256, 512, () => {}); let phoneCtx = phoneScr.image.getContext('2d');
function phoneM() { const g_ = new THREE.Group(); g_.add(box(.62, 1.15, .1, mat('#1b1b22', { roughness: .3, metalness: .4 }), .05)); const s_ = new THREE.Mesh(new THREE.PlaneGeometry(.54, 1.05), new THREE.MeshBasicMaterial({ map: phoneScr, toneMapped: false })); s_.position.z = .056; g_.add(s_); return g_; }
const moiPhone = attach(moi, 1, phoneM(), -.45, .5, -1.2);
const moiRemote = attach(moi, 1, remoteMesh(), -.4, .35, -1.4);
const moiPlug = attach(moi, 1, sparkPlug(), -.5, .3, 0);
const moiCoil = attach(moi, 1, coil(), -.5, .35, 0);
const moiJug = attach(moi, 1, oilJug(), -.65, .35, 0);
const moiCase = attach(moi, 1, suitcaseMesh(), -1.3, .15, 0);
const moiPen = attach(moi, 1, box(.06, .5, .06, mat('#1c4fd6')), -.45, .3, -.9);
const moiNoz = attach(moi, 1, (() => { const g_ = new THREE.Group(); const h = box(.22, .5, .3, mat('#1d6a3a', { roughness: .4 }), .06); g_.add(h); const sp = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .7, 10), mat('#aaa', { metalness: .8 })); sp.rotation.x = Math.PI / 2; sp.position.set(0, .15, .45); g_.add(sp); return g_; })(), -.4, .3, 0);
function drawPhone(t, n) { const c = phoneCtx; c.fillStyle = '#0f1424'; c.fillRect(0, 0, 256, 512); c.fillStyle = '#fff'; c.font = "800 34px 'Inter Display'"; c.textAlign = 'center'; c.fillText('20:47', 128, 60);
  for (let i = 0; i < n; i++) { const y = 84 + i * 70; c.fillStyle = 'rgba(255,255,255,.92)'; c.beginPath(); c.roundRect(14, y, 228, 62, 14); c.fill(); c.fillStyle = '#2fbf71'; c.beginPath(); c.arc(42, y + 33, 16, 0, 7); c.fill(); c.fillStyle = '#111'; c.textAlign = 'left'; c.font = "800 17px 'Inter Display'"; c.fillText(['Maman', 'Mamie', 'Morgane', 'Tata', 'Papi', 'Tonton'][i % 6], 66, y + 26); c.font = "600 15px 'Inter Display'"; c.fillText('Tu veux quoi pour Noël ?', 66, y + 48); }
  phoneScr.needsUpdate = true; }

// ---------------------------------------------------------------- 1) CHAMBRE (soir de décembre)
const ROOM = V(1100, 0, 0); const listeTex = canvasTex(512, 640, () => {}); let deskLamp;
{ const r = room('chambre', ROOM.x, ROOM.z, { w_: 16, d: 12, h: 6.5, wall: '#c9d6e6', floor: '#9a6e4a', ceil: '#eef2f6' });
  windowPane(r, -2.2, 3.6, -5.84, 3, 2.2, '#2a3a7a', true);
  // lit
  const bed = box(3.4, .8, 5.2, mat('#6a4a32'), .08); bed.position.set(-5.2, .4, -3.2); r.add(bed); const mat_ = box(3.2, .45, 5, mat('#f4f1ea'), .2); mat_.position.set(-5.2, 1.0, -3.2); r.add(mat_);
  const duv = box(3.3, .3, 3.2, mat('#b3263a', { roughness: .9 }), .15); duv.position.set(-5.2, 1.32, -2.2); r.add(duv); const pil = box(2.2, .4, 1.1, mat('#ffffff'), .2); pil.position.set(-5.2, 1.45, -5.0); r.add(pil);
  // bureau face caméra + chaise + lampe + ordi + feuille « LISTE »
  const top_ = box(4.2, .16, 2, mat('#e9e2d4', { roughness: .5 }), .04); top_.position.set(3.6, 1.95, -2.6); r.add(top_); for (const sx of [-1.9, 1.9]) for (const sz of [-.8, .8]) { const lg = box(.14, 1.9, .14, mat('#2a2a2e')); lg.position.set(3.6 + sx, .95, -2.6 + sz); r.add(lg); }
  const chair = box(1.4, .2, 1.4, mat('#2a2a2e'), .06); chair.position.set(3.6, 1.0, -4.1); r.add(chair); const cb = box(1.4, 1.6, .2, mat('#2a2a2e'), .06); cb.position.set(3.6, 1.9, -4.85); r.add(cb); const cp = box(.14, 1.0, .14, mat('#555')); cp.position.set(3.6, .5, -4.1); r.add(cp);
  const lap = box(1.3, .06, .9, mat('#b8bcc4', { metalness: .6, roughness: .3 }), .02); lap.position.set(2.3, 2.06, -2.9); r.add(lap); const scr = box(1.3, .85, .05, mat('#b8bcc4', { metalness: .6, roughness: .3 }), .02); scr.position.set(2.3, 2.46, -3.35); scr.rotation.x = -.15; r.add(scr);
  const lampB = box(.4, .08, .4, mat('#1c1c22')); lampB.position.set(5.3, 2.07, -3.1); r.add(lampB); const arm = box(.06, 1.0, .06, mat('#1c1c22')); arm.position.set(5.3, 2.55, -3.1); r.add(arm); const shade_ = new THREE.Mesh(new THREE.ConeGeometry(.3, .35, 16, 1, true), mat('#1c1c22', { side: THREE.DoubleSide })); shade_.position.set(5.0, 3.05, -2.9); shade_.rotation.z = .6; r.add(shade_);
  deskLamp = new THREE.PointLight(0xffd8a0, 7, 9, 1.6); deskLamp.position.set(4.8, 2.85, -2.7); r.add(deskLamp);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(.95, 1.2), new THREE.MeshStandardMaterial({ map: listeTex, roughness: .9 })); sheet.rotation.x = -Math.PI / 2; sheet.position.set(3.75, 2.04, -2.45); r.add(sheet); sheet.receiveShadow = true;
  { const c = listeTex.image.getContext('2d'); c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, 512, 640); c.strokeStyle = '#a9c4e8'; c.lineWidth = 2; for (let y = 150; y < 640; y += 44) { c.beginPath(); c.moveTo(30, y); c.lineTo(482, y); c.stroke(); } c.strokeStyle = '#e8a0a0'; c.beginPath(); c.moveTo(70, 0); c.lineTo(70, 640); c.stroke();
    c.fillStyle = '#1c3a8a'; c.font = "900 86px 'Inter Display'"; c.save(); c.translate(256, 105); c.rotate(-.04); c.textAlign = 'center'; c.fillText('LISTE', 0, 0); c.restore(); c.lineWidth = 5; c.strokeStyle = '#1c3a8a'; c.beginPath(); c.moveTo(150, 125); c.lineTo(370, 120); c.stroke(); listeTex.needsUpdate = true; }
  // boules de papier froissé
  const pap = mat('#f4f2ea', { roughness: 1 }); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(.18, 0), pap); b.position.set(1.4 + i * .35 + (i % 2) * .2, .18, -1.2 + (i % 3) * .3); b.rotation.set(i, i * 2, i); b.castShadow = true; r.add(b); b.userData.crumple = i; }
  // sapin + guirlandes
  const tree = new THREE.Group(); tree.position.set(-.2, 0, -4.6); r.add(tree); const trunk = box(.3, .6, .3, mat('#5a3a22')); trunk.position.y = .3; tree.add(trunk);
  for (let i = 0; i < 4; i++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(1.3 - i * .26, 1.3, 9), mat('#1f6b3a', { roughness: .8 })); cn.position.y = 1.1 + i * .7; cn.castShadow = true; tree.add(cn); }
  const star_ = new THREE.Mesh(new THREE.OctahedronGeometry(.22), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false })); star_.position.y = 3.9; tree.add(star_);
  const bc = ['#ff4040', '#ffd23f', '#40a0ff', '#ffffff']; for (let i = 0; i < 22; i++) { const a = i * 2.4, h = .8 + (i / 22) * 2.7, rad = 1.2 - (h - .8) * .36; const bl = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), new THREE.MeshBasicMaterial({ color: bc[i % 4], toneMapped: false })); bl.position.set(Math.cos(a) * rad, h, Math.sin(a) * rad); tree.add(bl); }
  const tl = new THREE.PointLight(0xffc070, 4, 7, 1.6); tl.position.set(0, 2.2, .8); tree.add(tl);
  for (let i = 0; i < 26; i++) { const x = -7.5 + i * .6; const bl = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: bc[i % 4], toneMapped: false })); bl.position.set(x, 5.7 - Math.abs(Math.sin(i * .5)) * .35, -5.8); r.add(bl); }
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, .05, 48), mat('#d8c8a8', { roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); rug.position.set(-1.5, .025, -.8); rug.receiveShadow = true; r.add(rug);
  ceilingLamp(r, 0, 0, 6.5, 0xffe2b8, 10, 16); }

// ---------------------------------------------------------------- 2) PLATEAU TÉLÉ « LE CADEAU IDÉAL »
const TV = V(1200, 0, 0); const wallTex = canvasTex(1024, 420, () => {}); const wallCtx = wallTex.image.getContext('2d'); const SPOTS = []; let bin, cheque, buzzerDome;
const chequeTex = canvasTex(640, 300, (c) => { c.fillStyle = '#eaf3ff'; c.fillRect(0, 0, 640, 300); c.strokeStyle = '#7aa0d0'; c.lineWidth = 6; c.strokeRect(6, 6, 628, 288); c.fillStyle = '#1c3a8a'; c.font = "900 40px 'Inter Display'"; c.fillText('CHÈQUE', 30, 60); c.font = "600 26px 'Inter Display'"; c.fillText('Payez contre ce chèque', 30, 110);
  c.strokeStyle = '#9ab'; c.lineWidth = 2; for (const y of [160, 210]) { c.beginPath(); c.moveTo(30, y); c.lineTo(600, y); c.stroke(); } c.strokeRect(440, 230, 170, 50); c.font = "800 30px 'Inter Display'"; c.fillText('€', 450, 266); });
{ const gr = new THREE.Group(); gr.position.copy(TV); scene.add(gr);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(20, 64), new THREE.MeshPhysicalMaterial({ color: '#0d1030', roughness: .25, clearcoat: 1, map: canvasTex(512, 512, (c) => { c.fillStyle = '#10143a'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#2a3480'; c.lineWidth = 6; for (let r_ = 40; r_ < 256; r_ += 40) { c.beginPath(); c.arc(256, 256, r_, 0, 7); c.stroke(); } }) })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; gr.add(fl);
  const bg = new THREE.Mesh(new THREE.CylinderGeometry(24, 24, 18, 48, 1, true), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: canvasTex(64, 512, (c) => { const g_ = c.createLinearGradient(0, 0, 0, 512); g_.addColorStop(0, '#05061a'); g_.addColorStop(.7, '#1a0f40'); g_.addColorStop(1, '#2a1250'); c.fillStyle = g_; c.fillRect(0, 0, 64, 512); }) })); bg.position.y = 9; gr.add(bg);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 5.75), new THREE.MeshBasicMaterial({ map: wallTex, toneMapped: false })); wall.position.set(0, 4.6, -8); gr.add(wall); const frame = box(14.6, 6.3, .3, mat('#1a1a24', { metalness: .6, roughness: .3 })); frame.position.set(0, 4.6, -8.2); gr.add(frame);
  for (let i = 0; i < 2; i++) { const neon = new THREE.Mesh(new THREE.TorusGeometry(8.6 + i * .5, .06, 8, 80, Math.PI), new THREE.MeshBasicMaterial({ color: i ? '#ff3fa0' : '#ffd23f', toneMapped: false })); neon.position.set(0, 1.5, -7.9); gr.add(neon); }
  // pupitres : hôte à gauche, candidat à droite
  const podTex = (txt, col) => canvasTex(256, 256, (c) => { c.fillStyle = col; c.fillRect(0, 0, 256, 256); c.fillStyle = '#fff'; c.font = "900 56px 'Inter Display'"; c.textAlign = 'center'; c.fillText(txt, 128, 150); });
  const pod = box(2.0, 1.45, 1.1, new THREE.MeshStandardMaterial({ map: podTex('HÔTE', '#b3122a') }), .1); pod.position.set(-4.2, .72, -1.6); gr.add(pod);
  const desk = box(2.4, 1.45, 1.2, new THREE.MeshStandardMaterial({ map: podTex('MOI', '#1c4fd6') }), .1); desk.position.set(4.2, .72, -1.6); gr.add(desk);
  const bb = new THREE.Mesh(new THREE.CylinderGeometry(.42, .48, .2, 24), mat('#222')); bb.position.set(4.2, 1.55, -1.6); bb.scale.setScalar(.7); gr.add(bb); buzzerDome = new THREE.Mesh(new THREE.SphereGeometry(.38, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#ff2030', emissive: new THREE.Color('#ff0010'), emissiveIntensity: .4 })); buzzerDome.position.set(4.2, 1.6, -1.6); buzzerDome.scale.setScalar(.7); gr.add(buzzerDome);
  bin = new THREE.Group(); bin.position.set(7.4, 0, -.6); gr.add(bin); const bc_ = new THREE.Mesh(new THREE.CylinderGeometry(.75, .6, 1.6, 24, 1, true), mat('#9aa0a8', { metalness: .7, roughness: .35, side: THREE.DoubleSide })); bc_.position.y = .8; bin.add(bc_); const bbot = new THREE.Mesh(new THREE.CircleGeometry(.6, 24), mat('#333')); bbot.rotation.x = -Math.PI / 2; bbot.position.y = .02; bin.add(bbot);
  cheque = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.12), new THREE.MeshStandardMaterial({ map: chequeTex, side: THREE.DoubleSide, roughness: .6 })); cheque.castShadow = true; scene.add(cheque); cheque.visible = false;
  // sapin de Noël du plateau
  const tree = new THREE.Group(); tree.position.set(-8.5, 0, -4.5); gr.add(tree); for (let i = 0; i < 4; i++) { const cn = new THREE.Mesh(new THREE.ConeGeometry(1.6 - i * .32, 1.6, 9), mat('#1f6b3a')); cn.position.y = 1.2 + i * .85; tree.add(cn); }
  for (let i = 0; i < 26; i++) { const a = i * 2.4, h = .9 + (i / 26) * 3.2, rad = 1.5 - (h - .9) * .36; const bl = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), new THREE.MeshBasicMaterial({ color: ['#ff4040', '#ffd23f', '#40a0ff', '#fff'][i % 4], toneMapped: false })); bl.position.set(Math.cos(a) * rad, h, Math.sin(a) * rad); tree.add(bl); }
  const st = new THREE.Mesh(new THREE.OctahedronGeometry(.3), new THREE.MeshBasicMaterial({ color: '#ffd23f', toneMapped: false })); st.position.y = 4.7; tree.add(st);
  for (let i = 0; i < 6; i++) { const sx = -10 + i * 4; const b = beam(gr, sx, 6, -3, .15, (i % 2 ? .25 : -.25), 12, 2.2, ['#ff3fa0', '#3a8dff', '#ffd23f'][i % 3], .14); SPOTS.push(b); }
  const l1 = new THREE.PointLight(0xff60b0, 30, 30, 1.4); l1.position.set(-6, 7, 2); gr.add(l1); const l2 = new THREE.PointLight(0x60a0ff, 30, 30, 1.4); l2.position.set(6, 7, 2); gr.add(l2); const l3 = new THREE.PointLight(0xffffff, 25, 25, 1.4); l3.position.set(0, 6, 6); gr.add(l3); }
function drawWall(t) { const c = wallCtx; const W_ = 1024, H_ = 420; const g_ = c.createLinearGradient(0, 0, 0, H_); g_.addColorStop(0, '#2a0f6a'); g_.addColorStop(1, '#0a1a5a'); c.fillStyle = g_; c.fillRect(0, 0, W_, H_);
  for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${.25 + .25 * Math.sin(t * 5 + i)})`; c.beginPath(); c.arc((i * 137) % W_, (i * 71) % H_, 3, 0, 7); c.fill(); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; const big = (s, y, sz, col, rot = 0) => { c.save(); c.translate(W_ / 2, y); c.rotate(rot); c.font = `900 ${sz}px 'Inter Display'`; c.lineWidth = sz * .14; c.strokeStyle = '#120a30'; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); };
  const P = (i) => t >= w(i) - .05;
  if (P(201)) { big('★  ★  ★', 210, 150, '#ffd23f'); wallTex.needsUpdate = true; return; }
  if (P(56) && !P(78)) { big('LE CADEAU IDÉAL', 210, 64, '#ffd23f', -.02); wallTex.needsUpdate = true; return; }
  if (!P(56)) { big('LE CADEAU', 165, 78, '#ffd23f', -.03); big('IDÉAL', 255, 96, '#ffffff', -.03); }
  else if (!P(62)) big('UN PULL DE NOËL ?', 210, 96, '#ffffff');
  else if (!P(63)) { big('UN PULL DE NOËL ?', 210, 96, '#666'); big('✕', 210, 300, '#ff2a3a'); }
  else if (!P(66)) big('UNE BOUGIE PARFUMÉE ?', 210, 80, '#ffffff');
  else if (!P(68)) { big('UNE BOUGIE PARFUMÉE ?', 210, 80, '#666'); big('✕', 210, 300, '#ff2a3a'); }
  else if (!P(78)) { const q = '? ? ?'; big(q, 210, 200 + Math.sin(t * 12) * 10, `hsl(${(t * 300) % 360},90%,65%)`); }
  else if (!P(84)) { const f = Math.floor(t * 8) % 2; c.fillStyle = f ? 'rgba(255,210,63,.25)' : 'rgba(0,0,0,0)'; c.fillRect(0, 0, W_, H_); big("L'ARGENT", 210, 190, f ? '#ffd23f' : '#fff6c8'); }
  else { big('CHÈQUE', 210, 160, '#ffffff'); if (P(86)) big('✕', 210, 330, '#ff2a3a'); }
  wallTex.needsUpdate = true; }

// ---------------------------------------------------------------- 3) GARAGE + POLO
const GAR = V(1500, 0, 0); const polo = buildPolo(THREE, { RoundedBoxGeometry }); polo.scale.setScalar(K); scene.add(polo); polo.traverse(o => { if (o.material) { o.material.envMap = ROOMENV; o.material.envMapIntensity = (o.material.envMapIntensity ?? 1) * .35; o.material.needsUpdate = true; } });
let oilStream, drainPan;
{ const r = room('garage', GAR.x, GAR.z, { w_: 22, d: 26, h: 7, wall: '#d9d6cf', floor: '#8d8f93', ceil: '#cfcfcf' });
  const peg = box(7, 3, .1, mat('#c89a5a', { roughness: .9 }), 0); peg.position.set(-3, 3.6, -6.8); r.add(peg);
  for (let i = 0; i < 9; i++) { const tl = box(.12, .8 + (i % 3) * .2, .06, mat(['#d33', '#333', '#999'][i % 3], { metalness: i % 3 === 2 ? .8 : 0 })); tl.position.set(-6 + i * .72, 3.7, -6.7); tl.rotation.z = (i % 2 - .5) * .2; r.add(tl); }
  const shelf = box(4, .14, 1.0, mat('#3a3a3e')); shelf.position.set(5.5, 2.4, -6.4); r.add(shelf); const shelf2 = shelf.clone(); shelf2.position.y = 3.8; r.add(shelf2);
  for (let i = 0; i < 4; i++) { const j = oilJug(); j.position.set(4.2 + i * .85, 2.85, -6.3); r.add(j); } for (let i = 0; i < 3; i++) { const b = box(.8, .6, .6, mat(['#c22', '#2a5ad6', '#555'][i]), .05); b.position.set(4.4 + i * 1.1, 4.17, -6.3); r.add(b); }
  const door = box(8, 5.4, .2, mat('#e8e8e8', { map: canvasTex(64, 256, (c) => { c.fillStyle = '#e8e8e8'; c.fillRect(0, 0, 64, 256); c.fillStyle = '#c8c8c8'; for (let y = 0; y < 256; y += 32) c.fillRect(0, y, 64, 4); }) })); door.position.set(-6, 2.7, -6.8); r.add(door); door.position.set(0, 2.7, -6.75); door.scale.set(.9, 1, 1);
  for (const x of [-4, 4]) ceilingLamp(r, x, -1, 7, 0xf4f8ff, 14, 18);
  const wreath = new THREE.Mesh(new THREE.TorusGeometry(.5, .16, 8, 24), mat('#1f6b3a')); wreath.position.set(8, 4.2, -6.75); r.add(wreath); const bow = box(.3, .2, .1, mat('#c22')); bow.position.set(8, 3.7, -6.6); r.add(bow);
  drainPan = new THREE.Mesh(new THREE.CylinderGeometry(.75, .65, .2, 24), mat('#2a2a2e', { metalness: .5 })); drainPan.position.set(2.15, .1, -.15); r.add(drainPan); const oil = new THREE.Mesh(new THREE.CircleGeometry(.62, 24), mat('#1a1206', { roughness: .1, metalness: .3 })); oil.rotation.x = -Math.PI / 2; oil.position.set(2.15, .21, -.15); r.add(oil);
  oilStream = new THREE.Mesh(new THREE.CylinderGeometry(.035, .045, .2, 10), mat('#2a1a06', { roughness: .1, metalness: .2 })); oilStream.position.set(2.15, .27, -.32); r.add(oilStream);
  const creeper = box(1.0, .12, 2.2, mat('#c22'), .05); creeper.position.set(-4, .3, 3); r.add(creeper); }

// ---------------------------------------------------------------- 4) CIEL (avion)
const SKY = V(2000, 600, 0); const plane = new THREE.Group(); scene.add(plane);
{ const wm = mat('#f6f7fa', { roughness: .35, metalness: .1 }); const fus = new THREE.Mesh(new THREE.CapsuleGeometry(.9, 7, 8, 20), wm); fus.rotation.z = Math.PI / 2; plane.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.9, 20, 12), wm); nose.scale.set(1.4, 1, 1); nose.position.x = 4.2; plane.add(nose);
  const wing = box(2.6, .14, 12, wm, .06); wing.position.set(.2, -.35, 0); wing.rotation.y = 0; plane.add(wing); for (const s of [-1, 1]) { const eng = new THREE.Mesh(new THREE.CylinderGeometry(.42, .38, 1.4, 16), mat('#d0d4dc', { metalness: .5 })); eng.rotation.z = Math.PI / 2; eng.position.set(.9, -.8, s * 2.6); plane.add(eng); }
  const tail = box(1.8, 2.2, .14, mat('#e8333a'), .06); tail.position.set(-4.1, 1.2, 0); tail.rotation.z = -.35; plane.add(tail); const st = box(1.4, .12, 4, wm, .05); st.position.set(-4.2, .3, 0); plane.add(st);
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { const win_ = box(.22, .26, .02, mat('#1c2a44', { roughness: .1 })); win_.position.set(-2.8 + i * .55, .3, s * .89); plane.add(win_); }
  const stripe = box(8.6, .14, 1.84, mat('#e8333a')); stripe.position.y = -.1; plane.add(stripe);
  for (let i = 0; i < 26; i++) { const r_ = rng(i + 5); cloud(SKY.x - 90 + i * 9 + r_() * 6, SKY.y - 16 - r_() * 14, SKY.z - 70 + r_() * 60, .45 + r_() * .5); } }

// ---------------------------------------------------------------- 5) SINGAPOUR (Marina Bay)
const SG = V(2600, 0, 0); let sgTable;
{ const gr = new THREE.Group(); gr.position.copy(SG); scene.add(gr);
  const prom = box(60, .4, 8, mat('#d9cfbf', { roughness: .6, map: canvasTex(256, 64, (c) => { c.fillStyle = '#d9cfbf'; c.fillRect(0, 0, 256, 64); c.strokeStyle = '#c4b8a4'; c.lineWidth = 2; for (let x = 0; x < 256; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 64); c.stroke(); } }) })); prom.position.set(0, -.2, 0); gr.add(prom);
  const rail = box(60, .1, .1, mat('#cfd4da', { metalness: .8 })); rail.position.set(0, 1.4, -3.9); gr.add(rail); for (let i = 0; i < 30; i++) { const p = box(.08, 1.4, .08, mat('#cfd4da', { metalness: .8 })); p.position.set(-29 + i * 2, .7, -3.9); gr.add(p); }
  const water = new THREE.Mesh(new THREE.PlaneGeometry(400, 160), new THREE.MeshPhysicalMaterial({ color: '#2a6a8a', roughness: .08, metalness: .3, envMap: ROOMENV, envMapIntensity: .6 })); water.rotation.x = -Math.PI / 2; water.position.set(0, -.6, -84); gr.add(water);
  // Marina Bay Sands : 3 tours + bateau
  const tm = mat('#e9eef2', { roughness: .35, metalness: .3 }), glassT = mat('#7fa6c4', { roughness: .15, metalness: .5 });
  for (let i = 0; i < 3; i++) { const tw = new THREE.Group(); tw.position.set(-14 + i * 9, 0, -70); gr.add(tw); for (const s of [-1, 1]) { const leg = box(3.2, 36, 4.5, i % 2 ? glassT : tm); leg.position.set(s * 1.7, 18, 0); leg.rotation.z = s * .03; tw.add(leg); } }
  const sky_ = box(34, 1.6, 5, tm, .6); sky_.position.set(-3, 37, -70); gr.add(sky_); const prow = box(6, 1.2, 3.6, tm, .5); prow.position.set(16, 36.9, -70); gr.add(prow);
  // Supertrees
  for (let i = 0; i < 5; i++) { const st = new THREE.Group(); st.position.set(14 + i * 6, 0, -52 - (i % 2) * 6); gr.add(st); const h = 14 + (i % 3) * 4; const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.7, 1.4, h, 10), mat('#7a4a8a')); trunk.position.y = h / 2; st.add(trunk);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(4, .7, 3, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#8a5aa0', emissive: new THREE.Color('#ff60c0'), emissiveIntensity: .35, side: THREE.DoubleSide, wireframe: true })); cup.position.y = h + 1.4; st.add(cup); }
  // skyline
  for (let i = 0; i < 14; i++) { const r_ = rng(i + 31); const h = 18 + r_() * 34; const tw = box(5 + r_() * 4, h, 5 + r_() * 4, mat(['#a8c0d6', '#d6dee6', '#8aa4bc', '#c4ccd4'][i % 4], { roughness: .2, metalness: .5 })); tw.position.set(-70 + i * 7.5, h / 2, -98 - r_() * 12); gr.add(tw); }
  // palmiers
  for (let i = 0; i < 6; i++) { const pm = new THREE.Group(); pm.position.set(-24 + i * 9.5, 0, 2.6); gr.add(pm); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.16, .24, 5, 8), mat('#8a6a4a')); tr.position.y = 2.5; tr.rotation.z = .08; pm.add(tr);
    for (let k = 0; k < 7; k++) { const lf = box(2.4, .06, .5, mat('#2f8a3a'), .02); lf.position.set(Math.cos(k * .9) * 1.0, 5.0, Math.sin(k * .9) * 1.0); lf.rotation.set(0, -k * .9, -.45); pm.add(lf); } }
  // table d'étude (café)
  sgTable = new THREE.Group(); sgTable.position.set(8, 0, -1); gr.add(sgTable); const tt_ = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, .12, 24), mat('#f4f1ea')); tt_.position.y = 1.95; sgTable.add(tt_); const tp = box(.14, 1.9, .14, mat('#333')); tp.position.y = .95; sgTable.add(tp);
  for (let i = 0; i < 3; i++) { const bk = box(.9, .14, 1.2, mat(['#c22', '#1c4fd6', '#2fbf71'][i]), .03); bk.position.set(-.6, 2.08 + i * .14, .1); bk.rotation.y = i * .2; sgTable.add(bk); }
  const lap = box(1.1, .05, .75, mat('#b8bcc4', { metalness: .6 }), .02); lap.position.set(.5, 2.04, .2); sgTable.add(lap); const ls = box(1.1, .7, .04, mat('#b8bcc4', { metalness: .6 }), .02); ls.position.set(.5, 2.38, -.15); ls.rotation.x = -.2; sgTable.add(ls);
  const stool = box(1.1, .16, 1.1, mat('#333'), .05); stool.position.set(0, 1.0, 1.4); sgTable.add(stool); const sl = box(.12, 1.0, .12, mat('#333')); sl.position.set(0, .5, 1.4); sgTable.add(sl);
  const sun2 = new THREE.PointLight(0xfff0d0, 0, 1); gr.add(sun2); }

// ---------------------------------------------------------------- 6) LA VIE : resto, nuage de pluie, station-service
const RESTO = V(2900, 0, 0); const GAS = V(3200, 0, 0); const pumpTex = canvasTex(256, 160, () => {}); const rainCloud = new THREE.Group(); scene.add(rainCloud); rainCloud.visible = false;
{ const r = room('resto', RESTO.x, RESTO.z, { w_: 14, d: 10, h: 6, wall: '#7a2a2a', floor: '#5a3a2a', ceil: '#3a1a1a' });
  const tb = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, .12, 28), mat('#f4f1ea')); tb.position.set(0, 1.95, -1.5); r.add(tb); const leg = box(.2, 1.9, .2, mat('#2a2a2a')); leg.position.set(0, .95, -1.5); r.add(leg);
  for (const s of [-1, 1]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(.5, .4, .06, 24), mat('#ffffff')); pl.position.set(s * .8, 2.05, -1.5); r.add(pl); const fd = new THREE.Mesh(new THREE.SphereGeometry(.28, 12, 8), mat(s > 0 ? '#c86a2a' : '#e8c040')); fd.scale.y = .5; fd.position.set(s * .8, 2.12, -1.5); r.add(fd);
    const ch = box(1.2, .18, 1.2, mat('#3a2418'), .05); ch.position.set(s * 2.4, 1.0, -1.5); r.add(ch); const cb = box(.18, 1.6, 1.2, mat('#3a2418'), .05); cb.position.set(s * 3.0, 1.8, -1.5); r.add(cb); }
  const cand = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .5, 10), mat('#fff8e8')); cand.position.set(0, 2.25, -1.5); r.add(cand); const fl = new THREE.Mesh(new THREE.SphereGeometry(.06, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffcc55' })); fl.position.set(0, 2.55, -1.5); r.add(fl);
  const cl = new THREE.PointLight(0xffb060, 8, 8, 1.6); cl.position.set(0, 2.8, -1.5); r.add(cl); for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffd890', toneMapped: false })); b.position.set(-5.5 + i, 5.4 - Math.abs(Math.sin(i * .6)) * .4, -4.8); r.add(b); }
  ceilingLamp(r, 0, 1, 6, 0xffd8a0, 6, 12); }
{ const gr = new THREE.Group(); gr.position.copy(GAS); scene.add(gr); const sl = box(30, .3, 20, mat('#9a9ca0')); sl.position.y = -.15; gr.add(sl);
  const can = box(16, .8, 9, mat('#f4f4f4'), .1); can.position.set(0, 6.4, -1); gr.add(can); const band = box(16.1, .5, 9.1, mat('#2fa04a')); band.position.set(0, 6.2, -1); gr.add(band); for (const x of [-7, 7]) { const p = box(.5, 6, .5, mat('#e8e8e8')); p.position.set(x, 3, -1); gr.add(p); }
  const lc = new THREE.PointLight(0xffffff, 20, 20, 1.4); lc.position.set(0, 5.5, 0); gr.add(lc);
  const pump = box(1.4, 3.2, .9, mat('#f4f4f4'), .1); pump.position.set(-3.2, 1.6, -3.2); gr.add(pump); const ptop = box(1.5, .5, 1.0, mat('#2fa04a'), .08); ptop.position.set(-3.2, 3.4, -3.2); gr.add(ptop);
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .7), new THREE.MeshBasicMaterial({ map: pumpTex, toneMapped: false })); disp.position.set(-3.2, 2.5, -2.74); gr.add(disp);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-2.5, 2.2, -2.8), V(-1.9, 1.0, -2.0), V(-1.4, 1.6, -1.0)]), 30, .05, 6), mat('#111')); gr.add(hose);
  for (let i = 0; i < 10; i++) { const r_ = rng(i + 90); const h = 6 + r_() * 10; const b = box(6, h, 6, mat(['#e9d8b8', '#cfd8e2', '#e8c8a8'][i % 3])); b.position.set(-30 + i * 7, h / 2, -22 - r_() * 6); gr.add(b); } }
{ const cm = mat('#9aa2b0', { roughness: 1 }); for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.7 + (i % 3) * .2, 12, 10), cm); b.position.set(-1.6 + i * .55, (i % 2) * .3, (i % 3 - 1) * .3); rainCloud.add(b); } }
const rainDrops = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .4, .03), new THREE.MeshBasicMaterial({ color: '#9ac8ff', transparent: true, opacity: .8 }), 80); rainDrops.frustumCulled = false; scene.add(rainDrops); rainDrops.visible = false;
function drawPump(t, eur) { const c = pumpTex.image.getContext('2d'); c.fillStyle = '#081008'; c.fillRect(0, 0, 256, 160); c.fillStyle = '#7cff7c'; c.font = "900 64px 'Inter Display'"; c.textAlign = 'right'; c.fillText(eur.toFixed(2), 236, 80); c.font = "800 26px 'Inter Display'"; c.fillText('EUR', 236, 130); c.textAlign = 'left'; c.fillText('SP98', 20, 130); pumpTex.needsUpdate = true; }

// ---------------------------------------------------------------- particules partagées
const billsA = rainBills(70, 3), billsB = rainBills(18, 8), billsC = rainBills(26, 12), conf = confetti(220, 5);
const flyBill = billMesh(); scene.add(flyBill); flyBill.visible = false;

// ---------------------------------------------------------------- chronologie
const OFF = 7; const w = i => CAP[Math.min(i + OFF, CAP.length - 1)].t + VO, we = i => CAP[Math.min(i + OFF, CAP.length - 1)].e + VO;
let CAMI_ = 5;
function update(t) {
  ALL2.forEach(c => { c.visible = false; c.scale.setScalar(1); c.userData.badge.visible = false; }); PROPS.forEach(p => p.visible = false);
  [billsA, billsB, billsC, conf, rainDrops].forEach(o => o.visible = false); snowIm.visible = false; flyBill.visible = false; cheque.visible = false; rainCloud.visible = false; polo.visible = false; plane.visible = false; oilStream.visible = false;
  polo.userData.glow && (polo.userData.glow.value = 1); polo.rotation.set(0, 0, 0);
  const S = (a, b) => t >= w(a) - .05 && t < w(b) - .05; CAMI_ = 5;
  // A. chambre : le téléphone n'arrête pas de vibrer
  if (t < w(0) - .05) { const R_ = ROOM; place2(moi, R_.x - 1.6, 0, R_.z - 1.2, .1); pose3(moi, 'wave', t); setFace2(moi, 'happy', true, t); }
  else if (t < w(19) - .05) { const R_ = ROOM; place2(moi, R_.x - 4.3, .78, R_.z - 1.4, .35); pose3(moi, 'sitPhone', t); moiPhone.visible = true; const n = Math.min(6, 1 + Math.floor(Math.max(0, t - w(0) - .2) / .45)); drawPhone(t, n);
    moiPhone.rotation.z = Math.sin(t * 60) * .04 * (t % 1.1 < .3 ? 1 : 0); setFace2(moi, t > w(14) ? 'shock' : t > w(9) ? 'sad' : 'neutral', false, t); }
  // B. bureau : il se creuse la tête, la liste vide, il prend la télécommande
  if (S(19, 48)) { const R_ = ROOM; place2(moi, R_.x + 3.6, .78, R_.z - 4.0, 0); const writing = t > w(29) && t < w(38); pose3(moi, writing ? 'sitWrite' : t > w(41) && t < w(47) ? 'sitPhone' : t > w(47) - .2 ? 'pointArm' : 'think', t); if (t > w(47) - .2) { moi.position.y = .78; pose3(moi, 'sit', t); const { arms, elbows } = moi.userData; arms[1].rotation.set(-1.5, 0, 0); elbows[1].rotation.x = -.1; moiRemote.visible = true; }
    moiPen.visible = writing; setFace2(moi, t > w(47) - .2 ? 'smug' : t > w(41) ? 'smug' : t > w(38) ? 'sad' : writing ? 'focus' : 'focus', false, t); if (t > w(38) - .05) CAMI_ = 1; deskLamp.intensity = t > w(38) && t < w(41) ? (Math.sin(t * 40) > .3 ? 7 : 1.5) : 7; }
  // C. plateau télé
  if (S(48, 93) || t >= w(201) - .05) { drawWall(t); const T_ = TV; const f = t >= w(201) - .05;
    place2(hote, T_.x - 4.2, 0, T_.z - 2.9, .35); setFace2(hote, t > w(78) && t < w(84) ? 'laugh' : t > w(68) && t < w(78) ? 'focus' : 'happy', !f && t < w(78) && (t < w(55) + .4 || (t > w(56) && t < w(68))), t); pose3(hote, t > w(68) && t < w(78) ? 'drum' : t > w(78) && t < w(84) ? 'cheer' : 'host', t);
    if (!f) { place2(moi, T_.x + 4.2, 0, T_.z - 2.95, -.35); const buzzing = (t > w(62) - .1 && t < w(62) + .5) || (t > w(66) - .1 && t < w(66) + .5) || (t > w(86) - .1 && t < w(86) + .5);
      pose3(moi, t > w(78) && t < w(84) ? 'cheer' : t > w(84) && t < w(92) ? 'crossed' : buzzing ? 'buzz' : t > w(68) ? 'think' : 'idle', t); setFace2(moi, t > w(78) && t < w(84) ? 'laugh' : t > w(84) ? 'smug' : t > w(68) ? 'worried' : 'smile', false, t);
      buzzerDome.material.emissiveIntensity = buzzing ? 2.5 : .4; buzzerDome.scale.y = buzzing ? .45 : .7; }
    SPOTS.forEach((b, i) => { b.rotation.z = Math.sin(t * (t > w(68) && t < w(78) ? 3 : 1) + i) * .35; });
    if (t > w(78) - .05 && t < w(93)) { animRain(billsA, w(78), t, V(T_.x, 0, T_.z - 1), 18, 8, 10, 3.0); animConf(conf, w(78), t, V(T_.x, 0, T_.z), 16, 9); }
    if (!f && t > w(84) - .05) { cheque.visible = true; const k = seg(t, w(86) + .2, w(89)); const p0 = V(T_.x + 3.4, 3.8, T_.z - .2), p1 = V(T_.x + 7.4, 1.0, T_.z - .6); cheque.position.lerpVectors(p0, p1, ease(k)); cheque.position.y += Math.sin(k * Math.PI) * 2.2; cheque.rotation.set(-.1 + k * 2, -.4 + k * 3, k * 4); cheque.scale.setScalar(easeBack(seg(t, w(84), w(84) + .35)) * (1 - k * .6)); if (k >= 1) cheque.visible = false; }
    if (f) { place2(moi, T_.x, 0, T_.z - .6, 0); pose3(moi, t > w(210) && t < w(214) ? 'cheer' : t > w(214) ? 'crossed' : 'idle', t); setFace2(moi, t > w(214) ? 'smug' : t > w(210) ? 'laugh' : 'tender', t < we(209), t); hote.visible = false;
      animSnow(t, V(T_.x, 0, T_.z - 1), 22, 11, 10); if (t > w(210) - .05) animConf(conf, w(210), t, V(T_.x, 0, T_.z), 14, 9);
      if (t > w(214)) { cheque.visible = true; cheque.position.set(T_.x - 1.5, 2.3 + Math.sin(t * 2) * .05, T_.z + .1); cheque.rotation.set(0, .2, .08); cheque.scale.setScalar(easeBack(seg(t, w(215), w(215) + .35)) * .6); } } }
  // D. garage : vidange, bougies, bobines
  if (S(93, 133)) { const G_ = GAR; polo.visible = true; polo.position.set(G_.x - .5, 0, G_.z - 1.6);
    if (t < w(100)) { flyBill.visible = true; const k = seg(t, w(93) - .05, w(96)); flyBill.position.set(G_.x + 2.8 - k * 1.2 + Math.sin(k * 9) * .4 * (1 - k), lerp(7, .93 * K + .03, ease(k)), G_.z - 1.6 + Math.sin(k * 6) * .3 * (1 - k)); flyBill.rotation.set(k >= 1 ? -Math.PI / 2 : Math.sin(k * 12) * .8, k * 4, k >= 1 ? .3 : Math.cos(k * 10) * .5);
      place2(moi, G_.x - 2.8, 0, G_.z + 2.4, .6); pose3(moi, 'idle', t); setFace2(moi, 'smile', false, t); }
    else if (t < w(108)) { place2(moi, G_.x + 3.2, 0, G_.z + .6, -.5); pose3(moi, 'show', t); moiJug.visible = true; setFace2(moi, t > w(104) ? 'happy' : 'smug', false, t); oilStream.visible = t > w(103); oilStream.scale.y = 1; }
    else if (t < w(115)) { place2(moi, G_.x - 1.6, 0, G_.z + 2.0, .2); pose3(moi, 'show', t); (t < w(112) ? moiPlug : moiCoil).visible = true; setFace2(moi, 'happy', false, t); }
    else if (t < w(122)) { place2(moi, G_.x - 1.6, 0, G_.z + 2.0, .2); pose3(moi, 'crossed', t); setFace2(moi, 'smug', false, t); if (polo.userData.glow) polo.userData.glow.value = 1 + 5 * Math.max(0, Math.sin((t - w(118)) * 12)) * (t > w(118) && t < w(118) + 1 ? 1 : 0); }
    else { place2(moi, G_.x + 2.3, 0, G_.z + .6, -.2); pose3(moi, 'show', t); setFace2(moi, 'happy', false, t); polo.rotation.z = Math.sin((t - w(129)) * 30) * .006 * (t > w(129) ? Math.max(0, 1 - (t - w(129)) / 1.2) : 0); } }
  // E. avion -> Singapour
  if (S(133, 142)) { plane.visible = true; const k = seg(t, w(133), w(142)); plane.position.set(SKY.x - 30 + k * 60, SKY.y + k * 4, SKY.z); plane.rotation.set(Math.sin(t * 1.3) * .03, 0, .06 + Math.sin(t) * .02); }
  if (S(142, 173)) { const G_ = SG;
    if (t < w(155)) { const k = seg(t, w(142), w(152)); place2(moi, G_.x - 6 + k * 7, 0, G_.z + .5, Math.PI / 2); pose3(moi, t < w(152) ? 'suitcase' : 'idle', t); moiCase.visible = true; moiCase.position.set(0, -1.3, -.25); setFace2(moi, t > w(152) ? 'shock' : 'happy', false, t); if (t > w(152)) moi.rotation.y = .3; }
    else if (t < w(161)) { place2(moi, G_.x + 2, 0, G_.z + .5, .2); pose3(moi, 'catch', t); setFace2(moi, 'laugh', false, t); animRain(billsB, w(155), t, V(G_.x + 2, 0, G_.z + .5), 4, 3, 7, 2.2); }
    else { place2(moi, G_.x - 3, 0, G_.z + 1.2, .25); pose3(moi, 'show', t); const { arms, elbows } = moi.userData; arms[1].rotation.set(-1.7, .5, -1.0); elbows[1].rotation.x = -.25; moiPhone.visible = true; moiPhone.rotation.set(-1.2 + Math.PI, 0, 0); setFace2(moi, t > w(168) ? 'smug' : 'laugh', false, t); } }
  // F. la vie
  if (S(173, 201)) {
    if (t < w(186)) { const P_ = PLAZA; const k = seg(t, w(173), w(182)); place2(moi, P_.x - 6 + k * 6, groundY(P_.x, P_.z), P_.z + 3, Math.PI / 2); pose3(moi, t < w(182) ? 'walk' : 'cheer', t); setFace2(moi, t > w(182) ? 'laugh' : 'smile', false, t);
      if (t > w(182) - .05) AMIS.forEach((a, i) => { place2(a, P_.x + 2 + i * 1.8, groundY(P_.x, P_.z), P_.z + 2 + (i % 2), -1.3); pose3(a, 'cheer', t + i * .3); setFace2(a, 'laugh', false, t); }); if (t > w(182)) moi.rotation.y = .9; }
    else if (t < w(189)) { const R_ = RESTO; place2(moi, R_.x - 2.4, .78, R_.z - 1.5, Math.PI / 2); pose3(moi, 'sit', t); setFace2(moi, 'happy', false, t); place2(AMIS[1], R_.x + 2.4, .78, R_.z - 1.5, -Math.PI / 2); pose3(AMIS[1], 'sit', t); setFace2(AMIS[1], 'laugh', false, t); }
    else if (t < w(191)) { const P_ = PLAZA; place2(moi, P_.x, groundY(P_.x, P_.z), P_.z + 3, .3); pose3(moi, 'shrug', t); setFace2(moi, 'shock', false, t); rainCloud.visible = true; rainCloud.position.set(P_.x, groundY(P_.x, P_.z) + 4.6, P_.z + 3);
      rainDrops.visible = true; for (let i = 0; i < 80; i++) { const r_ = (i * 0.618) % 1, q = (i * 0.37) % 1; DM.position.set(P_.x - 1.5 + r_ * 3, groundY(P_.x, P_.z) + 4.2 - ((t * 7 + q * 4) % 4), P_.z + 3 - .8 + q * 1.6); DM.rotation.set(0, 0, 0); DM.scale.setScalar(1); DM.updateMatrix(); rainDrops.setMatrixAt(i, DM.matrix); } rainDrops.instanceMatrix.needsUpdate = true; }
    else { const G_ = GAS; polo.visible = true; polo.position.set(G_.x + 1, 0, G_.z - .4); polo.rotation.y = 0; place2(moi, G_.x - 1.5, 0, G_.z + .9, Math.PI / 2 + .3); pose3(moi, 'nozzle', t); moiNoz.visible = true; const sp = t > w(196) ? 1 + (t - w(196)) * 6 : 1; drawPump(t, Math.max(0, (t - w(191)) * 9.5 * sp));
      setFace2(moi, t > w(196) ? 'shock' : 'smile', false, t); if (t > w(196)) { moi.rotation.y = 0; } } }
}
// ---------------------------------------------------------------- plans
const FR = { macro: [2.6, .15, 34], cu: [5.0, .25, 32], mcu: [6.6, .45, 36], ms: [8.6, 1.0, 38], fs: [13, 2.2, 40], ws: [22, 5, 44], grp: [15, 3, 40] };
const SUBJ = { moi: () => moi, hote: () => hote, plane: () => ({ __obj: plane }), polo: () => ({ __obj: polo, dy: 1.4 }) };
function buildShots() {
  const S = []; const A = (i, subj, fr, yaw = 0, part, move = 'push', dt = 0) => S.push({ t: (i < 0 ? 0 : w(i)) - .06 + dt, subj, fr, yaw, part, move });
  const R_ = ROOM, T_ = TV, G_ = GAR, P_ = PLAZA;
  // chambre
  A(-1, 'moi', 'ms', 0, 'body', 'push'); A(0, 'moi', 'ms', 25, 'body'); A(4, 'moi', 'cu', -15, null, 'push'); A(9, 'moi', 'mcu', 10, null, 'static'); A(14, `@${R_.x - 3.8},2.0,${R_.z - 1.8}`, 'fs', 20, null, 'pan');
  // bureau
  A(19, 'moi', 'ms', 0, 'body'); A(24, 'moi', 'mcu', 20); A(29, 'moi', 'ms', -25, 'body', 'push'); A(33, 'moi', 'cu', 10, null, 'static');
  A(38, `@${R_.x + 3.75},2.05,${R_.z - 2.45}`, 'macro', 0, null, 'topPush'); A(41, `@${R_.x + 3.75},2.05,${R_.z - 2.6}`, 'macro', 0, null, 'topPush'); A(44, 'moi', 'mcu', 0, null, 'static');
  A(47, 'moi', 'mcu', 0, null, 'push', .1);
  // plateau
  A(48, `@${T_.x},3.6,${T_.z - 7}`, 'ws', 0, null, 'push'); A(51, 'hote', 'ms', 25, 'body'); A(56, 'moi', 'ms', -25, 'body', 'push'); A(62, 'moi', 'mcu', -10, null, 'static');
  A(63, 'hote', 'ms', 25, 'body', 'push'); A(66, 'moi', 'mcu', -10, null, 'static'); A(68, 'hote', 'cu', 0, null, 'push'); A(73, 'moi', 'cu', 0, null, 'push');
  A(78, `@${T_.x},3,${T_.z - 3}`, 'ws', 0, null, 'push'); A(79, 'moi', 'ms', 0, 'body', 'push'); A(84, `@${T_.x + 4},3.6,${T_.z - 1}`, 'fs', -10, null, 'static'); A(87, 'moi', 'mcu', -15, null, 'static');
  // garage
  A(93, 'polo', 'fs', 25, null, 'push'); A(100, `@${G_.x + 2.1},1.0,${G_.z - .3}`, 'fs', 15, null, 'push'); A(104, `@${G_.x + 2.5},1.2,${G_.z - .1}`, 'fs', 20, null, 'static');
  A(108, 'moi', 'mcu', -10, null, 'push'); A(112, 'moi', 'mcu', 15, null, 'push'); A(115, 'polo', 'fs', 60, null, 'pan'); A(118, `@${G_.x + 4.2},1.4,${G_.z - 1.6},1.5708`, 'mcu', 25, null, 'push'); A(122, 'moi', 'fs', 10, 'body', 'push'); A(129, 'moi', 'fs', -35, 'body', 'push');
  // avion + Singapour
  A(133, 'plane', 'ws', 55, null, 'pan'); A(138, 'plane', 'fs', 120, null, 'push');
  A(142, 'moi', 'fs', 10, 'body', 'pan'); A(152, 'moi', 'mcu', 0, null, 'static'); A(155, 'moi', 'ms', 0, 'body', 'push'); A(161, 'moi', 'ms', 10, 'body', 'push'); A(166, 'moi', 'mcu', -15, null, 'static');
  // la vie
  A(173, 'moi', 'ms', -20, 'body', 'pan'); A(182, 'moi', 'fs', -30, 'body', 'push'); A(186, `@${RESTO.x},2.6,${RESTO.z - 1.5}`, 'grp', 0, null, 'push'); A(189, 'moi', 'ms', 0, 'body', 'static'); A(191, 'polo', 'fs', 40, null, 'push'); A(196, `@${GAS.x - 3.2},2.5,${GAS.z - 2.7}`, 'cu', 0, null, 'push');
  A(198, 'moi', 'mcu', 0, null, 'static');
  // final
  A(201, 'moi', 'ms', 0, 'body', 'push'); A(205, 'moi', 'mcu', 0, null, 'push'); A(210, `@${T_.x},2.6,${T_.z}`, 'fs', 0, null, 'push'); A(214, 'moi', 'ms', 15, 'body', 'push'); A(218, 'moi', 'ms', -10, 'body', 'static');
  S.sort((a, b) => a.t - b.t); S[0].t = 0; return S;
}
const sizeOf = ch => Math.max(.06, ch.scale.x * ch.userData.root.scale.y / .5);
function subjectPoint(name, part) {
  if (name.startsWith('@')) { const [x, y, z, f] = name.slice(1).split(',').map(Number); return { p: V(x, y, z), face: f || 0, k: 1 }; }
  const ch = SUBJ[name](); if (ch.__obj) { const o = ch.__obj; o.updateMatrixWorld(true); return { p: o.getWorldPosition(V(0, 0, 0)).add(V(0, ch.dy || 0, 0)), face: o.rotation.y, k: name === 'plane' ? 1.6 : .9 }; }
  ch.updateMatrixWorld(true); const p = part === 'body' ? ch.userData.torso.getWorldPosition(V(0, 0, 0)) : ch.userData.hd.getWorldPosition(V(0, 0, 0));
  return { p, face: ch.rotation.y, ch, k: sizeOf(ch) };
}
const RAY = new THREE.Raycaster();
function cameraAt(t) {
  let i = 0; for (let k = 0; k < SHOTS.length; k++) if (SHOTS[k].t <= t) i = k;
  const sh = SHOTS[i], t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t : END, k = seg(t, sh.t, t1);
  const sp = subjectPoint(sh.subj, sh.part), { p, face } = sp; const [D0, H0, fov] = FR[sh.fr]; const d0 = D0 * sp.k, h = H0 * sp.k;
  const d = d0 * (sh.move === 'push' || sh.move === 'topPush' ? lerp(1.08, .92, ease(k)) : 1), yaw = face + sh.yaw * Math.PI / 180 + (sh.move === 'pan' ? lerp(-.18, .18, ease(k)) : 0);
  const dir = V(Math.sin(yaw), 0, Math.cos(yaw)); let cam = p.clone().addScaledVector(dir, d).add(V(0, h, 0)); const look = p.clone();
  if (sh.move === 'top' || sh.move === 'topPush') cam = p.clone().addScaledVector(dir, d * .3).add(V(0, d * .95, 0));
  const toCam = cam.clone().sub(look), L = toCam.length(); RAY.set(look, toCam.normalize()); RAY.far = L;
  const hit = RAY.intersectObjects(BLOCKERS, false)[0]; if (hit && hit.distance > .5) cam = look.clone().addScaledVector(toCam, Math.max(1.0, hit.distance - .3));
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
// ---------------------------------------------------------------- habillage 2D (cartes, tampons, transitions)
function card(x, y, w_, h_, r, fill, stroke = '#1c1c22', lw = 6) { g.beginPath(); g.roundRect(x - w_ / 2, y - h_ / 2, w_, h_, r); g.fillStyle = fill; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowOffsetY = 8; g.shadowBlur = 10; g.fill(); g.shadowColor = 'transparent'; if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } }
function txt(s, x, y, size, col, align = 'center', weight = 900, stroke = 0) { g.font = `${weight} ${size}px 'Inter Display'`; g.textAlign = align; g.textBaseline = 'middle'; if (stroke) { g.lineJoin = 'round'; g.lineWidth = stroke; g.strokeStyle = '#1c1c22'; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }
function check2(x, y, t0, t, col = '#2fbf71') { const k = easeBack(seg(t, t0, t0 + .25)); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.arc(0, 0, 60, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-26, 2); g.lineTo(-6, 22); g.lineTo(28, -20); g.stroke(); g.restore(); }
function stamp(s, x, y, t0, t, rot = -.18, col = '#e8333a', size = 96) { const k = seg(t, t0, t0 + .18); if (k <= 0) return; const sc = lerp(2.2, 1, easeOut(k)); g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = k; g.font = `900 ${size}px 'Inter Display'`; const tw = g.measureText(s).width + 60;
  g.lineWidth = 12; g.strokeStyle = col; g.strokeRect(-tw / 2, -size * .75, tw, size * 1.5); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 6); g.restore(); }
function pop(t0, t, dur = .25) { return easeBack(seg(t, t0, t0 + dur)); }
function billImg(x, y, sc, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 20; g.drawImage(billTex.image, -128, -66); g.restore(); }
function ticketImg(x, y, sc, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); card(0, 0, 520, 230, 26, '#ffffff', '#1c1c22', 6); g.fillStyle = '#e8333a'; g.fillRect(-257, -112, 120, 224); txt('BOARDING', -197, -60, 26, '#fff', 'center', 900); txt('PASS', -197, -26, 26, '#fff');
  txt('PAR', -60, -40, 64, '#1c1c22'); txt('✈', 40, -40, 54, '#e8333a', 'center', 800); txt('SIN', 150, -40, 64, '#1c1c22'); txt('PARIS', -60, 10, 22, '#666', 'center', 800); txt('SINGAPOUR', 150, 10, 22, '#666', 'center', 800); txt('PASSAGER : MOI', 40, 70, 26, '#1c1c22', 'center', 800); g.restore(); }
function notif(i, x, y, k) { const who = ['Maman', 'Mamie', 'Morgane', 'Tata', 'Papi', 'Tonton'][i]; g.save(); g.translate(x, y); g.scale(k, k); card(0, 0, 820, 120, 30, 'rgba(255,255,255,.97)', '#1c1c22', 0); g.fillStyle = '#2fbf71'; g.beginPath(); g.roundRect(-385, -36, 72, 72, 18); g.fill();
  txt('✉', -349, 2, 40, '#fff', 'center', 800); txt(who, -290, -20, 34, '#1c1c22', 'left', 900); txt('Tu veux quoi pour Noël ?', -290, 22, 34, '#333', 'left', 800); txt('maintenant', 380, -20, 24, '#888', 'right', 800); g.restore(); }
function worldMap(t, t0, t1) { const k = seg(t, t0, t0 + .3) * (1 - seg(t, t1 - .25, t1)); if (k <= 0) return; g.save(); g.globalAlpha = k; g.translate(540, 560); g.scale(lerp(.8, 1, easeOut(k)), lerp(.8, 1, easeOut(k)));
  card(0, 0, 920, 560, 36, '#0f2a4a', '#ffffff', 6); g.fillStyle = '#2f6a4a';
  const blob = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  blob([[-380, -160], [-250, -210], [-120, -190], [-60, -120], [-160, -60], [-250, -80], [-330, -100]]);            // Europe
  blob([[-260, -40], [-140, -50], [-90, 40], [-140, 200], [-210, 200], [-270, 60]]);                                 // Afrique
  blob([[-60, -200], [150, -230], [380, -180], [400, -60], [300, 20], [180, 40], [100, 0], [20, -40], [-40, -100]]);   // Asie
  blob([[170, 60], [230, 60], [250, 120], [200, 130]]); blob([[260, 140], [380, 150], [370, 230], [250, 220]]);       // Asie du Sud-Est / Australie
  const A_ = [-240, -110], B_ = [205, 100]; const pr = clamp((t - t0 - .3) / 1.6); g.setLineDash([16, 14]); g.lineWidth = 7; g.strokeStyle = '#ffd23f'; g.beginPath(); const N = 40;
  const P = (u) => [lerp(A_[0], B_[0], u), lerp(A_[1], B_[1], u) - Math.sin(u * Math.PI) * 170]; for (let i = 0; i <= N * pr; i++) { const [x, y] = P(i / N); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
  for (const [p, l, dx] of [[A_, 'FRANCE', -10], [B_, 'SINGAPOUR', 30]]) { g.fillStyle = '#e8333a'; g.beginPath(); g.arc(p[0], p[1], 14, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); txt(l, p[0] + dx, p[1] + 44, 34, '#fff', 'center', 900, 8); }
  const [px, py] = P(pr), [qx, qy] = P(Math.min(1, pr + .01)); g.save(); g.translate(px, py); g.rotate(Math.atan2(qy - py, qx - px)); txt('✈', 0, 0, 64, '#fff', 'center', 800); g.restore();
  txt('10 800 KM', 0, 230, 46, '#ffd23f', 'center', 900); g.restore(); }
function polaroid(t, t0) { const k = seg(t, t0, t0 + .35); if (k <= 0) return; g.save(); g.translate(lerp(1300, 760, easeOut(k)), 520); g.rotate(lerp(.5, .1, easeOut(k))); card(0, 0, 380, 440, 8, '#fbfbf7', '#ddd', 2);
  const gr = g.createLinearGradient(0, -190, 0, 110); gr.addColorStop(0, '#ff9a5a'); gr.addColorStop(1, '#ffd8a0'); g.fillStyle = gr; g.fillRect(-165, -190, 330, 300); g.fillStyle = '#5a6a8a'; for (let i = 0; i < 3; i++) g.fillRect(-110 + i * 70, -90, 34, 200); g.fillRect(-140, -105, 270, 18); g.fillStyle = '#2a6a8a'; g.fillRect(-165, 70, 330, 40);
  txt('Singapour ♥', 0, 160, 34, '#333', 'center', 800); g.restore(); }
function snowglobe(x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#8a5a2a'; g.fillRect(-60, 40, 120, 40); g.fillStyle = 'rgba(180,220,255,.85)'; g.beginPath(); g.arc(0, -10, 70, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1c1c22'; g.stroke(); g.fillStyle = '#ccc'; g.fillRect(-14, -40, 28, 60); txt('PLASTIQUE', 0, 110, 30, '#fff', 'center', 900, 8); g.restore(); }
function overlays(t) {
  const at = i => w(i);
  // A. notifications qui tombent
  if (t < at(0) - .05) { g.save(); g.translate(540, 330); g.rotate(-.05); pill2('SALUT !', 0, 0, 90, '#ffd23f', '#1c1c22', pop(.1, t)); g.restore(); if (t > CAP[2].t + VO - .05) { g.save(); g.translate(540, 470); g.rotate(.04); pill2('MEHDI', 0, 0, 72, '#e8333a', '#fff', pop(CAP[2].t + VO, t)); g.restore(); } }
  if (t > at(0) - .05 && t < at(19) - .05) { const n = Math.min(6, 1 + Math.floor(Math.max(0, t - at(0) - .2) / .45)); for (let i = 0; i < n; i++) { const t0 = at(0) + .2 + i * .45; notif(i, 540, 210 + i * 130, pop(t0, t) * (t > at(9) ? 1 - seg(t, at(14) - .3, at(14)) : 1)); }
    if (t > at(14)) { g.save(); g.globalAlpha = 1 - seg(t, at(19) - .4, at(19) - .05); pill2('CASSE-TÊTE DE NOËL', 540, 330, 66, '#e8333a', '#fff', pop(at(14) + .3, t)); g.restore(); } }
  // B. réflexion
  if (t > at(19) && t < at(29)) { const [x, y] = headPx(moi, 1.3); thought(clamp(x + 120, 260, 820), clamp(y - 230, 260, 900), at(21), t, () => { txt('?', -40, 0, 150, '#1c1c22'); txt('?', 50, 20, 100, '#e8333a'); }); }
  if (t > at(29) && t < at(38)) { [[30, 'RÉFLÉCHI', 320, -.06, '#3a8dff'], [32, 'CHERCHÉ', 470, .05, '#ffd23f'], [36, 'UNE LISTE !', 620, -.04, '#2fbf71']].forEach(([i, s, y, r, c]) => { if (t > at(i)) { g.save(); g.translate(540, y); g.rotate(r); pill2(s, 0, 0, 64, c, '#1c1c22', pop(at(i), t)); g.restore(); } }); }
  if (t > at(38) && t < at(41)) { g.save(); g.globalAlpha = seg(t, at(39), at(39) + .3); pill2('VIDE.', 540, 300, 80, '#1c1c22', '#fff'); g.restore(); }
  if (t > at(43) && t < at(47)) { const q = project(V(ROOM.x + 3.75, 2.06, ROOM.z - 2.86)); const k = seg(t, at(44), at(44) + .5); g.save(); g.lineWidth = 12; g.strokeStyle = '#e8333a'; g.lineCap = 'round'; g.beginPath(); g.ellipse(q[0], q[1], 260, 120, -.05, -1.4, -1.4 + k * 6.6); g.stroke(); g.restore(); }
  // C. TV qui s'allume (transition)
  const tvOn = at(48); if (t > tvOn - .3 && t < tvOn + .3) { const k = seg(t, tvOn - .3, tvOn), k2 = seg(t, tvOn, tvOn + .3); g.save(); g.fillStyle = `rgba(0,0,0,${k < 1 ? k : 1 - k2})`; g.fillRect(0, 0, W, H); if (k2 > 0 && k2 < 1) { const hh = lerp(4, H, easeOut(k2)); g.fillStyle = `rgba(255,255,255,${1 - k2})`; g.fillRect(0, H / 2 - hh / 2, W, hh); } g.restore(); }
  // plateau
  if (t > at(48) && t < at(56)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('LE CADEAU IDÉAL', 0, 0, 72, '#ffd23f', '#1c1c22', pop(at(48) + .2, t)); g.restore(); }
  const propCard = (t0, t1, title, icon, xAt) => { if (t < t0 || t > t1) return; const k = pop(t0, t); g.save(); g.translate(540, 520); g.scale(k, k); g.rotate(-.03); card(0, 0, 640, 520, 40, '#ffffff'); icon(); txt(title, 0, 190, 58, '#1c1c22'); g.restore(); if (t > xAt) { cross2(800, 330, xAt, t); stamp('NON !', 540, 560, xAt, t, -.15, '#e8333a', 120); } };
  propCard(at(56), at(63) - .05, 'UN PULL DE NOËL ?', () => { g.fillStyle = '#c22'; g.beginPath(); g.moveTo(-150, -150); g.lineTo(-60, -170); g.lineTo(0, -140); g.lineTo(60, -170); g.lineTo(150, -150); g.lineTo(210, -30); g.lineTo(150, 0); g.lineTo(130, -60); g.lineTo(130, 120); g.lineTo(-130, 120); g.lineTo(-130, -60); g.lineTo(-150, 0); g.lineTo(-210, -30); g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1c1c22'; g.stroke();
    g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { g.save(); g.translate(-105 + i * 35, -10); g.rotate(.8); g.fillRect(-8, -8, 16, 16); g.restore(); } txt('★', 0, 60, 70, '#ffd23f'); }, at(62));
  propCard(at(63), at(68) - .05, 'UNE BOUGIE PARFUMÉE ?', () => { g.fillStyle = '#f4b8c8'; g.beginPath(); g.roundRect(-90, -80, 180, 200, 16); g.fill(); g.lineWidth = 6; g.strokeStyle = '#1c1c22'; g.stroke(); g.fillStyle = '#333'; g.fillRect(-4, -110, 8, 32); g.fillStyle = '#ffb030'; g.beginPath(); g.ellipse(0, -128, 16, 30, 0, 0, 7); g.fill(); txt('~', 50, -170, 60, '#999'); txt('~', -40, -200, 50, '#999'); }, at(66));
  if (t > at(68) && t < at(78)) { g.save(); g.globalAlpha = .5 + .5 * Math.sin(t * 10); pill2('ROULEMENT DE TAMBOUR…', 540, 300, 50, '#1c1c22', '#ffd23f'); g.restore(); }
  if (t > at(78) - .05 && t < at(79) + .3) { const k = pop(at(78), t, .3); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .45 * (1 - seg(t, at(78), at(78) + .5)); g.fillStyle = '#ffe08a'; g.fillRect(0, 0, W, H); g.restore();
    g.save(); g.translate(540, 360); g.scale(k, k); g.rotate(Math.sin(t * 8) * .03); txt("L'ARGENT", 0, 0, 190, '#ffd23f', 'center', 900, 30); txt('★', -420, -120, 90, '#fff'); txt('★', 420, 110, 70, '#fff'); g.restore(); }
  if (t > at(79) && t < at(84)) { const items = [[80, 'CASH', 380], [82, 'VIREMENT', 560]]; items.forEach(([i, s, y]) => { if (t > at(i) - .05) { g.save(); g.translate(500, y); g.scale(pop(at(i), t), pop(at(i), t)); card(0, 0, 560, 130, 34, '#ffffff'); txt(s, -40, 4, 72, '#1c1c22'); g.restore(); check2(840, y, at(i) + .1, t); } }); }
  if (t > at(84) && t < at(93)) { g.save(); g.translate(500, 380); const k = pop(at(84), t); g.scale(k, k); card(0, 0, 560, 130, 34, '#ffffff'); txt('CHÈQUE', -40, 4, 72, '#1c1c22'); g.restore(); cross2(840, 380, at(86), t); if (t > at(89)) stamp('REFUSÉ', 540, 620, at(89), t); }
  // billet qui vole vers la caméra (plateau -> garage)
  { const t0 = we(92) - .1, t1 = at(93) + .35; if (t > t0 && t < t1) { const k = seg(t, t0, t1); billImg(540 + Math.sin(k * 6) * 120, lerp(1100, 800, k), lerp(.6, 9, Math.pow(k, 1.6)), k * 2.5); } }
  // garage
  if (t > at(104) && t < at(108)) { g.save(); g.translate(540, 300); g.rotate(-.05); pill2('VIDANGE', 0, 0, 72, '#f2c230', '#1c1c22', pop(at(104), t)); g.restore(); check2(820, 300, at(106), t); }
  if (t > at(109) && t < at(112)) { g.save(); g.translate(540, 300); g.rotate(.04); pill2('BOUGIES', 0, 0, 72, '#ffffff', '#1c1c22', pop(at(109), t)); g.restore(); check2(800, 300, at(110), t); }
  if (t > at(112) && t < at(115)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2("BOBINES D'ALLUMAGE", 0, 0, 62, '#ffffff', '#1c1c22', pop(at(112), t)); g.restore(); check2(920, 300, at(114), t); }
  if (t > at(115) && t < at(122)) { const k = pop(at(117), t); g.save(); g.translate(540, 360); g.scale(k, k); txt('♥', 0, 0, 220 + Math.sin(t * 9) * 14, '#e8333a', 'center', 800, 14); g.restore(); }
  // billet -> billet d'avion (garage -> ciel)
  { const t0 = at(133) - .55, t1 = at(133) + .45; if (t > t0 && t < t1) { const k = seg(t, t0, t1); if (k < .5) billImg(540, lerp(1000, 900, k), lerp(.8, 4, k * 2), k * 3); else ticketImg(540, 900, lerp(1.6, .2, (k - .5) * 2) + .0, (k - .5) * -1.5); } }
  if (t > at(138) && t < at(142)) { const k = pop(at(138), t); g.save(); g.translate(540, 330); g.scale(k, k); g.rotate(-.04); pill2('DIRECTION SINGAPOUR', 0, 0, 62, '#e8333a', '#fff'); g.restore(); }
  worldMap(t, at(143) - .1, at(152) - .05);
  if (t > at(152) && t < at(155)) { [['BILLET D\'AVION', 0], ['LOGEMENT', .3], ['LA VIE LÀ-BAS', .6]].forEach(([s, d], i) => { if (t > at(152) + d) { g.save(); g.translate(540, 260 + i * 120); g.rotate((i - 1) * .05); pill2(s + '  €€€', 0, 0, 56, '#ffffff', '#e8333a', pop(at(152) + d, t)); g.restore(); } }); }
  if (t > at(155) && t < at(161)) { g.save(); g.translate(540, 300); pill2('CHAQUE BILLET COMPTE', 0, 0, 58, '#2fbf71', '#fff', pop(at(156), t)); g.restore(); }
  if (t > at(164) && t < at(173)) { if (t < at(164) + .25) { g.save(); g.fillStyle = `rgba(255,255,255,${1 - seg(t, at(164), at(164) + .25)})`; g.fillRect(0, 0, W, H); g.restore(); } polaroid(t, at(164) + .05); if (t > at(168)) { snowglobe(260, 900, 1.8 * pop(at(168), t)); cross2(260, 880, at(170), t); } }
  // la vie
  [[182, 'SORTIES', '#7a5bd6'], [186, 'BON RESTO', '#e8333a'], [189, 'IMPRÉVU', '#3a8dff'], [192, "PLEIN D'ESSENCE", '#2fa04a']].forEach(([i, s, c], j, arr) => { const end = j + 1 < arr.length ? at(arr[j + 1][0]) : at(201) - .1; if (t > at(i) && t < end) { g.save(); g.translate(540, 300); g.rotate(j % 2 ? .04 : -.04); pill2(s, 0, 0, 70, c, '#fff', pop(at(i), t)); g.restore(); } });
  // final
  if (t > at(210) - .05 && t < at(214)) { const k = pop(at(210), t, .35); g.save(); g.translate(540, 470); g.scale(k, k); g.rotate(-.05); txt('JOYEUX', 0, -100, 150, '#ffffff', 'center', 900, 26); txt('NOËL !', 0, 70, 190, '#e8333a', 'center', 900, 28); txt('★', -380, -180, 80, '#ffd23f'); txt('★', 390, 150, 70, '#ffd23f'); g.restore(); }
  if (t > at(218)) { const q = project(cheque.getWorldPosition(V(0, 0, 0))); stamp('TOUJOURS REFUSÉ', q[0], q[1], at(218), t, -.2, '#e8333a', 70); }
}

const wr = i => CAP[Math.min(i, CAP.length - 1)].t + VO, wer = i => CAP[Math.min(i, CAP.length - 1)].e + VO;
let CH = [];
function buildChunks() { CH = []; let cur = []; CAP.forEach((c, i) => { cur.push(i); if (/[.,!?:…]$/.test(c.w) || cur.length >= 3) { CH.push(cur); cur = []; } }); if (cur.length) CH.push(cur); }
function caption(t) { let ci = -1; for (let k = 0; k < CH.length; k++) if (wr(CH[k][0]) - .05 <= t) ci = k; if (ci < 0) return; const ch = CH[ci]; if (t > wer(ch[ch.length - 1]) + .5) return;
  const words = ch.map(i => CAP[i].w.toUpperCase()), size = 76; g.save(); g.font = `900 ${size}px 'Inter Display'`; const sp = 40, ws = words.map(s => g.measureText(s).width); const tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  const sc = Math.min(1, 980 / tot) * (1 + .1 * (1 - easeOut((t - wr(ch[0]) + .05) / .15))); g.translate(540, 1560); g.scale(sc, sc); let x = -tot / 2; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  ch.forEach((i, j) => { const act = t >= wr(i) - .05; g.save(); g.translate(x + ws[j] / 2, 0); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 14; g.shadowOffsetY = 4; g.lineWidth = 18; g.strokeStyle = '#000'; g.strokeText(words[j], 0, 0); g.shadowColor = 'transparent'; g.fillStyle = act ? '#ffd23f' : '#fff'; g.fillText(words[j], 0, 0); g.restore(); x += ws[j] + sp; }); g.restore(); }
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
  
  composer.render();
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(glc, 0, 0, W, H);
  overlays(t);
  const v = g.createRadialGradient(540, 900, 600, 540, 960, 1300); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  caption(t);
  if (t > END - .5) { g.fillStyle = `rgba(0,0,0,${clamp((t - END + .5) / .5)})`; g.fillRect(0, 0, W, H); }
};
window.ready = Promise.resolve().then(() => { window.__ready = true; });
window.__loaded = true;