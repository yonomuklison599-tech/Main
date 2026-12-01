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

function P2(s, y, size, bg, fg, t0, t, rot = -.04) { g.save(); g.translate(540, y); g.rotate(rot); pill2(s, 0, 0, size, bg, fg, pop(t0, t)); g.restore(); }
function boarding(t, t0) { const k = pop(t0, t, .35); if (k <= 0) return; g.save(); g.translate(540, 470); g.rotate(-.05); g.scale(k, k); card(0, 0, 860, 420, 26, '#ffffff', '#1c1c22', 8);
  g.beginPath(); g.roundRect(-430, -210, 860, 90, [26, 26, 0, 0]); g.fillStyle = '#1a6a3a'; g.fill(); txt('CARTE D’EMBARQUEMENT ✈', 0, -164, 46, '#ffffff');
  txt('PASSAGER', -380, -80, 30, '#888', 'left', 800); txt('FARID', -380, -36, 64, '#1c1c22', 'left'); txt('DESTINATION', 60, -80, 30, '#888', 'left', 800); txt('ALGÉRIE', 60, -36, 64, '#1a6a3a', 'left');
  txt('DÉPART', -380, 40, 30, '#888', 'left', 800); txt('24 DÉC. • CE SOIR', -380, 84, 44, '#1c1c22', 'left'); txt('RETOUR', 60, 40, 30, '#888', 'left', 800); txt('—', 60, 84, 54, '#e8333a', 'left');
  g.setLineDash([12, 10]); g.lineWidth = 4; g.strokeStyle = '#bbb'; g.beginPath(); g.moveTo(-400, 140); g.lineTo(400, 140); g.stroke(); g.setLineDash([]); for (let i = 0; i < 40; i++) { g.fillStyle = '#1c1c22'; g.fillRect(-380 + i * 19, 160, i % 3 ? 6 : 11, 34); } g.restore(); }
function listCard(t, t0) { const k = pop(t0, t, .3); if (k <= 0) return; g.save(); g.translate(540, 500); g.rotate(.05); g.scale(k, k); card(0, 0, 520, 600, 10, '#fbfaf4', '#c8c0a8', 4); g.strokeStyle = '#a9c4e8'; g.lineWidth = 2; for (let y = -180; y < 280; y += 50) { g.beginPath(); g.moveTo(-240, y); g.lineTo(240, y); g.stroke(); }
  txt('Liste de Noël', 0, -240, 52, '#1c3a8a', 'center', 800); txt('RIEN.', 0, 20, 130, '#1c3a8a', 'center', 800); txt('— Farid', 90, 210, 54, '#1c3a8a', 'center', 800); g.restore(); }
function callCard(t, t0) { const k = pop(t0, t, .3); if (k <= 0) return; g.save(); g.translate(540, 470); g.rotate(-.03); g.scale(k, k); card(0, 0, 640, 300, 50, '#1c1c22', '#ffffff', 6); txt('📞 APPEL EN COURS', 0, -80, 48, '#7aff9a'); txt('Chez Catherine & Franck', 0, -8, 44, '#ffffff', 'center', 800);
  const s = Math.floor(Math.max(0, t - t0) + 154); txt(`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}  •  HAUT-PARLEUR 🔊`, 0, 70, 40, '#c8c8d0', 'center', 800); g.restore(); }
