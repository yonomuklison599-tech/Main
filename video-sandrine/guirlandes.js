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
