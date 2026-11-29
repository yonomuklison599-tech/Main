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
  const at = k => ln(k);
  if (t < at(1)) { g.save(); g.translate(540, 290); g.rotate(-.04); pill2('PARTIE 2', 0, 0, 84, '#ffd23f', '#1c1c22', pop(.1, t)); g.restore(); g.save(); g.translate(540, 400); g.rotate(.03); pill2('LES CADEAUX', 0, 0, 60, '#c8102a', '#fff', pop(.4, t)); g.restore(); }
  if (t > at(1) && t < at(2)) { g.save(); g.translate(540, 300); pill2('A → Z', 0, 0, 80, '#2a2c32', '#fff', pop(at(1) + .3, t)); g.restore(); }
  if (t > at(3) && t < at(4)) onoma('VICTOR HUGO', 540, 330, at(3) + 1, t, '#ffffff', 90, -.06, 3);
  if (t > at(4) && t < at(5)) onoma('🎁 🎁 🎁', 540, 360, at(4), t, '#ffd23f', 110, .05, 3);
  if (t > at(6) && t < at(10)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('9 PULLS TRICOTÉS MAIN', 0, 0, 52, '#ffb8d8', '#1c1c22', pop(at(6) + .3, t)); g.restore(); }
  if (t > at(8) && t < at(10)) onoma('🦌💡', 820, 520, at(8) + .5, t, '#ffffff', 120, .1, 4);
  if (t > at(10) && t < at(12)) { g.save(); g.translate(540, 300); pill2('1 200 PAGES', 0, 0, 74, '#7a3a1a', '#fff', pop(at(10) + 2.5, t)); g.restore(); }
  if (t > at(12) && t < at(13)) stamp('0 RECETTE', 540, 360, at(12) + .2, t, -.12, '#e8333a', 80);
  if (t > at(16) && t < at(19)) { if (t > at(17)) stamp('S’IL S’AGIT', 540, 360, at(17) + .2, t, -.1, '#1c3a8a', 74); }
  if (t > at(19) && t < at(24)) { const k = pop(at(19) + .6, t, .35); g.save(); g.translate(540, 460); g.rotate(-.04); g.scale(k, k); card(0, 0, 760, 400, 30, '#fff8e8', '#1c1c22', 8); g.setLineDash([14, 10]); g.lineWidth = 4; g.strokeStyle = '#b3122a'; g.strokeRect(-350, -170, 700, 340); g.setLineDash([]);
      txt('BON POUR', 0, -110, 54, '#b3122a'); txt('UNE TOURNÉE', 0, -30, 96, '#1c1c22'); txt('au Chiquito', 0, 45, 44, '#6a3a1a', 'center', 800); if (t > at(21)) { g.save(); g.rotate(-.12); txt('valable le 30 février', 0, 125, 52, '#e8333a', 'center', 900); g.restore(); } g.restore(); }
  if (t > at(22) && t < at(23)) onoma('30 FÉVRIER ?!', 540, 850, at(22), t, '#ff3a3a', 110, .05, 2);
  if (t > at(23) && t < at(25)) { stamp('PIÉGÉ', 540, 330, at(23), t, -.15, '#e8333a', 110); }
  if (t > at(25) && t < at(29)) { if (t > at(25) + 1.5) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('☕ SALON DE THÉ', 0, 0, 66, '#ffb8d8', '#1c1c22', pop(at(25) + 1.5, t)); g.restore(); } if (t > at(27)) onoma('🫖 🍰', 820, 520, at(27), t, '#fff', 110, .1, 3); }
  if (t > at(28) && t < at(29)) onoma('NOOON', 540, 860, at(28) + .2, t, '#ffffff', 120, -.05, 2);
  if (t > at(30) && t < at(31)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('📍 GPS', 0, 0, 80, '#2a64d8', '#fff', pop(at(30) + 1.5, t)); g.restore(); }
  if (t > at(32) && t < at(34)) { const k = pop(at(32) + .8, t, .3); g.save(); g.translate(540, 470); g.rotate(.05); g.scale(k, k); card(0, 0, 420, 300, 20, '#2a64d8', '#1c1c22', 8); txt('🎀', 0, -40, 120, '#fff'); txt('(vide)', 0, 100, 56, '#fff'); g.restore(); }
  if (t > at(34) && t < at(36)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('LILLY BETH', 0, 0, 90, '#9ea4ac', '#fff', pop(at(34) + 2, t)); g.restore(); if (t > at(34) + 3) onoma('ZZZ', 760, 520, at(34) + 3, t, '#ffffff', 100, .1, 5); }
  if (t > at(36) && t < at(37)) onoma('LILLY BETH !', 540, 420, at(36), t, '#ffd23f', 120, .05, 2.5);
  if (t > at(38) && t < at(39)) { g.save(); g.translate(540, 300); pill2('01:00', 0, 0, 90, '#1c1c22', '#fff', pop(at(38) + 1, t)); g.restore(); }
  if (t > at(39) && t < at(40)) onoma('🃏 BELOTE ?', 540, 360, at(39) + .3, t, '#9fe08a', 90, -.06, 2.5);
  if (t > at(41) && t < at(42)) { for (let i = 0; i < 3; i++) { const tt = at(41) + 1 + i * .4; if (t > tt && t < tt + .12) { g.save(); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(0, 0, W, H); g.restore(); } } onoma('CLIC !', 540, 360, at(41) + 1, t, '#ffffff', 110, -.05, 2); }
  if (t > at(43) && t < at(44)) onoma('😈', 800, 500, at(43) + .3, t, '#fff', 150, 0, 3);
  if (t > at(44) && t < at(45)) onoma('J’AI PEUR', 540, 380, at(44), t, '#ff3a3a', 120, -.05, 2.5);
  if (t > lnN(4) && t < lnN(6)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('JEAN-PAUL', 0, 0, 84, '#d8c098', '#1c1c22', pop(lnN(4) + .5, t)); g.restore(); if (t > lnN(4) + 3) { g.save(); g.translate(540, 410); g.rotate(.03); pill2('ORIGINE : INCONNUE', 0, 0, 44, '#1c1c22', '#fff', pop(lnN(4) + 3, t)); g.restore(); } }
  if (t > lnN(45) && t < lnN(47)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('DEPUIS 2009', 0, 0, 74, '#d8c098', '#1c1c22', pop(lnN(46) + .4, t)); g.restore(); }
  if (t > at(45)) { const k = pop(at(45) + 2.2, t, .35); if (k > 0) { g.save(); g.translate(540, 380); g.rotate(-.04); g.scale(k, k); txt('JOYEUX NOËL', 0, -40, 120, '#ffffff', 'center', 900, 22); txt('À L’ANNÉE PROCHAINE', 0, 80, 64, '#e8333a', 'center', 900, 14); g.restore(); } }
  speakerTag(t);
}
