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
// ---------------------------------------------------------------- PARTIE 2 : accessoires
const META = {"LS": [0, 10, 15, 23, 35, 58, 59, 68, 78, 88, 91, 99, 112, 129, 136, 145, 153, 155, 163, 171, 181, 187, 190, 198, 203, 207, 210, 214, 219, 223, 234, 238, 246, 250, 261, 273, 281, 288, 295, 311, 316, 318, 329, 344, 352, 355, 358, 362, 367, 374, 381, 385, 387], "N2O": [0, 1, 2, 3, -1, -1, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, -1, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, -1, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, -1, -1, -1, 40, 41, 42, 43, 44, 45], "SPK": ["MEHDI", "FRANCK", "FARID", "CATHERINE", "MEHDI", "JEAN-PAUL", "SANDRINE", "CATHERINE", "MAMIE", "FARID", "MAMIE", "PAPI", "FRANCK", "MORGANE", "FRANCK", "FRANCK", "MEHDI", "JEAN-PAUL", "ANAËLLE", "FARID", "CATHERINE", "FARID", "ANAËLLE", "FARID", "ANAËLLE", "FARID", "SANDRINE", "ANAËLLE", "JEAN-PAUL", "ANAËLLE", "FARID", "ANAËLLE", "FARID", "CATHERINE", "MEHDI", "MEHDI", "ANAËLLE", "MORGANE", "MEHDI", "FRANCK", "TOUS", "FRANCK", "CATHERINE", "PAPI", "CATHERINE", "JEAN-PAUL", "FRANCK", "FARID", "SANDRINE", "MEHDI", "ANAËLLE", "FARID", "CATHERINE"]}; const LS = META.LS, N2O = META.N2O; const O2N = []; N2O.forEach((o, k) => { if (o >= 0) O2N[o] = k; });
const jeanpaul = makeJeanPaul(); jeanpaul.userData.badge.visible = false; jeanpaul.visible = false; CAST['JEAN-PAUL'] = jeanpaul; SPC['JEAN-PAUL'] = '#d8c098'; NAMES['JEAN-PAUL'] = 'JEAN-PAUL';
const GIFTS2 = []; const giftCol = ['#c8102a', '#1e5a3a', '#d8b060', '#2a64d8', '#7a3ab8', '#e87a3a', '#c8102a', '#1e5a3a', '#2a64d8'];
Object.entries(SEATS).forEach(([who, [x, z, ry]], i) => { const g_ = new THREE.Group(); const b = box(.7, .5, .6, mat(giftCol[i], { roughness: .5 }), .04); g_.add(b); const r1 = box(.72, .52, .1, mat('#f4e8c8', { metalness: .3, roughness: .4 })); g_.add(r1); const r2 = box(.1, .52, .62, mat('#f4e8c8', { metalness: .3, roughness: .4 })); g_.add(r2);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(.1, .035, 6, 12), mat('#f4e8c8')); bow.position.y = .3; g_.add(bow); const px = ry === -Math.PI / 2 ? x - 1.6 : x + .75, pz = z < -1 ? -1.55 : z > 0 ? -.45 : z - .7; g_.position.set(APT.x + px, TY + .32, APT.z + pz); g_.rotation.y = i * .4; g_.scale.setScalar(.75); scene.add(g_); g_.visible = false; GIFTS2.push(g_); });
const reindeerTex = canvasTex(256, 256, (c) => { c.fillStyle = '#b3122a'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#fff'; for (let x = 0; x < 256; x += 32) { c.save(); c.translate(x + 16, 22); c.rotate(.785); c.fillRect(-6, -6, 12, 12); c.restore(); c.save(); c.translate(x + 16, 234); c.rotate(.785); c.fillRect(-6, -6, 12, 12); c.restore(); }
  c.fillStyle = '#7a4a2a'; c.beginPath(); c.ellipse(128, 140, 46, 56, 0, 0, 7); c.fill(); c.fillRect(84, 60, 10, 40); c.fillRect(162, 60, 10, 40); c.fillRect(70, 60, 30, 8); c.fillRect(156, 60, 30, 8); c.fillStyle = '#fff'; c.beginPath(); c.arc(112, 125, 8, 0, 7); c.arc(144, 125, 8, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(112, 125, 4, 0, 7); c.arc(144, 125, 4, 0, 7); c.fill(); });
const faridPull = box(2.1, 2.02, 1.14, new THREE.MeshStandardMaterial({ map: reindeerTex, roughness: .9 }), .26); faridPull.position.y = 3; faridF.userData.root.add(faridPull); faridPull.visible = false;
const rNose = new THREE.Mesh(new THREE.SphereGeometry(.1, 12, 8), new THREE.MeshBasicMaterial({ color: '#ff2020', toneMapped: false })); rNose.position.set(0, 2.85, .6); faridF.userData.root.add(rNose); rNose.visible = false;
const UGLY = [catherine, franck, anaelle, papi, mamie, morgane, moi, sandF].map((ch, i) => { const p = box(2.1, 2.02, 1.14, new THREE.MeshStandardMaterial({ map: uglyTex, color: ['#ffffff', '#c8e8ff', '#e8ffc8', '#ffe8c8'][i % 4], roughness: .9 }), .26); p.position.y = 3; ch.userData.root.add(p); p.visible = false; return p; });
const morganeBook = attach(morgane, 1, bigBook('#7a3a1a', 'GASTRONOMIE'), -.75, .35, -1.2); morganeBook.scale.setScalar(.75);
const moiBook = attach(moi, 1, bigBook('#1a3a6a', 'GRAMMAIRE'), -.75, .35, -1.2); moiBook.scale.setScalar(.75);
const anaPhone = attach(anaelle, 1, phoneMesh(), -.45, .35, -1.0); anaPhone.scale.setScalar(.9);
const sandPhone = attach(sandF, 1, phoneMesh(), -.45, .5, -1.2);
const tolstoiBox = (() => { const g_ = new THREE.Group(); const m = mat('#b8885a', { roughness: .9 }); const base = box(1.6, .1, 1.2, m); base.position.y = .05; g_.add(base); for (const [w_, d, x, z] of [[1.6, .08, 0, .6], [1.6, .08, 0, -.6], [.08, 1.2, .8, 0], [.08, 1.2, -.8, 0]]) { const s_ = box(w_, .8, d, m); s_.position.set(x, .4, z); g_.add(s_); }
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .4), new THREE.MeshBasicMaterial({ map: canvasTex(256, 90, (c) => { c.fillStyle = '#b8885a'; c.fillRect(0, 0, 256, 90); c.fillStyle = '#3a2010'; c.font = "900 52px 'Inter Display'"; c.textAlign = 'center'; c.fillText('TOLSTOÏ', 128, 64); }) })); lb.position.set(0, .45, .65); g_.add(lb); g_.position.set(APT.x - 9, 0, APT.z + 1.5); scene.add(g_); return g_; })();
// ---------------------------------------------------------------- chronologie
const w = i => CAP[Math.min(i, CAP.length - 1)].t + VO, we = i => CAP[Math.min(i, CAP.length - 1)].e + VO;
const lnN = k => w(LS[k]); const ln = k => lnN(O2N[k]);
let CAMI_ = 5, SHAKE = 0;
function speakerAt(t) { let s = null; for (const c of CAP) { if (c.t + VO - .05 <= t && t <= c.e + VO + .15) s = c.sp; if (c.t + VO > t) break; } return s; }
function lineN(t) { let k = 0; for (let j = 0; j < LS.length; j++) if (t >= lnN(j) - .05) k = j; return k; }
function lineAt(t) { let k = lineN(t); while (k > 0 && N2O[k] < 0) k--; return N2O[k]; }
function seatChar(key, ch, pose = 'sitT', t = 0, expr = 'smile') { const [x, z, ry] = SEATS[key]; place2(ch, APT.x + x, seatY(ch), APT.z + z, ry); pose5(ch, pose, t); sit(ch); setFace2(ch, expr, false, t); }
function update(t) {
  ALL2.forEach(c => { c.visible = false; c.scale.setScalar(1); c.userData.badge.visible = false; }); PROPS.forEach(p => p.visible = false); mona.visible = lilly.visible = false; antlers.visible = false; bread.visible = false; snowIm.visible = false;
  CAMI_ = 5; SHAKE = 0; SEPIA = 0; const A = APT; const L = lineAt(t);
  setBooks(t, -1); PAPERS.forEach(p => p.visible = false); foodPile.visible = false; GIFTS2.forEach((g_, i) => { g_.visible = L >= 4 && L < 31; g_.position.y = TY + .32 + (L === 4 ? Math.abs(Math.sin(t * 6 + i)) * .1 : 0); });
  UGLY.forEach(p => p.visible = L >= 7); faridPull.visible = L >= 40; rNose.visible = L >= 40 && Math.floor(t * 4) % 2 === 0;
  const P = { PAPI: 'sitT', MAMIE: 'sitT', FRANCK: 'sitT', CATHERINE: 'sitT', 'ANAËLLE': 'sitT', SANDRINE: 'sitT', FARID: 'sitArms', MORGANE: 'sitT', MEHDI: 'sitT' };
  const E = { PAPI: 'smile', MAMIE: 'happy', FRANCK: 'focus', CATHERINE: 'neutral', 'ANAËLLE': 'smug', SANDRINE: 'happy', FARID: 'grumpy', MORGANE: 'happy', MEHDI: 'smile' };
  if (L <= 3) { E.MEHDI = 'sad'; E.FARID = 'grumpy'; if (L === 3) { E.CATHERINE = 'focus'; P.CATHERINE = 'sitPoint'; E.FARID = 'worried'; } }
  if (L === 4) { E.SANDRINE = 'laugh'; P.SANDRINE = 'cheer'; } if (L === 5) { E.CATHERINE = 'focus'; P.CATHERINE = 'sitPoint'; E.SANDRINE = 'shock'; }
  if (L >= 6 && L <= 9) { E.MAMIE = 'laugh'; if (L === 7) E.FARID = 'sad'; if (L === 9) { E.PAPI = 'laugh'; P.PAPI = 'clap'; } }
  if (L >= 10 && L <= 14) { P.FRANCK = 'present'; E.FRANCK = 'focus'; if (L >= 10 && L <= 12) { P.MORGANE = 'holdBook'; morganeBook.visible = true; E.MORGANE = L === 12 ? 'shock' : 'happy'; } if (L >= 13) { P.MEHDI = 'holdBook'; moiBook.visible = true; E.MEHDI = 'sad'; } }
  if (L >= 15 && L <= 24) { E['ANAËLLE'] = L === 21 || L === 24 ? 'smug' : 'happy'; if (L === 16) E.FARID = 'worried'; if (L === 17) { E.CATHERINE = 'focus'; P.CATHERINE = 'sitPoint'; } if (L === 18) E.FARID = 'sad';
    if (L >= 19 && L <= 20) { E.FARID = L === 20 ? 'tender' : 'shock'; } if (L === 22) { E.FARID = 'grumpy'; P.FARID = 'rage'; } if (L === 23) { E.SANDRINE = 'laugh'; P.SANDRINE = 'laughBend'; E['ANAËLLE'] = 'laugh'; P['ANAËLLE'] = 'laughBend'; } }
  if (L >= 25 && L <= 30) { if (L <= 27) { P['ANAËLLE'] = 'earHand'; anaPhone.visible = true; E['ANAËLLE'] = 'focus'; } E.FARID = L >= 26 ? (L === 28 ? 'cry' : 'shock') : 'worried'; if (L === 29) { E.CATHERINE = 'smug'; } if (L === 30) { E['ANAËLLE'] = 'laugh'; E.FARID = 'grumpy'; E.MEHDI = 'laugh'; } }
  if (L >= 31 && L <= 33) { E.MEHDI = L === 31 ? 'happy' : 'sad'; if (L === 32) { P['ANAËLLE'] = 'present'; E['ANAËLLE'] = 'smug'; } if (L === 33) { E.MORGANE = 'laugh'; } }
  if (L >= 36 && L <= 37) Object.keys(E).forEach(k => { if (k !== 'FRANCK') { E[k] = 'laugh'; P[k] = 'laughBend'; } });
  if (L === 37) E.FRANCK = 'neutral';
  if (L === 38) { E.CATHERINE = 'focus'; } if (L === 39) { E.PAPI = 'shock'; P.PAPI = 'shrug'; }
  if (L >= 40) { E.FARID = 'grumpy'; } if (L === 41) { P.SANDRINE = 'phoneUp'; sandPhone.visible = true; E.SANDRINE = 'laugh'; }
  if (L >= 43) { E['ANAËLLE'] = 'smug'; } if (L === 44) { E.FARID = 'shock'; } if (L === 45) { E.CATHERINE = 'worried'; P.CATHERINE = 'migraine'; E.FARID = 'shock'; }
  Object.entries(CAST).forEach(([k, ch]) => { if (SEATS[k]) seatChar(k, ch, P[k], t + k.length, E[k]); });
  // Jean-Paul : toujours là, à un endroit différent selon le moment
  { const spots = [[-9.5, -6.8, .3], [-11.2, 4.2, 1.4], [10.4, -6.2, -.4], [8.6, -1.0, -1.57], [-7.6, -5.4, .5], [3.8, -5.6, .1], [11.8, 3.6, -1.2], [-12.4, -2.0, 1.4]]; const kN = lineN(t); const sp_ = spots[(Math.floor(kN / 3)) % spots.length]; place2(jeanpaul, A.x + sp_[0], 0, A.z + sp_[1], sp_[2]); pose5(jeanpaul, 'idle', t); setFace2(jeanpaul, 'neutral', false, t); }
  if (L === 4) { const [x, z] = SEATS.SANDRINE; place2(sandF, A.x + x, 0, A.z + z - .9, 0); pose5(sandF, 'cheer', t); setFace2(sandF, 'laugh', false, t); }
  if (L >= 10 && L <= 14) { const [x, z] = SEATS.FRANCK; place2(franck, A.x + x, 0, A.z + z - .9, 0); pose5(franck, 'present', t); setFace2(franck, 'focus', false, t); }
  // Lilly Beth dans le carton Tolstoï ; Mona sous la table
  lilly.visible = true; if (L >= 34 && L <= 37) { lilly.position.set(A.x - 9, .45 + (L >= 35 ? Math.abs(Math.sin(t * 3)) * .1 : 0), A.z + 1.5); lilly.rotation.y = .3; } else { lilly.position.set(A.x - 11.0, 1.0, A.z + 5.2); lilly.rotation.y = 1.4; }
  mona.visible = true; const ma = t * .4; mona.position.set(A.x + Math.cos(ma) * 7.8, 0, A.z - 1 + Math.sin(ma) * 3.4); mona.rotation.y = -ma + Math.PI;
  const sp = speakerAt(t); if (sp && CAST[sp] && CAST[sp].visible) { const ch = CAST[sp]; const ex = ch.userData.faceM.map; const cur = Object.keys(FACES2).find(key => FACES2[key] === ex) || ''; const e0 = ['laugh', 'happy', 'smile', 'shock', 'worried', 'grumpy', 'smug', 'focus', 'neutral', 'sad', 'tender', 'cry'].find(x => cur.startsWith(x)) || 'smile'; setFace2(ch, e0, true, t); }
  scene.updateMatrixWorld(true);
}
// ---------------------------------------------------------------- plans
const FR = { macro: [2.6, .15, 34], cu: [5.0, .25, 32], mcu: [6.6, .45, 36], ms: [8.6, 1.0, 38], fs: [13, 2.2, 40], ws: [22, 4, 44], grp: [16, 3.4, 40] };
const SUBJ = { jeanpaul: () => jeanpaul, mehdi: () => moi, farid: () => faridF, sandrine: () => sandF, catherine: () => catherine, franck: () => franck, anaelle: () => anaelle, papi: () => papi, mamie: () => mamie, morgane: () => morgane };
const SH = { MEHDI: 'mehdi', FARID: 'farid', SANDRINE: 'sandrine', CATHERINE: 'catherine', FRANCK: 'franck', 'ANAËLLE': 'anaelle', PAPI: 'papi', MAMIE: 'mamie', MORGANE: 'morgane' };
function buildShots() {
  const S = []; const A = (k, subj, fr, yaw = 0, part, move = 'push', dt = 0) => S.push({ t: (k < 0 ? 0 : ln(k)) + dt, subj, fr, yaw, part, move });
  const P = APT, T = `@${APT.x},${TY + .6},${APT.z - 1}`;
  const A2 = (kN, subj, fr, yaw = 0, part, move = 'push', dt = 0) => S.push({ t: lnN(kN) + dt, subj, fr, yaw, part, move });
  META.SPK.forEach((sp, kN) => { if (sp === 'TOUS') A2(kN, T, 'grp', 0, null, 'push'); else if (sp === 'JEAN-PAUL') A2(kN, 'jeanpaul', 'mcu', 0, null, 'push'); else { const k = N2O[kN]; const fr = sp === 'FARID' && [22, 28, 44].includes(k) ? 'cu' : 'mcu'; A2(kN, SH[sp], fr, ((kN % 3) - 1) * 12, null, kN % 2 ? 'static' : 'push'); } });
  A2(4, 'jeanpaul', 'ms', 0, 'body', 'push');
  A(-1, `@${P.x},3.2,${P.z - 6}`, 'ws', 0, null, 'pan'); A(0, `@${P.x},3.0,${P.z - 7.5}`, 'ws', 0, null, 'pan', .1); A(2, T, 'grp', 0, null, 'static', 1.6);
  A(4, 'sandrine', 'ms', 0, 'body', 'push'); A(6, T, 'grp', 0, null, 'push', 1.2); A(10, 'franck', 'ms', 0, 'body', 'push'); A(30, T, 'grp', 0, null, 'static');
  A(34, `@${P.x - 9},.9,${P.z + 1.5}`, 'ms', 0, null, 'push'); A(35, `@${P.x - 9},.9,${P.z + 1.5}`, 'mcu', 0, null, 'static', 1.2); A(40, 'farid', 'ms', 0, 'body', 'push'); A(42, T, 'grp', 0, null, 'push');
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
  const d = d0 * (sh.move === 'push' ? lerp(1.08, .92, ease(k)) : 1), yaw = face + sh.yaw * Math.PI / 180 + (sh.move === 'pan' ? lerp(-.18, .18, ease(k)) : 0);
  const dir = V(Math.sin(yaw), 0, Math.cos(yaw)); let cam = p.clone().addScaledVector(dir, d).add(V(0, h, 0)); const look = p.clone();
  const toCam = cam.clone().sub(look), L = toCam.length(); RAY.set(look, toCam.normalize()); RAY.far = L;
  const hit = RAY.intersectObjects(BLOCKERS, false)[0]; if (hit && hit.distance > .5) cam = look.clone().addScaledVector(toCam, Math.max(1.0, hit.distance - .3));
  const sub = sp.ch, seg3 = look.clone().sub(cam), sl = seg3.length(); seg3.normalize();
  if (sub) for (const c of ALL2) { if (!c.visible || c === sub) continue; const ctr = c.userData.torso.getWorldPosition(V(0, 0, 0)), hp = c.userData.hd.getWorldPosition(V(0, 0, 0));
    for (const q of [ctr, hp]) { const rel = q.clone().sub(cam), along = rel.dot(seg3); if (along < .2 || along > sl - .8) continue; if (rel.addScaledVector(seg3, -along).length() < 1.3) { c.visible = false; break; } } }
  if (SHAKE > 0) { cam.x += Math.sin(t * 90) * .12 * SHAKE; cam.y += Math.cos(t * 77) * .1 * SHAKE; }
  return { p: cam, c: look, f: fov };
}
function project(v) { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, p.z]; }
