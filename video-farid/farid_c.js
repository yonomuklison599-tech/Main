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
function overlays(t) {
  const at = i => w(i);
  // chantier
  if (t < at(29)) { if (t > at(0) + .2 && t < at(8)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('FARID', 0, 0, 84, '#ffd23f', '#1c1c22', pop(at(0) + .2, t)); g.restore(); g.save(); g.translate(540, 410); g.rotate(.03); pill2('ROI DU BÉTON • ANTI-NOËL', 0, 0, 40, '#1c1c22', '#fff', pop(at(2), t)); g.restore(); }
    notes(t, 470, 980, at(8), at(13)); if (t > at(8) && t < at(13)) { g.save(); g.translate(540, 300); g.rotate(-.03); pill2('♪ VIVE LE VENT ♪', 0, 0, 58, '#ffffff', '#b3122a', pop(at(8), t)); g.restore(); } }
  if (t > at(22) && t < at(29)) { onoma('?!', 760, 420, at(22) + .1, t, '#ff6a3a', 190, .12, 1.6); }
  if (t > at(50) && t < at(51)) stamp('RIDICULE.', 540, 360, at(50), t, -.12, '#e8333a', 92);
  // la question
  if (t > at(56) - .1 && t < at(62)) { const [x, y] = headPx(moi, 1.25); speech('Papa, tu veux quoi\npour Noël ?', clamp(x, 330, 750), clamp(y - 170, 300, 900), at(56), t, 1); }
  if (t > at(62) && t < at(79)) { const lab = [[68, 'BOUTEILLE'], [70, 'PULL'], [72, 'BOUTEILLE'], [74, 'CHAUSSETTES'], [76, 'BOUTEILLE']]; lab.forEach(([i, s], j) => { if (t > at(i)) { g.save(); g.translate(540, 250 + j * 92); g.rotate((j % 2 ? 1 : -1) * .03); pill2(s, 0, 0, 52, s === 'BOUTEILLE' ? '#2a6a3a' : '#b3122a', '#fff', pop(at(i), t)); g.restore(); } });
    if (t > at(76)) { g.save(); g.translate(860, 760); g.rotate(.15); pill2('×3', 0, 0, 90, '#ffd23f', '#1c1c22', pop(at(77), t)); g.restore(); } }
  if (t > at(88) && t < at(101)) { if (t > at(91)) stamp('COLLECTION 2025', 540, 330, at(92), t, -.08, '#b3122a', 64); }
  // l'explosion
  const slamT = we(117) - .05;
  [[106, "PAS D'ALCOOL !", 300, -.06], [110, 'PAS DE VÊTEMENTS !', 430, .05], [113, 'TOUJOURS LA MÊME CHOSE !!!', 560, -.04]].forEach(([i, s, y, r]) => { if (t > at(i) && t < slamT + 1.2) { g.save(); g.translate(540 + Math.sin(t * 40 + i) * 4, y); g.rotate(r); pill2(s, 0, 0, i === 113 ? 50 : 62, '#e8333a', '#fff', pop(at(i), t)); g.restore(); } });
  onoma('BAM !', 540, 820, slamT, t, '#ffd23f', 230, -.1, 1.5);
  if (t > slamT && t < slamT + .25) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35 * (1 - seg(t, slamT, slamT + .25)); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.restore(); }
  onoma('CRAC', 700, 560, at(118) + .1, t, '#ffffff', 120, .15, 1.4);
  if (t > at(123) && t < at(128)) { if (t > at(126)) { g.save(); g.translate(540, 320); g.rotate(-.05); pill2('… À LA MAISON.', 0, 0, 60, '#1c1c22', '#ffd23f', pop(at(126), t)); g.restore(); } }
  // le Chiquito
  if (t > at(134) && t < at(141)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('SANTÉ !', 0, 0, 90, '#ffd23f', '#1c1c22', pop(at(135), t)); g.restore(); }
  if (t > at(141) && t < at(158)) { g.save(); g.translate(540, 300); g.rotate(-.04); pill2('ÉLISABETH', 0, 0, 80, '#e8c46a', '#1c1c22', pop(at(141) + .1, t)); g.restore(); g.save(); g.translate(540, 400); g.rotate(.03); pill2('LA PATRONNE', 0, 0, 44, '#1c1c22', '#fff', pop(at(142), t)); g.restore(); }
  if (t > at(173) && t < at(199)) { const k = pop(at(180), t, .35); if (k > 0) { g.save(); g.translate(540, 470); g.rotate(-.04); g.scale(k, k); card(0, 0, 760, 400, 30, '#fff8e8', '#1c1c22', 8); g.setLineDash([14, 10]); g.lineWidth = 4; g.strokeStyle = '#b3122a'; g.strokeRect(-350, -170, 700, 340); g.setLineDash([]);
      txt('BON POUR', 0, -110, 54, '#b3122a'); txt('UNE TOURNÉE', 0, -30, 96, '#1c1c22'); txt('au Chiquito • payée', 0, 50, 42, '#6a3a1a', 'center', 800); txt('valable pour Farid + les copains', 0, 120, 34, '#555', 'center', 800); g.restore(); }
    if (t > at(182)) stamp('PAYÉE', 820, 640, at(182), t, -.25, '#2fa04a', 70); }
  if (t > at(190) && t < at(199)) { [[190, 'UN PULL', false], [193, 'UNE BOUTEILLE EMBALLÉE', false], [197, 'UNE TOURNÉE', true]].forEach(([i, s, ok], j) => { if (t > at(i)) { const y = 300 + j * 130; g.save(); g.translate(500, y); g.scale(pop(at(i), t), pop(at(i), t)); card(0, 0, 680, 100, 30, '#ffffff'); txt(s, -20, 3, s.length > 14 ? 44 : 56, '#1c1c22'); g.restore(); ok ? check2(880, y, at(i) + .1, t) : crossS(880, y, at(i) + .1, t); } }); }
  if (t > at(206) && t < at(220)) { [[206, '+ LES COPAINS', '#3a6ad6'], [208, '+ ÉLISABETH, LA PATRONNE', '#7a1a1a'], [210, '+ LE GARS DU FOND', '#6a6a72']].forEach(([i, s, c], j) => { if (t > at(i)) { g.save(); g.translate(540, 290 + j * 110); g.rotate((j - 1) * .04); pill2(s, 0, 0, 56, c, '#fff', pop(at(i), t)); g.restore(); } }); }
  if (t > at(220) && t < at(223)) { g.save(); g.translate(540, 330); g.rotate(-.05); pill2('joyeux Noël… (bof)', 0, 0, 58, '#ffffff', '#b3122a', pop(at(221), t)); g.restore(); }
  if (t > at(227)) { const k = pop(at(228), t, .35); g.save(); g.translate(540, 360); g.rotate(-.04); g.scale(k, k); card(0, 0, 820, 170, 40, '#120818', '#ff3fa0', 8); txt('ON SE VOIT AU', 0, -38, 46, '#c8f0ff'); txt('CHIQUITO', 0, 30, 90, '#ff7ac0', 'center', 900, 0); g.restore(); }
}