function sirenTint(t, a) { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; const f = Math.floor(t * 3) % 2; const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, f ? `rgba(40,80,255,${a})` : 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, f ? 'rgba(0,0,0,0)' : `rgba(255,30,50,${a})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); }
function overlays(t) {
  const at = k => lnN(k);
  if (t < at(0) + 3.2) { P2('SOIR DE NOËL', 290, 84, '#ffd23f', '#1c1c22', .1, t); g.save(); g.translate(540, 400); g.rotate(.03); pill2('24 DÉCEMBRE • 21 H', 0, 0, 50, '#c8102a', '#fff', pop(.4, t)); g.restore(); }
  if (t > w(11) && t < at(1)) P2('PLACE VIDE', 300, 72, '#1c1c22', '#fff', w(12), t);
  if (t > w(20) && t < at(2) + .5) P2('🍺 LE CHIQUITO', 300, 70, '#ff7ac0', '#1c1c22', w(20), t);
  if (t > at(4) && t < at(5)) { if (t > w(36)) P2('📚 ×2000 + JEAN-PAUL', 300, 56, '#d8c098', '#1c1c22', w(36), t); }
  if (t > at(5) && t < at(6)) P2('ZEN 🧘', 300, 80, '#7ad8ff', '#1c1c22', at(5) + .3, t);
  sirenTint(t, t > w(51) - .35 && t < at(16) ? .16 : t > at(37) && t < at(40) ? .1 : 0);
  if (t > w(51) - .35 && t < at(7)) { onoma('BAM !', 540, 820, w(51) - .35, t, '#ffd23f', 210, -.1, 1.4); if (t > w(51) - .35 && t < w(51) - .15) { g.save(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, 0, W, H); g.restore(); } }
  if (t > at(6) && t < at(8)) P2('🚨 POLICE', 300, 90, '#1a3a9a', '#fff', w(51), t);
  if (t > at(8) && t < at(9)) stamp('PERQUISITION', 540, 360, w(63), t, -.1, '#1a3a9a', 84);
  if (t > at(9) && t < at(10)) { if (t > w(72)) P2('POCHES ✔', 290, 54, '#ffffff', '#1c1c22', w(72), t); if (t > w(74)) P2('MANTEAU ✔', 380, 54, '#ffffff', '#1c1c22', w(74), t, .03); if (t > w(76)) P2('CACAHUÈTES 🥜', 470, 58, '#e8333a', '#fff', w(76), t); }
  if (t > at(10) && t < at(11)) { if (t > w(81)) P2('🎟 TICKET PMU', 290, 52, '#2a8a3a', '#fff', w(81), t); if (t > w(85)) P2('🦷 CURE-DENT', 380, 52, '#ffffff', '#1c1c22', w(85), t, .03); if (t > w(88)) listCard(t, w(88)); }
  if (t > at(11) && t < at(12)) stamp('PIÈCE À CONVICTION', 540, 330, at(11) + .2, t, -.08, '#e8333a', 66);
  if (t > we(104) - .35 && t < at(13) + .5) onoma('CLIC !', 540, 380, we(104) - .35, t, '#ffffff', 130, -.05, 1.6);
  if (t > w(116) - .1 && t < at(14)) { boarding(t, w(116) - .1); stamp('ALLER SIMPLE', 600, 760, w(117), t, -.14, '#e8333a', 86); }
  if (t > at(14) && t < at(15)) onoma('QUOI ?!', 540, 380, at(14), t, '#ff3a3a', 190, -.06, 1.8);
  if (t > at(15) && t < at(16)) P2('ARDOISE : +1 🍺', 300, 64, '#1c1c22', '#ffd23f', w(124), t);
  if (t > at(16) && t < at(17)) P2('PENDANT CE TEMPS…', 300, 64, '#ffd23f', '#1c1c22', at(16) + .1, t);
  if (t > at(17) && t < at(18)) P2('📐 45°', 300, 84, '#c8d2e0', '#1c1c22', w(147), t);
  if (t > w(167) - 1.3 && t < w(173)) onoma('DRIIING !', 540, 380, w(167) - 1.3, t, '#ffffff', 130, -.05, 1.6);
  if (t > at(22) && t < at(23)) { P2('📞 POLICE NATIONALE', 300, 56, '#1a3a9a', '#fff', at(22) + .2, t); if (t > w(194)) stamp('ALLER SIMPLE', 540, 760, w(194), t, -.12, '#e8333a', 86); }
  if (t > we(196) + .3 && t < at(24)) { const k = seg(t, we(196) + .3, at(24) - .2); g.save(); g.globalAlpha = .9; txt('. . .', 540, 360, 140, '#ffffff', 'center', 900, 20); g.restore(); }
  if (t > at(27) && t < at(28) + .5) onoma('OUAAAIS !', 540, 400, at(27), t, '#ffd23f', 180, -.08, 2.2);
  notes(t, 300, 700, at(28), at(37)); notes(t, 780, 640, at(28) + .4, at(37));
  if (t > at(30) && t < at(31)) P2('🧶 PULL « BLED » EN COURS', 300, 50, '#ffb8d8', '#1c1c22', w(215), t);
  if (t > at(31) && t < at(32)) onoma('POP ! 🍾', 540, 400, w(220), t, '#ffd23f', 130, .06, 1.8);
  if (t > w(229) && t < at(33)) { P2('FRANCK DANSE', 300, 70, '#c8d2e0', '#1c1c22', w(229), t); stamp('HISTORIQUE', 540, 430, w(230), t, -.1, '#e8333a', 70); }
  if (t > at(33) && t < at(34)) P2('🐈 LILLY BETH', 300, 80, '#9ea4ac', '#fff', w(232), t);
  if (t > at(34) && t < at(35)) { P2('ORIGINE DES CONFETTIS :', 290, 46, '#d8c098', '#1c1c22', w(238), t); if (t > w(239)) P2('INCONNUE', 380, 60, '#1c1c22', '#fff', w(239), t, .03); }
  if (t > at(35) && t < at(36)) { if (t > w(248)) P2('📮 CARTE POSTALE', 300, 60, '#c89aff', '#1c1c22', w(248), t); if (t > w(251)) crossS(860, 300, w(251), t); }
  if (t > at(36) && t < at(37)) { P2('« J’AI MAL AU CRÂNE » ×0', 300, 50, '#7ad8ff', '#1c1c22', w(258), t); }
  if (t > at(37) && t < at(39)) callCard(t, w(264));
  if (t > at(38) && t < at(39)) onoma('💢', 820, 560, at(38), t, '#fff', 150, 0, 1.5);
  if (t > at(40)) { const k = pop(at(40) + .2, t, .35); if (k > 0) { g.save(); g.translate(540, 380); g.rotate(-.04); g.scale(k, k); txt('JOYEUX NOËL', 0, -40, 124, '#ffffff', 'center', 900, 22); txt('BON VOYAGE FARID ✈', 0, 80, 62, '#e8333a', 'center', 900, 14); g.restore(); } }
  speakerTag(t);
}
