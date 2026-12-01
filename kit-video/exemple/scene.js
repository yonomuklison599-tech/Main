// ================================================================ SCÈNE D'EXEMPLE (à remplacer par ta vidéo)
// Deux personnages génériques dans un salon. Modèle à suivre : CAST / SPC / NAMES, décor, update(t), buildShots(), overlays(t).
const perso1 = makeChar2({ shirt: '#2f6ad6', pants: '#2a2f3d', hair: '#3a2418', hairStyle: 'short', iris: '#4a7a3a', skin: '#f0c9a8' });
const perso2 = makeChar2({ shirt: '#c8102a', pants: '#3a3a4a', hair: '#6a4026', hairStyle: 'long', iris: '#5a3a22', lashes: true, skin: '#e8b890', scale: .94, extras: (root, head) => { glasses(head, '#5a1a2a', true); } });
[perso1, perso2].forEach(c => c.userData.badge.visible = false);
const CAST = { NARRATEUR: perso1, AMIE: perso2 };                       // nom dans lignes.json -> personnage
const SPC = { NARRATEUR: '#ffd23f', AMIE: '#ff7ac0', TOUS: '#ffffff' };   // couleur des sous-titres par personnage
const NAMES = { AMIE: 'MON AMIE', TOUS: 'TOUT LE MONDE' };               // étiquette affichée au-dessus des sous-titres
// ---- décor : un salon
const SAL = V(1000, 0, 0);
{ const r = room('salon', SAL.x, SAL.z, { w_: 18, d: 14, h: 6.5, wall: '#e8dcc8', floor: '#8a5a36', ceil: '#f4efe6' });
  windowPane(r, 4, 3.6, -6.84, 3, 2.2, '#2a3a7a', true);
  const sofa = box(5, 1.1, 1.8, mat('#5a6a7a', { roughness: .9 }), .2); sofa.position.set(-3.5, .55, -5.2); r.add(sofa); const sb = box(5, 1.4, .5, mat('#5a6a7a'), .2); sb.position.set(-3.5, 1.25, -6.0); r.add(sb);
  const tbl = box(3, .1, 1.6, mat('#4a2e1c'), .03); tbl.position.set(2.5, 1.2, -1.5); r.add(tbl); for (const sx of [-1.3, 1.3]) for (const sz of [-.6, .6]) { const lg = box(.14, 1.15, .14, mat('#3a2418')); lg.position.set(2.5 + sx, .58, -1.5 + sz); r.add(lg); }
  const b = wineBottle(); b.scale.setScalar(1.5); b.position.set(2.0, 1.25, -1.5); r.add(b); const tr = xtree(.9, 3); tr.position.set(7, 0, -5.5); r.add(tr);
  ceilingLamp(r, 0, 0, 6.5, 0xffe2b8, 10, 16); }
const cat = makeCat(); cat.position.set(SAL.x - 3.5, 1.1, SAL.z - 5.0); cat.rotation.y = .3;
// ---- chronologie : w(n) = instant où le mot n° n commence (numéros dans timing.json)
const w = i => CAP[Math.min(i, CAP.length - 1)].t + VO, we = i => CAP[Math.min(i, CAP.length - 1)].e + VO;
let CAMI_ = 5, SHAKE = 0;
function speakerAt(t) { let s = null; for (const c of CAP) { if (c.t + VO - .05 <= t && t <= c.e + VO + .15) s = c.sp; if (c.t + VO > t) break; } return s; }
function update(t) {
  ALL2.forEach(c => { c.visible = false; c.userData.badge.visible = false; }); PROPS.forEach(p => p.visible = false);
  const S_ = SAL;
  place2(perso1, S_.x - 1.5, 0, S_.z + .5, .35); pose5(perso1, t > w(10) && t < w(17) ? 'think' : 'idle', t); setFace2(perso1, t > w(17) ? 'laugh' : 'happy', false, t);
  place2(perso2, S_.x + 1.5, 0, S_.z + .5, -.35); pose5(perso2, t > w(24) ? 'cheer' : 'crossed', t); setFace2(perso2, t > w(24) ? 'laugh' : 'smug', false, t);
  // la bouche de celui qui parle bouge
  const sp = speakerAt(t); if (sp && CAST[sp]) { const ch = CAST[sp]; const cur = Object.keys(FACES2).find(k => FACES2[k] === ch.userData.faceM.map) || ''; const e0 = ['laugh', 'happy', 'smile', 'shock', 'worried', 'grumpy', 'smug', 'focus', 'neutral', 'sad'].find(x => cur.startsWith(x)) || 'smile'; setFace2(ch, e0, true, t); }
  scene.updateMatrixWorld(true);
}
// ---- plans : { mot de départ, sujet ('perso1' ou '@x,y,z'), cadrage (cu mcu ms fs ws grp), angle °, partie, mouvement (push pan static top) }
const FR = { macro: [2.6, .15, 34], cu: [5.0, .25, 32], mcu: [6.6, .45, 36], ms: [8.6, 1.0, 38], fs: [13, 2.2, 40], ws: [22, 4, 44], grp: [16, 3.4, 40] };
const SUBJ = { perso1: () => perso1, perso2: () => perso2 };
function buildShots() { const S = []; const A = (i, subj, fr, yaw = 0, part, move = 'push') => S.push({ t: (i < 0 ? 0 : w(i)), subj, fr, yaw, part, move });
  A(-1, `@${SAL.x},2.2,${SAL.z - 1}`, 'fs', 0, null, 'push'); A(4, 'perso1', 'mcu', 0, null, 'push'); A(10, 'perso2', 'mcu', 0, null, 'push'); A(17, 'perso1', 'mcu', 0, null, 'static'); A(24, 'perso2', 'ms', 0, 'body', 'push');
  S.sort((a, b) => a.t - b.t); S[0].t = 0; return S; }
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

// ---- habillage 2D (pancartes, onomatopées) + nom de celui qui parle
function speakerTag(t) { const sp = speakerAt(t); if (!sp || !NAMES[sp]) return; g.save(); g.translate(540, 1470); g.font = "900 38px 'Inter Display'"; const s = NAMES[sp]; const tw = g.measureText(s).width + 50; g.beginPath(); g.roundRect(-tw / 2, -30, tw, 60, 30); g.fillStyle = SPC[sp] || '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#1c1c22'; g.stroke(); txt(s, 0, 2, 38, '#1c1c22'); g.restore(); }
function overlays(t) {
  if (t > w(0) && t < w(10)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('EXEMPLE', 0, 0, 84, '#ffd23f', '#1c1c22', pop(w(0) + .2, t)); g.restore(); }
  if (t > w(24)) onoma('BRAVO !', 540, 400, w(24), t, '#ffd23f', 140, -.08, 3);
  speakerTag(t);
}
