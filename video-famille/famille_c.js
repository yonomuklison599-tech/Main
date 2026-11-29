// ---------------------------------------------------------------- habillage 2D
function card(x, y, w_, h_, r, fill, stroke = '#1c1c22', lw = 6) { g.beginPath(); g.roundRect(x - w_ / 2, y - h_ / 2, w_, h_, r); g.fillStyle = fill; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowOffsetY = 8; g.shadowBlur = 10; g.fill(); g.shadowColor = 'transparent'; if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } }
function txt(s, x, y, size, col, align = 'center', weight = 900, stroke = 0) { g.font = `${weight} ${size}px 'Inter Display'`; g.textAlign = align; g.textBaseline = 'middle'; if (stroke) { g.lineJoin = 'round'; g.lineWidth = stroke; g.strokeStyle = '#1c1c22'; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); }
function check2(x, y, t0, t, col = '#2fbf71') { const k = easeBack(seg(t, t0, t0 + .25)); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-22, 2); g.lineTo(-5, 19); g.lineTo(24, -17); g.stroke(); g.restore(); }
function crossS(x, y, t0, t) { const k = easeBack(seg(t, t0, t0 + .25)); if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.arc(0, 0, 50, 0, 7); g.fillStyle = '#e8333a'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, -20); g.lineTo(20, 20); g.moveTo(20, -20); g.lineTo(-20, 20); g.stroke(); g.restore(); }
function stamp(s, x, y, t0, t, rot = -.18, col = '#e8333a', size = 96) { const k = seg(t, t0, t0 + .18); if (k <= 0) return; const sc = lerp(2.2, 1, easeOut(k)); g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = k; g.font = `900 ${size}px 'Inter Display'`; const tw = g.measureText(s).width + 60;
  g.lineWidth = 12; g.strokeStyle = col; g.strokeRect(-tw / 2, -size * .75, tw, size * 1.5); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 6); g.restore(); }
function pop(t0, t, dur = .25) { return easeBack(seg(t, t0, t0 + dur)); }
function onoma(s, x, y, t0, t, col = '#ffd23f', size = 170, rot = -.12, dur = 1.2) { if (t < t0 || t > t0 + dur) return; const k = pop(t0, t, .18); g.save(); g.translate(x, y); g.rotate(rot + Math.sin((t - t0) * 30) * .02); g.scale(k, k); g.globalAlpha = 1 - seg(t, t0 + dur - .2, t0 + dur); txt(s, 0, 0, size, col, 'center', 900, size * .16); g.restore(); }
function notes(t, x, y, t0, t1) { if (t < t0 || t > t1) return; for (let i = 0; i < 6; i++) { const ph = ((t - t0) * .8 + i / 6) % 1; g.save(); g.globalAlpha = Math.sin(ph * Math.PI); txt(i % 2 ? '♪' : '♫', x + Math.sin(ph * 6 + i) * 60 + (i - 3) * 30, y - ph * 260, 70, ['#ffd23f', '#ff6fa8', '#7ad8ff'][i % 3], 'center', 800, 10); g.restore(); } }
function headCount(t, n, y = 300) { g.save(); g.translate(540, y); g.rotate(-.04); pill2('« J’AI MAL AU CRÂNE » ×' + n, 0, 0, 50, '#7ad8ff', '#1c1c22', pop(t0s[n], t)); g.restore(); }
let t0s = {};
function speakerTag(t) { const sp = speakerAt(t); if (!sp || sp === 'MEHDI') return; g.save(); g.translate(540, 1470); g.font = "900 38px 'Inter Display'"; const s = NAMES[sp] || sp; const tw = g.measureText(s).width + 50; g.beginPath(); g.roundRect(-tw / 2, -30, tw, 60, 30); g.fillStyle = SPC[sp] || '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#1c1c22'; g.stroke(); txt(s, 0, 2, 38, '#1c1c22'); g.restore(); }
function sheet(t, t0) { const k = pop(t0, t, .3); if (k <= 0) return; g.save(); g.translate(540, 520); g.rotate(-.05); g.scale(k, k); card(0, 0, 640, 520, 12, '#fbfaf4', '#c8c0a8', 4); g.strokeStyle = '#a9c4e8'; g.lineWidth = 2; for (let y = -170; y < 250; y += 46) { g.beginPath(); g.moveTo(-290, y); g.lineTo(290, y); g.stroke(); }
  txt('DICTÉE — FARID', 0, -210, 40, '#1c3a8a'); g.save(); g.rotate(-.04); txt('Chiquito', -40, -60, 110, '#1c3a8a', 'center', 800); txt('Chiquito', 40, 70, 90, '#1c3a8a', 'center', 800); g.restore(); g.restore(); }
