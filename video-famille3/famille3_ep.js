// ---------------------------------------------------------------- PARTIE 3 : « L'ALLER SIMPLE »
const META = __META__; const LS = META.LS;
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
