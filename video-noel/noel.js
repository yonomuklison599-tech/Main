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