function overlays(t) {
  const at = i => w(i);
  if (t > at(0) + .3 && t < at(22)) { g.save(); g.translate(540, 290); g.rotate(-.04); pill2('BEAUVAIS', 0, 0, 80, '#1e5a3a', '#fff', pop(at(12), t)); g.restore(); if (t > at(19)) { g.save(); g.translate(540, 400); g.rotate(.03); pill2('📚 0 TÉLÉ • 4 000 LIVRES', 0, 0, 44, '#ffd23f', '#1c1c22', pop(at(19), t)); g.restore(); } }
  if (t > at(27) && t < at(33)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('FRANCK', 0, 0, 80, '#2a2c32', '#fff', pop(at(27), t)); g.restore(); }
  if (t > at(40) && t < at(44)) onoma('900 PAGES', 540, 330, at(41), t, '#ffd23f', 110, -.08, 3);
  if (t > at(44) && t < at(52)) { [[44, 'EN COSTUME.', -.05], [48, 'CHEZ LUI.', .04], [50, 'UN DIMANCHE.', -.03]].forEach(([i, s, r], j) => { if (t > at(i)) { g.save(); g.translate(540, 270 + j * 110); g.rotate(r); pill2(s, 0, 0, 60, '#ffffff', '#1c1c22', pop(at(i), t)); g.restore(); } }); }
  if (t > at(52) && t < at(64)) { for (let i = 0; i < 3; i++) onoma('OUAF !', 300 + i * 240, 380 + (i % 2) * 120, at(55) + i * .5, t, '#ffffff', 80, (i - 1) * .15, 2); }
  if (t > at(64) && t < at(72)) { t0s[1] = at(68); if (t > at(68)) headCount(t, 1); g.save(); g.translate(540, 420); pill2('CATHERINE', 0, 0, 66, '#1e2640', '#fff', pop(at(64), t)); g.restore(); }
  if (t > at(80) && t < at(99)) { g.save(); g.translate(540, 330); g.rotate(-.05); pill2('LILLY BETH', 0, 0, 96, '#9ea4ac', '#fff', pop(at(83), t)); g.restore(); }
  if (t > at(94) && t < at(99)) for (let i = 0; i < 4; i++) onoma('HA HA', 220 + (i % 2) * 640, 520 + i * 140, at(94) + i * .25, t, '#ffd23f', 80, (i % 2 ? .2 : -.2), 2.5);
  if (t > at(109) && t < at(119)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('LE REPAS', 0, 0, 84, '#8a2a2a', '#fff', pop(at(109), t)); g.restore(); }
  if (t > at(119) && t < at(125)) { g.save(); g.translate(540, 300); pill2('MAMIE MARIE-ROSE', 0, 0, 56, '#ffb8d8', '#1c1c22', pop(at(119), t)); g.restore(); }
  if (t > at(125) && t < at(130)) stamp('ASSIETTE VIDE', 540, 360, at(126), t, -.1, '#e8333a', 64);
  if (t > at(130) && t < at(142)) { g.save(); g.translate(540, 300); pill2('PAPI BERNARD', 0, 0, 62, '#9fe08a', '#1c1c22', pop(at(130), t)); g.restore(); }
  if (t > at(148) && t < at(149) + .6) onoma('QUOI ?', 540, 360, at(148), t, '#ffffff', 150, -.08, 1.6);
  if (t > at(149) && t < at(164)) { g.save(); g.translate(540, 300); pill2('MORGANE', 0, 0, 70, '#4a0c18', '#fff', pop(at(149), t)); g.restore(); if (t > at(156)) onoma('MIAM', 820, 470, at(156), t, '#ffd23f', 100, .15, 3); }
  if (t > at(164) && t < at(183)) { const k = pop(at(169), t, .3); g.save(); g.translate(540, 450); g.rotate(-.03); g.scale(k, k); card(0, 0, 680, 330, 30, '#ffffff'); txt('ANAËLLE', 0, -110, 70, '#6a3aa8'); txt('♥  SANDRINE', 0, -20, 50, '#e8333a'); txt('😈  FARID', 0, 50, 50, '#ff8a3a'); txt('✗  MEHDI', 0, 120, 50, '#1c1c22'); g.restore(); }
  if (t > at(192) && t < at(193) + 1) onoma('QUOI ?!', 540, 380, at(192), t, '#ff3a3a', 160, -.08, 1.8);
  if (t > at(195) && t < at(203)) onoma('HA HA !', 540, 340, at(195), t, '#c89aff', 120, .06, 3);
  if (t > at(225) && t < at(227)) stamp('TROP TARD', 540, 360, at(225), t, -.12, '#e8333a', 80);
  if (t > at(234) && t < at(243)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('UNE DICTÉE.', 0, 0, 80, '#1c3a8a', '#fff', pop(at(235), t)); g.restore(); if (t > at(237)) onoma('😱', 820, 470, at(237), t, '#fff', 140, 0, 5); }
  if (t > at(249) && t < at(254)) sheet(t, at(250));
  if (t > at(254) && t < at(263)) { stamp('0 / 20', 540, 420, at(255), t, -.15, '#e8333a', 120); t0s[2] = at(259); if (t > at(259)) headCount(t, 2, 640); }
  if (t > at(273) && t < at(284)) notes(t, 540, 900, at(273), at(284));
  if (t > at(284) && t < at(314)) { [[284, 'OUAF !', 300, 380], [287, 'MIAOU', 780, 330], [294, 'CLAP CLAP', 300, 600], [301, '🦌', 780, 600]].forEach(([i, s, x, y]) => onoma(s, x, y, at(i), t, '#ffffff', s.length > 3 ? 80 : 140, (x > 540 ? .12 : -.12), at(314) - at(i))); }
  if (t > at(314) && t < at(316)) onoma('ÇA SUFFIT !!!', 540, 380, at(314), t, '#ff3a3a', 130, -.06, 2.5);
  const slamT = w(316) + .35; onoma('BAM !', 540, 820, slamT, t, '#ffd23f', 230, -.1, 1.5);
  if (t > slamT && t < slamT + .25) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35 * (1 - seg(t, slamT, slamT + .25)); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); }
  if (t > at(326) && t < at(337)) { const n = Math.min(2000, Math.floor(seg(t, at(326) + .4, at(336) + 1.5) * 2000)); g.save(); g.translate(540, 300); card(0, 0, 520, 120, 30, '#1c1c22', '#ffd23f', 6); txt('LIVRES : ' + n, 0, 4, 60, '#ffd23f'); g.restore(); if (t > at(330)) onoma('BADABOUM', 540, 560, at(330), t, '#ffffff', 110, .05, 4); }
  if (t > at(337) && t < at(341)) { t0s[3] = at(337) + .2; headCount(t, 3); }
  if (t > at(341) && t < at(349)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('PRÉCISÉMENT.', 0, 0, 70, '#2a2c32', '#fff', pop(at(342), t)); g.restore(); }
  if (t > at(349) - .9 && t < at(349)) onoma('MIAOU', 540, 400, at(349) - .9, t, '#ffffff', 130, -.06, 1);
  if (t > at(349) && t < at(351)) onoma('LILLY BETH !', 540, 420, at(349), t, '#ffd23f', 120, .05, 2.5);
  if (t > at(352)) { const k = pop(at(352), t, .35); g.save(); g.translate(540, 380); g.rotate(-.04); g.scale(k, k); txt('JOYEUX NOËL', 0, -40, 120, '#ffffff', 'center', 900, 22); txt('LA FAMILLE', 0, 90, 100, '#e8333a', 'center', 900, 20); g.restore(); }
  speakerTag(t);
}
