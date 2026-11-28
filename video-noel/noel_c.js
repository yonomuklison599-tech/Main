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
function notif(i, x, y, k) { const who = ['Maman', 'Mamie', 'Tata', 'Papi', 'Tonton'][i]; g.save(); g.translate(x, y); g.scale(k, k); card(0, 0, 820, 120, 30, 'rgba(255,255,255,.97)', '#1c1c22', 0); g.fillStyle = '#2fbf71'; g.beginPath(); g.roundRect(-385, -36, 72, 72, 18); g.fill();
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
  if (t < at(19) - .05) { const n = Math.min(5, 1 + Math.floor(Math.max(0, t - .3) / .55)); for (let i = 0; i < n; i++) { const t0 = .3 + i * .55; notif(i, 540, 230 + i * 140, pop(t0, t) * (t > at(9) ? 1 - seg(t, at(14) - .3, at(14)) : 1)); }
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
