// Studio : planche de personnage (validation avant vidéo)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
await Promise.all([document.fonts.load("900 64px 'Inter Display'")]);
const P = new URLSearchParams(location.search); const W = +(P.get('w') || 900), H = +(P.get('h') || 1200);
const cv = document.getElementById('c'); cv.width = W; cv.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
{ const c = document.createElement('canvas'); c.width = 4; c.height = 512; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#20283a'); g.addColorStop(.65, '#4a5874'); g.addColorStop(1, '#2a3246'); x.fillStyle = g; x.fillRect(0, 0, 4, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; }
const camera = new THREE.PerspectiveCamera(30, W / H, .01, 200);
const key = new THREE.DirectionalLight(0xfff1e0, 2.4); key.position.set(3, 6, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 6, bottom: -1 }); key.shadow.bias = -.0005; scene.add(key);
const rimL = new THREE.DirectionalLight(0x9ec8ff, 2.0); rimL.position.set(-4, 4, -4); scene.add(rimL); scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x4a4038, .7));
const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.MeshStandardMaterial({ color: '#46506a', roughness: .9 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)); const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, metalness: 0, ...o });
const box = (w, h, d, m, r = 0) => { const geo = r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d); const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; return o; };
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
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
const FAM = { catherine: makeCatherine(), franck: makeFranck(), anaelle: makeAnaelle(), bernard: makeBernard(), marierose: makeMarieRose() }; const mona = makeMona(), lilly = makeLillyBeth();
Object.values(FAM).forEach(c => { c.userData.badge.visible = false; c.visible = false; });
const EXPR = { catherine: 'neutral', franck: 'focus', anaelle: 'smug', bernard: 'smile', marierose: 'happy' }; const LASH = { catherine: 1, anaelle: 1, marierose: 1 };

// --- Morgane : cheveux violets, grosses lunettes carrées arrondies marron clair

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
FAM.jeanpaul = makeJeanPaul(); FAM.jeanpaul.userData.badge.visible = false; FAM.jeanpaul.visible = false; EXPR.jeanpaul = 'neutral'; FAM.morgane = makeMorgane('cuir'); FAM.morganeG = makeMorgane('gris'); FAM.morganeG.userData.badge.visible = false; FAM.morganeG.visible = false; EXPR.morganeG = 'smile'; LASH.morganeG = 1; FAM.morgane.userData.badge.visible = false; FAM.morgane.visible = false; EXPR.morgane = 'smile'; LASH.morgane = 1;
window.shot = (view) => { const W_ = cv.width, H_ = cv.height;
  if (view === 'morganeFull' || view === 'morganeGFull' || view === 'jpFull') { const key = view === 'morganeFull' ? 'morgane' : view === 'jpFull' ? 'jeanpaul' : 'morganeG'; Object.entries(FAM).forEach(([n, c]) => c.visible = n === key); mona.visible = lilly.visible = false; const c = FAM[key]; c.position.set(0, 0, 0); c.userData.faceM.map = faceTex2(key === 'jeanpaul' ? 'neutral' : 'smile', c.userData.iris, 0, key !== 'jeanpaul', null); pose2(c, 'idle', 1.3); camera.position.set(1.5, 2.0, 8.5); camera.lookAt(0, 1.55, 0); camera.fov = 30; }
  else if (view === 'group') { const order = ['bernard', 'marierose', 'catherine', 'franck', 'anaelle']; order.forEach((k, i) => { const c = FAM[k]; c.visible = true; c.position.set(-4.4 + i * 2.2, 0, 0); c.rotation.y = 0; c.userData.faceM.map = faceTex2(EXPR[k], c.userData.iris, 0, !!LASH[k], null); pose2(c, 'idle', 1.3 + i); });
    mona.position.set(-1.0, 0, 1.6); mona.rotation.y = .4; lilly.position.set(1.4, 0, 1.7); lilly.rotation.y = -.5; mona.visible = lilly.visible = true;
    camera.position.set(0, 2.0, 12.2); camera.lookAt(0, 1.75, 0); camera.fov = 30; }
  else { const k = view; Object.entries(FAM).forEach(([n, c]) => c.visible = n === k); mona.visible = lilly.visible = false; const c = FAM[k]; c.position.set(0, 0, 0); c.rotation.y = 0; c.userData.faceM.map = faceTex2(EXPR[k], c.userData.iris, 0, !!LASH[k], null); pose2(c, 'idle', 1.3);
    c.updateMatrixWorld(true); const hp = c.userData.hd.getWorldPosition(V(0, 0, 0)); camera.position.set(hp.x + .5, hp.y - .05, hp.z + 3.9); camera.lookAt(hp.x, hp.y - .15, hp.z); camera.fov = 32; }
  camera.aspect = W_ / H_; camera.updateProjectionMatrix(); renderer.render(scene, camera); return cv.toDataURL('image/jpeg', .93); };
window.__ready = true;
