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

// ---------------------------------------------------------------- chronologie
const w = i => CAP[Math.min(i, CAP.length - 1)].t + VO, we = i => CAP[Math.min(i, CAP.length - 1)].e + VO;
let CAMI_ = 5, SHAKE = 0;
function update(t) {
  ALL2.forEach(c => { c.visible = false; c.scale.setScalar(1); c.userData.badge.visible = false; }); PROPS.forEach(p => p.visible = false); GIFTS.forEach(o => o.visible = false); beerRow.forEach(b => b.visible = false);
  snowIm.visible = false; PULLS.forEach(p => p.visible = false); brokenP.visible = false; faridPlate.visible = true; fallBall.visible = false; CAMI_ = 5; SHAKE = 0; SEPIA = 0;
  tableItems.forEach(it => { it.o.position.y = it.y; it.o.rotation.x = 0; }); faridChair.position.x = 4.45; samTree.rotation.z = 0;
  const S = (a, b) => t >= w(a) && t < w(b);
  if (mixerDrum) mixerDrum.rotation.y = t * 2.2; fenceLights.forEach((b, i) => b.visible = ((Math.floor(t * 3) + i) % 3) !== 0);
  // A. chantier
  if (t < w(51)) { const C_ = CHT;
    place2(faridC, C_.x + .2, 0, C_.z + .4, .1); pose3(faridC, t < w(29) ? (t > w(22) ? 'rage' : 'crossed') : 'shovel', t); faridShovel.visible = t >= w(29);
    setFace2(faridC, 'grumpy', t < we(50) && Math.abs(Math.sin(t * 3)) > .2 && t < w(29), t); if (t >= w(29)) setFace2(faridC, 'grumpy', false, t);
    // collègues souriants
    const cs = [[C_.x - 3.2, C_.z - .6, .5, 'idle'], [C_.x + 3.4, C_.z - .4, -.6, t > w(38) ? 'wave' : 'idle'], [C_.x - 5.8, C_.z + .8, .9, 'idle']];
    COLL.forEach((c, i) => { place2(c, cs[i][0], 0, cs[i][1], cs[i][2]); pose3(c, cs[i][3], t + i); setFace2(c, i === 1 && t > w(38) ? 'laugh' : 'happy', false, t); });
    if (t > w(38) && t < w(51)) { const c = COLL[1]; c.position.set(C_.x + 2.6, 0, C_.z + .6); c.rotation.y = -.35; } }
  // A2. « habiller tout le chantier » : tout le monde en pull moche
  if (S(88, 101)) { const C_ = CHT; place2(faridC, C_.x + .2, 0, C_.z + .4, .1); pose3(faridC, 'crossed', t); setFace2(faridC, 'grumpy', false, t);
    const cs = [[C_.x - 2.6, C_.z - .2, .4], [C_.x + 2.8, C_.z - .3, -.4], [C_.x - 5.0, C_.z + .6, .7]]; COLL.forEach((c, i) => { place2(c, cs[i][0], 0, cs[i][1], cs[i][2]); pose3(c, 'cheer', t + i * .4); setFace2(c, 'laugh', false, t); PULLS[i].visible = t > w(91) + i * .15; }); }
  // B. salle à manger
  const atTable = S(51, 79) || S(101, 128);
  if (atTable) { const R_ = SAM; const fam = [[maman, -1.3, -3.35, 0], [soeur, 1.3, -3.35, 0], [moi, -4.45, -1, Math.PI / 2]];
    fam.forEach(([c, x, z, ry]) => { place2(c, R_.x + x, .475, R_.z + z, ry); pose3(c, 'sitT', t + x); setFace2(c, 'smile', false, t); });
    if (S(56, 62)) { pose3(moi, 'sitPoint', t); setFace2(moi, 'happy', true, t); }
    const standing = t >= w(101) - .3 && t < w(118) + .2; const stK = seg(t, w(101) - .3, w(101));
    if (!standing) { place2(farid, R_.x + 4.45, .475, R_.z - 1, -Math.PI / 2); pose3(farid, t >= w(123) ? 'sitArms' : 'sitT', t); setFace2(farid, t >= w(123) ? 'smug' : 'grumpy', false, t); }
    else { faridChair.position.x = 4.45 + .8 * ease(stK); place2(farid, R_.x + lerp(4.45, 4.15, ease(stK)), lerp(.475, 0, ease(stK)), R_.z - 1, -Math.PI / 2);
      const slamT = we(117) - .05; const k = t < slamT - .35 ? 0 : seg(t, slamT - .35, slamT);
      if (t < w(113) - .1) { pose3(farid, 'rage', t); } else pose3(farid, 'slam', t, k);
      if (stK < 1) { const { legs, root } = farid.userData; legs[0].rotation.x = legs[1].rotation.x = -1.5 * (1 - ease(stK)); root.position.y = -1.45 * .5 * (1 - ease(stK)); }
      setFace2(farid, t > slamT + .6 ? 'neutral' : 'grumpy', t < slamT, t);
      // BAM : tout saute, le sapin tremble, une boule tombe
      if (t > slamT) { const e = t - slamT; SHAKE = Math.max(0, 1 - e / .5); tableItems.forEach((it, i) => { const h = Math.max(0, Math.sin(Math.min(Math.PI, e * 9 / it.k))) * .22 * it.k; it.o.position.y = it.y + (e * 9 / it.k < Math.PI ? h : 0); it.o.rotation.x = e < .35 ? Math.sin(e * 40 + i) * .15 : 0; });
        samTree.rotation.z = Math.sin(e * 22) * .06 * Math.max(0, 1 - e / 1.2); fam.forEach(([c]) => setFace2(c, 'shock', false, t));
        faridPlate.visible = false; brokenP.visible = true; brokenP.userData.P.forEach((p, i) => { const d = Math.min(1, e * 6) * .09; p.position.set(Math.cos(p.userData.dir) * d, 0, -Math.sin(p.userData.dir) * d); p.rotation.y = 0; });
        fallBall.visible = true; const fb = Math.min(1, e / .55); fallBall.position.set(R_.x - 6.5 + .9, lerp(2.4, .13, fb * fb), R_.z - 5.2 + .5); } }
    if (t >= w(118)) { faridPlate.visible = false; brokenP.visible = true; brokenP.userData.P.forEach(p => p.position.set(Math.cos(p.userData.dir) * .09, 0, -Math.sin(p.userData.dir) * .09)); fallBall.visible = true; fallBall.position.set(R_.x - 5.6, .13, R_.z - 4.7); fam.forEach(([c]) => setFace2(c, t > w(123) ? 'worried' : 'shock', false, t)); } }
  // B2. flash-back des cadeaux (sépia léger), empilés devant Farid
  if (S(62, 79)) { SEPIA = .5; const R_ = SAM; const at = [68, 70, 72, 74, 76];
    at.forEach((i, j) => { if (t < w(i)) return; const o = GIFTS[j]; o.visible = true; const k = easeBack(seg(t, w(i), w(i) + .25)); o.scale.setScalar((j === 1 ? 1 : j === 3 ? 1 : 1.4) * k); o.position.set(R_.x + 2.3 - (j % 2) * .3, TABLE_Y + .07, R_.z - 2.4 + j * .7); o.rotation.y = (j - 2) * .2; }); }
  // B3. la cave-musée
  if (S(79, 88)) { const C_ = CAVE; place2(farid, C_.x + 2.2, 0, C_.z - 1.6, -.4); pose3(farid, 'crossed', t); setFace2(farid, 'grumpy', false, t); }
  // C. le Chiquito
  if (S(128, 134)) { const R_ = RUE; const k = seg(t, w(128), w(134)); place2(farid, R_.x - 4 + k * 6.5, 0, R_.z - 2.5, Math.PI / 2); pose3(farid, 'walk', t); setFace2(farid, 'smug', false, t); animSnow(t, V(R_.x, 0, R_.z - 1), 26, 10, 10); }
  if (t >= w(134)) { const B_ = BAR; const end = t >= w(220);
    place2(patron, B_.x - 2.6, 0, B_.z - 3.4, .25); setFace2(patron, 'happy', false, t); pose3(patron, t < w(158) ? 'pour' : 'idle', t); patronBeer.visible = t < w(158);
    place2(farid, B_.x + .9, .84, B_.z - .8, 0);
    const drinking = (t > w(158) && t < w(173)) || end; pose3(farid, drinking ? 'drink' : t > w(173) && t < w(199) ? 'talkHand' : 'sitT', t, drinking ? Math.max(0, Math.sin((t - w(158)) * 1.3)) : 0);
    if (end) { pose3(farid, t < w(223) ? 'cheersUp' : 'drink', t, t < w(223) ? 0 : Math.max(0, Math.sin((t - w(223)) * 1.4))); }
    { const { legs, root } = farid.userData; legs[0].rotation.x = legs[1].rotation.x = -1.5; root.position.y = -1.45 * .5; }
    faridBeer.visible = t > w(145); setFace2(farid, t > w(134) && t < w(173) ? 'smile' : t >= w(223) && t < w(227) ? 'grumpy' : t >= w(227) ? 'smug' : 'neutral', false, t);
    const cp = [[B_.x - 1.2, B_.z + .6, 1.1], [B_.x + 3.0, B_.z + .6, -1.1], [B_.x + 4.6, B_.z - .6, -1.5]];
    COP.forEach((c, i) => { place2(c, cp[i][0], 0, cp[i][1], cp[i][2]); const toast = (t > w(134) && t < w(145)) || t > w(206); pose3(c, toast ? 'cheersUp' : 'drink', t + i * .5, toast ? 0 : .15); COPBEER[i].visible = true; setFace2(c, toast ? 'laugh' : 'happy', false, t); });
    place2(inconnu, B_.x + 7.2, 0, B_.z + 2.6, -2.4); pose3(inconnu, t > w(213) ? 'cheersUp' : 'idle', t); inconnuBeer.visible = true; setFace2(inconnu, t > w(213) ? 'smile' : 'neutral', false, t);
    if (t > w(180)) beerRow.forEach((b, i) => { b.visible = t > w(180) + i * .12; }); }
  // verres toujours droits (sauf légère inclinaison quand il boit)
  scene.updateMatrixWorld(true); [faridBeer, patronBeer, inconnuBeer, ...COPBEER].forEach(b => { if (!b.visible) return; const q = b.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); b.quaternion.copy(q); });
}
// ---------------------------------------------------------------- plans
const FR = { macro: [2.6, .15, 34], cu: [5.0, .25, 32], mcu: [6.6, .45, 36], ms: [8.6, 1.0, 38], fs: [13, 2.2, 40], ws: [20, 4, 44], grp: [15, 3, 40] };
const SUBJ = { farid: () => (farid.visible ? farid : faridC), coll: () => COLL[1], patron: () => patron, moi: () => moi, inconnu: () => inconnu };
function buildShots() {
  const S = []; const A = (i, subj, fr, yaw = 0, part, move = 'push', dt = 0) => S.push({ t: (i < 0 ? 0 : w(i)) + dt, subj, fr, yaw, part, move });
  const C_ = CHT, R_ = SAM, K_ = CAVE, B_ = BAR, U_ = RUE;
  A(-1, 'farid', 'ms', 20, 'body', 'push'); A(3, 'farid', 'mcu', -10, null, 'static'); A(8, `@${C_.x - 2.4},1.2,${C_.z - 2.6}`, 'cu', 20, null, 'push'); A(13, `@${C_.x},3.0,${C_.z - 5.9}`, 'ms', 0, null, 'pan'); A(17, 'coll', 'ms', 0, 'body', 'push');
  A(22, 'farid', 'cu', 0, null, 'push'); A(29, 'farid', 'fs', 30, 'body', 'push'); A(32, `@${C_.x + 5.2},1.6,${C_.z - 1.5}`, 'fs', 20, null, 'pan'); A(35, 'farid', 'mcu', -15, null, 'static');
  A(38, 'coll', 'ms', 0, 'body', 'push'); A(49, 'coll', 'mcu', 0, null, 'static'); A(50, 'farid', 'cu', 0, null, 'push');
  A(51, 'farid', 'ms', 35, 'body', 'push'); A(56, 'moi', 'mcu', -35, null, 'static'); A(62, 'farid', 'mcu', 35, null, 'push');
  A(68, `@${R_.x + 2.6},${TABLE_Y + .5},${R_.z - 1}`, 'ms', 0, null, 'push'); A(79, `@${K_.x},2.2,${K_.z - 3}`, 'fs', 0, null, 'pan'); A(84, 'farid', 'mcu', 10, null, 'push');
  A(88, `@${C_.x - 1},1.8,${C_.z}`, 'fs', 0, null, 'push'); A(95, 'farid', 'mcu', 0, null, 'static');
  A(101, 'farid', 'ms', 35, 'body', 'push'); A(106, 'farid', 'mcu', 30, null, 'push'); A(110, 'farid', 'cu', 25, null, 'push'); A(113, `@${R_.x + 3.5},2.1,${R_.z - 1}`, 'fs', 0, null, 'static', -.1);
  A(118, `@${R_.x + 3.0},${TABLE_Y + .1},${R_.z - 1}`, 'cu', 0, null, 'topPush'); A(120, 'farid', 'mcu', 35, null, 'static'); A(123, 'farid', 'cu', 30, null, 'push');
  A(128, `@${U_.x},3.4,${U_.z - 5}`, 'fs', 0, null, 'push'); A(134, `@${B_.x},2.2,${B_.z - 1.5}`, 'fs', 0, null, 'push'); A(141, 'patron', 'mcu', 10, null, 'push'); A(145, 'farid', 'ms', 0, 'body', 'push');
  A(150, 'patron', 'mcu', 0, null, 'static'); A(158, 'farid', 'mcu', 0, null, 'push'); A(168, 'farid', 'ms', 20, 'body', 'static');
  A(173, 'farid', 'mcu', -10, null, 'push'); A(180, `@${B_.x},${COUNTER_Y + .4},${B_.z - 1.75}`, 'ms', 0, null, 'pan'); A(185, `@${B_.x},2.2,${B_.z - 1}`, 'fs', 0, null, 'push'); A(190, 'farid', 'mcu', 10, null, 'static');
  A(199, 'farid', 'ms', 15, 'body', 'push'); A(206, `@${B_.x + 1},2.2,${B_.z - .5}`, 'fs', 0, null, 'pan'); A(213, 'inconnu', 'mcu', 0, null, 'push');
  A(220, 'farid', 'ms', 0, 'body', 'push'); A(223, 'farid', 'mcu', 0, null, 'static'); A(227, 'farid', 'cu', 0, null, 'push');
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
  if (sh.move === 'top' || sh.move === 'topPush') cam = p.clone().addScaledVector(dir, d * .3).add(V(0, d * .95, 0));
  const toCam = cam.clone().sub(look), L = toCam.length(); RAY.set(look, toCam.normalize()); RAY.far = L;
  const hit = RAY.intersectObjects(BLOCKERS, false)[0]; if (hit && hit.distance > .5) cam = look.clone().addScaledVector(toCam, Math.max(1.0, hit.distance - .3));
  // figurants entre la caméra et le sujet : masqués
  const sub = sp.ch, seg3 = look.clone().sub(cam), sl = seg3.length(); seg3.normalize();
  for (const c of ALL2) { if (!c.visible || c === sub) continue; const ctr = c.userData.torso.getWorldPosition(V(0, 0, 0)), hp = c.userData.hd.getWorldPosition(V(0, 0, 0));
    for (const q of [ctr, hp]) { const rel = q.clone().sub(cam), along = rel.dot(seg3); if (along < .2 || along > sl - .8) continue; if (rel.addScaledVector(seg3, -along).length() < 1.3) { c.visible = false; break; } } }
  if (SHAKE > 0) { cam.x += Math.sin(t * 90) * .12 * SHAKE; cam.y += Math.cos(t * 77) * .1 * SHAKE; }
  return { p: cam, c: look, f: fov };
}
function project(v) { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, p.z]; }
