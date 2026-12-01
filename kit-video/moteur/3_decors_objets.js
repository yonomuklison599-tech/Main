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


const ROOMENV = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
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
const glassM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .04, metalness: 0, transmission: .92, thickness: .05, ior: 1.45, transparent: true, opacity: .35, envMap: ROOMENV, envMapIntensity: 1.2, side: THREE.DoubleSide, depthWrite: false });
const beerM = new THREE.MeshPhysicalMaterial({ color: '#e8a21a', roughness: .15, transmission: .35, transparent: true, opacity: .92, emissive: new THREE.Color('#6a3a00'), emissiveIntensity: .25, envMap: ROOMENV, envMapIntensity: .6 });
const foamM = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: .95 });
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
function brokenPlate(r = .42) { const g_ = new THREE.Group(); const P = []; for (let i = 0; i < 4; i++) { const a0 = i * Math.PI / 2 + (i % 2 ? .2 : -.1), len = Math.PI / 2 + (i % 2 ? -.3 : .2); const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.absarc(0, 0, r, a0, a0 + len, false); sh.lineTo(0, 0);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: false, curveSegments: 12 }), mat('#fbfbf7', { roughness: .3 })); m.rotation.x = -Math.PI / 2; const piv = new THREE.Group(); piv.add(m); piv.userData.dir = a0 + len / 2; g_.add(piv); P.push(piv); } g_.userData.P = P; return g_; }
function shovelMesh() { const g_ = new THREE.Group(); const h = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 2.2, 10), mat('#8a5a2a')); g_.add(h); const bl = box(.5, .6, .04, mat('#6a6e74', { metalness: .7, roughness: .4 }), .03); bl.position.y = -1.3; g_.add(bl); g_.scale.setScalar(.95); return g_; }
const uglyTex = canvasTex(256, 256, (c) => { c.fillStyle = '#b3122a'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#fff'; for (let y = 20; y < 256; y += 60) for (let x = 0; x < 256; x += 32) { c.save(); c.translate(x + (y % 120 ? 16 : 0), y); c.rotate(.785); c.fillRect(-6, -6, 12, 12); c.restore(); } c.fillStyle = '#1f6b3a'; c.fillRect(0, 110, 256, 36); c.fillStyle = '#ffd23f'; for (let x = 10; x < 256; x += 40) { c.beginPath(); c.arc(x, 128, 8, 0, 7); c.fill(); } });
const snowIm = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 200); snowIm.frustumCulled = false; scene.add(snowIm); snowIm.visible = false; const snowSeeds = []; { const r_ = rng(77); for (let i = 0; i < 200; i++) snowSeeds.push([r_(), r_(), r_()]); }
const DM = new THREE.Object3D();
function animSnow(t, c, sx, h, sz) { snowIm.visible = true; snowSeeds.forEach((s, i) => { DM.position.set(c.x + (s[0] - .5) * sx + Math.sin(t + i) * .3, c.y + h - ((t * (.5 + s[2] * .4) + s[1] * h) % h), c.z + (s[2] - .5) * sz); DM.rotation.set(0, 0, 0); DM.scale.setScalar(1); DM.updateMatrix(); snowIm.setMatrixAt(i, DM.matrix); }); snowIm.instanceMatrix.needsUpdate = true; }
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
function cartonMesh(label = 'NOËL') { const g_ = new THREE.Group(); const b = box(1.1, .75, .8, mat('#b8885a', { roughness: .9 }), .03); g_.add(b); const tp = box(1.12, .04, .2, mat('#d8c8a8')); tp.position.y = .39; g_.add(tp);
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(.8, .3), new THREE.MeshBasicMaterial({ map: canvasTex(256, 96, (c) => { c.fillStyle = '#b8885a'; c.fillRect(0, 0, 256, 96); c.fillStyle = '#b3122a'; c.font = "900 64px 'Inter Display'"; c.textAlign = 'center'; c.fillText(label, 128, 72); }) })); lb.position.set(0, 0, .41); g_.add(lb); return g_; }
function garland(pts, n, seed = 3) { const g_ = new THREE.Group(); const crv = new THREE.CatmullRomCurve3(pts); const wire = new THREE.Mesh(new THREE.TubeGeometry(crv, 60, .015, 4), mat('#1a3a1a')); g_.add(wire); g_.userData.bulbs = [];
  for (let i = 0; i < n; i++) { const p = crv.getPoint(i / (n - 1)); const bl = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), new THREE.MeshBasicMaterial({ color: ['#ff4040', '#ffd23f', '#40a0ff', '#40ff80', '#ff7ac0'][(i + seed) % 5], toneMapped: false })); bl.position.copy(p); g_.add(bl); g_.userData.bulbs.push(bl); } return g_; }
function blink(g_, t, speed = 3, phase = 0) { g_.userData.bulbs.forEach((b, i) => b.visible = ((Math.floor(t * speed + phase) + i) % 3) !== 0); }
function santa(s = 1) { const g_ = new THREE.Group(); const red = mat('#c8102a', { roughness: .6 }), wh = mat('#f8f6f2'); const bd = box(1.0, 1.1, .8, red, .3); bd.position.y = .9; g_.add(bd); const belt = box(1.02, .14, .82, mat('#111')); belt.position.y = .7; g_.add(belt);
  const hd = box(.7, .65, .65, mat('#f2c8a8'), .2); hd.position.y = 1.8; g_.add(hd); const beard = box(.72, .45, .3, wh, .15); beard.position.set(0, 1.62, .25); g_.add(beard); const hat = new THREE.Mesh(new THREE.ConeGeometry(.4, .7, 16), red); hat.position.y = 2.4; hat.rotation.z = .3; g_.add(hat); const pp = new THREE.Mesh(new THREE.SphereGeometry(.1, 10, 8), wh); pp.position.set(-.18, 2.72, 0); g_.add(pp);
  for (const sx of [-.25, .25]) { const l = box(.3, .5, .3, red, .08); l.position.set(sx, .25, 0); g_.add(l); } g_.scale.setScalar(s); return g_; }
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
function bigBook(col = '#6a2a1a', title = 'TOLSTOÏ') { const g_ = new THREE.Group(); const cov = box(.95, 1.25, .5, mat(col, { roughness: .6 }), .04); g_.add(cov); const pages = box(.88, 1.18, .46, mat('#f2ead6')); pages.position.x = .05; g_.add(pages);
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(.8, .5), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(256, 160, (c) => { c.fillStyle = '#d8b060'; c.font = "900 46px 'Inter Display'"; c.textAlign = 'center'; c.fillText(title, 128, 70); c.font = "800 26px 'Inter Display'"; c.fillText('900 PAGES', 128, 120); }) })); lb.position.set(0, .1, .26); g_.add(lb); return g_; }
