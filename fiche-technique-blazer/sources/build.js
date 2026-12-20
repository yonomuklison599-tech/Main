const fs = require('fs');
const G = require('./geo.js');
const D = require('./draw.js');
const { add, sub, mul, lerp, MIR } = G;

const RED = '#B4232A';
const INK = '#1a1a1a';
const TOTAL = 9;
const nb = (s) => s.replace(/ (:|;|\?|!)/g, '\u202F$1');

// ---------------- cadre de page ----------------
function header(fr, en, n) {
  return `<div class="hd">
    <div class="brand"><div class="wm">CLAUDE MONTANA</div><div class="sub">Fiche technique · <i>Technical sheet</i> — Blazer croisé homme · <i>Men's double-breasted blazer</i></div></div>
    <div class="pt"><div class="t">${nb(fr)}</div><div class="e">${en}</div></div>
  </div>`;
}
function cartouche(n) {
  const c = [
    ['Modèle', 'Style', 'Blazer croisé 4 boutons'],
    ['Référence', 'Ref.', 'BLZ-001'],
    ['Saison', 'Season', 'AH 2027 · FW 2027'],
    ['Taille de base', 'Base size', '48 FR · 38 US'],
    ['Unité', 'Unit', 'cm'],
    ['Styliste', 'Designer', '<span class="blank"></span>'],
    ['Date', 'Date', '20/12/2026'],
    ['Page', 'Page', `${n} / ${TOTAL}`],
  ];
  return `<div class="ct">${c.map(([a, b, v]) => `<div class="cc"><div class="cl">${a} · <i>${b}</i></div><div class="cv">${v}</div></div>`).join('')}</div>`;
}
function pageHTML(n, fr, en, body) {
  return `<section class="page">${header(fr, en, n)}${body}${cartouche(n)}</section>`;
}

// ---------------- outils de dessin en mm ----------------
function tfm(ox, oy, s) { return (p) => [ox + p[0] * s, oy + p[1] * s]; }
const f2 = (n) => Math.round(n * 100) / 100;

function arrowHead(tip, from, col, L = 1.6, W = 0.55) {
  const v = G.nrm(sub(tip, from));
  const nn = [-v[1], v[0]];
  const b = sub(tip, mul(v, L));
  const p1 = add(b, mul(nn, W)), p2 = sub(b, mul(nn, W));
  return `<path d="M ${f2(tip[0])} ${f2(tip[1])} L ${f2(p1[0])} ${f2(p1[1])} L ${f2(p2[0])} ${f2(p2[1])} Z" fill="${col}"/>`;
}
function tag(p, text, col = RED, size = 2.35) {
  const w = text.length * size * 0.56 + 2.2, h = size + 1.5;
  return `<rect x="${f2(p[0] - w / 2)}" y="${f2(p[1] - h / 2)}" width="${f2(w)}" height="${f2(h)}" rx="0.5" fill="#fff" stroke="${col}" stroke-width="0.2"/>` +
    `<text x="${f2(p[0])}" y="${f2(p[1] + size * 0.36)}" font-size="${size}" text-anchor="middle" font-weight="600" fill="${col}">${text}</text>`;
}
// cote : a, b en cm ; off en cm (perpendiculaire, + = à gauche du vecteur a→b tourné)
function dim(P, a, b, code, val, o = {}) {
  const off = o.off || 0;
  const v = G.nrm(sub(b, a));
  const nn = [v[1], -v[0]];
  const A = add(a, mul(nn, off)), Bp = add(b, mul(nn, off));
  const pa = P(A), pb = P(Bp);
  let g = '';
  if (off) {
    const ea = P(o.ea || a), eb = P(o.eb || b);
    const ex = (q, e) => { const u = G.nrm(sub(q, e)); return add(q, mul(u, 1.2)); };
    g += `<path d="M ${f2(ea[0])} ${f2(ea[1])} L ${f2(ex(pa, ea)[0])} ${f2(ex(pa, ea)[1])} M ${f2(eb[0])} ${f2(eb[1])} L ${f2(ex(pb, eb)[0])} ${f2(ex(pb, eb)[1])}" stroke="${RED}" stroke-width="0.13" stroke-dasharray="0.8 0.5" fill="none"/>`;
  }
  g += `<line x1="${f2(pa[0])}" y1="${f2(pa[1])}" x2="${f2(pb[0])}" y2="${f2(pb[1])}" stroke="${RED}" stroke-width="0.22"/>`;
  g += arrowHead(pa, pb, RED) + arrowHead(pb, pa, RED);
  const t = o.t == null ? 0.5 : o.t;
  let lp = o.lab ? P(o.lab) : lerp(pa, pb, t);
  if (o.lab) {
    const m = lerp(pa, pb, t);
    g += `<line x1="${f2(m[0])}" y1="${f2(m[1])}" x2="${f2(lp[0])}" y2="${f2(lp[1])}" stroke="${RED}" stroke-width="0.13"/>`;
  }
  g += tag(lp, `${code}  ${val}`);
  return g;
}

// ---------------- légendes fléchées ----------------
function estLines(txt, cpl) { return Math.max(1, Math.ceil(txt.length / cpl)); }
function callouts(P, items, side, xCol, width, ymin, ymax) {
  const L = items.map((it) => {
    const tp = P(it.t);
    const h = estLines(it.fr, width / 1.62) * 3.3 + estLines(it.en, width / 1.5) * 3.0 + 2.6;
    return Object.assign({}, it, { tp, h, k: it.k == null ? tp[1] : P([0, it.k])[1] });
  }).sort((a, b) => a.k - b.k);
  let y = ymin;
  for (const it of L) { it.y = Math.max(it.tp[1] - 1.8, y); y = it.y + it.h; }
  let lim = ymax;
  for (let i = L.length - 1; i >= 0; i--) { if (L[i].y + L[i].h > lim) L[i].y = lim - L[i].h; lim = L[i].y; }
  let svg = '', html = '';
  L.forEach((it, i) => {
    const num = it.n;
    const ay = it.y + 1.8;
    const ax = side === 'L' ? xCol + width + 1.5 : xCol - 1.5;
    const ex = side === 'L' ? ax + 4 : ax - 4;
    svg += `<path d="M ${f2(ax)} ${f2(ay)} L ${f2(ex)} ${f2(ay)} L ${f2(it.tp[0])} ${f2(it.tp[1])}" fill="none" stroke="${INK}" stroke-width="0.17"/>`;
    svg += arrowHead(it.tp, [ex, ay], INK, 1.5, 0.5);
    html += `<div class="co ${side}" style="left:${f2(xCol)}mm;top:${f2(it.y)}mm;width:${width}mm"><div class="fr">${nb(it.fr)}</div><div class="en">${it.en}</div></div>`;
  });
  return { svg, html };
}

function svgWrap(inner) { return `<svg class="art" viewBox="0 0 297 210" xmlns="http://www.w3.org/2000/svg" font-family="Inter">${inner}</svg>`; }
function grp(ox, oy, s, inner) { return `<g transform="translate(${f2(ox)} ${f2(oy)}) scale(${s})">${inner}</g>`; }
function note(x, y, w, fr, en, align = 'left') {
  return `<div class="note" style="left:${x}mm;top:${y}mm;width:${w}mm;text-align:${align}">${nb(fr)}<br><i>${en}</i></div>`;
}

// ================= PAGE 1 : DEVANT =================
function page1() {
  const s = 1.36, ox = 148.5, oy = 49;
  const P = tfm(ox, oy, s);
  const cuffL = MIR(sub(lerp(G.CO, G.CI, 0.5), mul(G.dv, 3)));
  const left = [
    { t: [-10.9, 7.5], fr: 'Col tailleur, tombant 4,5 cm, pied 3 cm', en: 'Tailored collar, 4.5 cm fall, 3 cm stand' },
    { t: [-7.6, 50], fr: 'Fermeture croisée 4 boutons (2 × 2), dont 2 boutonnés', en: 'Double-breasted 4-button front (2 × 2), 2 to button' },
    { t: [-4.4, 60], fr: 'Boutonnières à œillet 2,4 cm sur devant gauche', en: '2.4 cm keyhole buttonholes on left front' },
    { t: [-9, 68], fr: 'Croisure de 9 cm du milieu devant au bord', en: '9 cm overlap from centre front to front edge' },
    { t: [-24.6, 40], fr: 'Couture de petit côté', en: 'Side panel seam' },
    { t: [-18, 58.5], fr: 'Poches basses passepoilées sans rabat, 15 × 1 cm (2 passepoils de 0,5 cm)', en: 'Jetted lower pockets without flap, 15 × 1 cm (two 0.5 cm jets)' },
    { t: cuffL, fr: 'Fente de manche fonctionnelle, 3 boutons (voir vue dos)', en: 'Working sleeve vent, 3 buttons (see back view)' },
    { t: [-8.7, 78.2], fr: 'Bas droit, coins arrondis (rayon 1 cm)', en: 'Straight hem, rounded corners (1 cm radius)' },
  ];
  const right = [
    { t: [8.7, 15.4], fr: 'Cran de col ouvert 3,5 cm', en: '3.5 cm notch opening' },
    { t: [17, 2.64], fr: 'Épaule naturelle, épaulette 1 cm', en: 'Natural shoulder, 1 cm shoulder pad' },
    { t: [7.3, 21], fr: 'Boutonnière milanaise 2,2 cm sur revers gauche', en: '2.2 cm Milanese buttonhole on left lapel' },
    { t: [1.5, 30], fr: 'Revers cranté 9 cm, cassure au 1er rang de boutons', en: '9 cm notch lapel, rolling to the first button row' },
    { t: [21, 22.6], fr: 'Poche poitrine gauche à patte 10,5 × 2,4 cm, inclinée de 1,5 cm', en: 'Left chest welt pocket 10.5 × 2.4 cm, 1.5 cm slant' },
    { t: sub(lerp(G.O1, G.CO, 0.6), mul(G.nv, 5)), fr: 'Manche tailleur deux pièces, montée', en: 'Two-piece set-in tailored sleeve' },
    { t: [18.2, 36], fr: 'Pince devant, de la poitrine à la poche', en: 'Front dart, from chest to pocket' },
    { t: [7.3, 60.6], fr: 'Boutons corozo 32L (Ø 20 mm), 4 trous', en: '32L (Ø 20 mm) corozo buttons, 4 holes' },
  ];
  const cl = callouts(P, left, 'L', 12, 56, 34, 162);
  const cr = callouts(P, right, 'R', 229, 56, 34, 162);
  const cf = `<path d="M ${f2(P([0, 22])[0])} ${f2(P([0, 22])[1])} L ${f2(P([0, 81])[0])} ${f2(P([0, 81])[1])}" stroke="#777" stroke-width="0.15" stroke-dasharray="3 0.8 0.6 0.8"/>` +
    `<text x="${f2(P([0, 82.6])[0])}" y="${f2(P([0, 82.6])[1])}" font-size="2" text-anchor="middle" fill="#555">Milieu devant · <tspan font-style="italic">Centre front</tspan></text>`;
  const art = svgWrap(grp(ox, oy, s, D.front(s)) + cf + cl.svg + cr.svg);
  const body = art + cl.html + cr.html +
    note(76, 167, 145, 'Aucune surpiqûre apparente, bords nets. Dessin non à l\'échelle : les cotes font foi.', 'No visible topstitching, clean edges. Drawing not to scale: dimensions prevail.', 'center');
  return pageHTML(1, 'Vue devant — descriptif', 'Front view — description', body);
}

// ================= PAGE 2 : DOS =================
function page2() {
  const s = 1.36, ox = 148.5, oy = 48;
  const P = tfm(ox, oy, s);
  const seamL = MIR(sub(lerp(G.O1, G.CO, 0.4), mul(G.nv, 2.6)));
  const left = [
    { t: [-5, 1.6], fr: 'Col : tombant 4,5 cm au milieu dos, dessous de col en feutre', en: 'Collar: 4.5 cm fall at centre back, melton undercollar' },
    { t: [-17, 2.64], fr: 'Couture d\'épaule', en: 'Shoulder seam' },
    { t: [-24.0, 16], fr: 'Emmanchure montée, tête de manche avec cigarette', en: 'Set-in armhole, sleeve head roll' },
    { t: [-21.35, 44], fr: 'Couture de côté dos (petit côté)', en: 'Back side panel seam' },
    { t: seamL, fr: 'Couture de coude', en: 'Elbow seam' },
    { t: [-14, 78.5], fr: 'Bas droit, ourlet 4 cm au point invisible', en: 'Straight hem, 4 cm blind-stitched' },
  ];
  const vt = sub(sub(G.CO, mul(G.nv, 2.6)), mul(G.dv, 10));
  const right = [
    { t: [0, 30], fr: 'Couture milieu dos', en: 'Centre back seam' },
    { t: [0, 66], k: 90, fr: 'Fente milieu dos 24 cm, croisure 4 cm', en: '24 cm centre back vent, 4 cm overlap' },
    { t: vt, fr: 'Fente de manche fonctionnelle 10 cm', en: 'Working 10 cm sleeve vent' },
    { t: add(sub(sub(G.CO, mul(G.dv, 5)), mul(G.nv, 1.4)), mul(G.nv, 0.8)), fr: '3 boutons corozo 24L (Ø 15 mm), boutonnières fonctionnelles 1,8 cm, entraxe 2 cm', en: '3 × 24L (Ø 15 mm) corozo buttons, working 1.8 cm buttonholes, 2 cm apart' },
    { t: lerp(G.CO, G.CI, 0.5), fr: 'Ourlet de manche 4 cm', en: '4 cm sleeve hem' },
  ];
  const cl = callouts(P, left, 'L', 12, 56, 34, 162);
  const cr = callouts(P, right, 'R', 229, 56, 34, 162);
  const art = svgWrap(grp(ox, oy, s, D.back(s)) + cl.svg + cr.svg);
  const body = art + cl.html + cr.html +
    note(76, 167, 145, 'Trait pointillé : élément non visible (dessous de fente). Aucune surpiqûre apparente.', 'Dashed line: hidden element (vent underlap). No visible topstitching.', 'center');
  return pageHTML(2, 'Vue dos — descriptif', 'Back view — description', body);
}

// ================= PAGE 3 : INTÉRIEUR =================
function page3() {
  const s = 1.08, ox = 148.5, oy = 54;
  const P = tfm(ox, oy, s);
  const TR = D.TR, TL = D.TL;
  const right = [
    { t: [0.6, 30], fr: 'Pli d\'aisance milieu dos 2 cm, maintenu sur 4 cm sous l\'encolure', en: '2 cm centre back ease pleat, held for 4 cm below the neck' },
    { t: TR([8, 25]), fr: 'Poche poitrine intérieure gauche passepoilée 14 × 1 cm', en: 'Left inside breast pocket, jetted, 14 × 1 cm' },
    { t: TR([4, 30.2]), fr: 'Patte pointue 5 × 5 cm, bouton corozo 20L (Ø 12,7 mm)', en: '5 × 5 cm pointed tab, 20L (Ø 12.7 mm) corozo button' },
    { t: TR([-2.5, 34.5]), fr: 'Poche stylo passepoilée 8 × 1 cm', en: 'Jetted pen pocket 8 × 1 cm' },
    { t: TR(lerp(G.B, G.R, 0.25)), fr: 'Revers déplié, ligne de cassure', en: 'Lapel unfolded, roll line' },
    { t: TR([6.5, 50.8]), fr: 'Bouton intérieur (bouton de chevalier) corozo 24L (Ø 15 mm)', en: 'Inside jigger button, 24L (Ø 15 mm) corozo' },
    { t: TR([-4, 60]), fr: 'Parementure en tissu principal, 9 cm au bas', en: 'Self-fabric facing, 9 cm at hem' },
    { t: [30.1, 65], fr: 'Étiquette composition-entretien 30 × 70 mm, couture côté gauche, à 17 cm du bas', en: '30 × 70 mm care label, left side seam, 17 cm above hem' },
    { t: TR([-4.5, 74.5]), fr: 'Ourlet 4 cm', en: '4 cm hem' },
    { t: [14, 75.6], fr: 'Pli d\'aisance bas de doublure 1,5 cm', en: '1.5 cm lining jump hem' },
  ];
  const left = [
    { t: [-5, -1.2], fr: 'Pied de col, dessous de col en feutre', en: 'Collar stand, melton undercollar' },
    { t: [-1.5, 3.6], fr: 'Suspente : ganse 6 mm, 7 cm', en: 'Hanger loop: 6 mm tape, 7 cm' },
    { t: [-2.5, 5.6], fr: 'Griffe tissée 50 × 20 mm, à 2 cm de l\'encolure', en: 'Woven brand label 50 × 20 mm, 2 cm below neck' },
    { t: [-1, 7.4], fr: 'Étiquette taille 20 × 15 mm', en: 'Size label 20 × 15 mm' },
    { t: [-9, 5.6], fr: 'Parementure d\'encolure dos (tissu)', en: 'Back neck facing (self fabric)' },
    { t: TL([6, 25]), fr: 'Poche intérieure droite passepoilée 14 × 1 cm', en: 'Right inside pocket, jetted, 14 × 1 cm' },
    { t: TL([5, 40.5]), fr: 'Poche téléphone passepoilée 12 × 1 cm', en: 'Jetted phone pocket 12 × 1 cm' },
    { t: TL([-5.4, 50]), fr: 'Boutonnière à œillet 1,8 cm (bouton intérieur)', en: '1.8 cm keyhole buttonhole (jigger)' },
    { t: [-40, 55], fr: 'Doublure 100 % cupro, ton sur ton', en: '100% cupro lining, tone-on-tone' },
    { t: [-2, 64], fr: 'Fente milieu dos, doublure découpée', en: 'Centre back vent, lining cut around' },
  ];
  const cl = callouts(P, left, 'L', 12, 60, 33, 161);
  const cr = callouts(P, right, 'R', 225, 60, 33, 161);
  const art = svgWrap(grp(ox, oy, s, D.inside(s)) + cl.svg + cr.svg);
  const body = art + cl.html + cr.html +
    note(76, 166, 145, 'Veste ouverte, vue de l\'intérieur. Manches doublées (non représentées), plis d\'aisance de manche 1 cm. Coutures ouvertes, repassées.', 'Jacket opened, inside view. Lined sleeves (not shown), 1 cm sleeve lining ease. Seams pressed open.', 'center');
  return pageHTML(3, 'Vue intérieure — descriptif', 'Inside view — description', body);
}

// ---------------- tableau de mesures ----------------
function table(rows, x, y, w, cls = '') {
  return `<div class="tb ${cls}" style="left:${x}mm;top:${y}mm;width:${w}mm"><table>
  <thead><tr><th class="c">Code</th><th>Point de mesure · <i>Point of measure</i></th><th class="n">T48<br><i>cm</i></th><th class="n">Tol.<br><i>± cm</i></th></tr></thead>
  <tbody>${rows.map((r) => `<tr><td class="c"><b>${r[0]}</b></td><td><div class="fr">${nb(r[1])}</div><div class="en">${r[2]}</div></td><td class="n"><b>${r[3]}</b></td><td class="n">${r[4]}</td></tr>`).join('')}</tbody></table></div>`;
}

// ================= PAGE 4 : MESURES DEVANT =================
const FRONT_POM = [
  ['A', 'Longueur devant (PHE → bas)', 'Front length (HPS to hem)', '78,5', '1,0'],
  ['B', '½ tour de poitrine (2,5 cm sous l\'emmanchure)', '½ chest (2.5 cm below armhole)', '56,0', '1,0'],
  ['C', '½ tour de taille (à 44 cm du PHE)', '½ waist (44 cm from HPS)', '51,0', '1,0'],
  ['D', '½ tour de bas', '½ hem sweep', '58,0', '1,0'],
  ['E', 'Largeur d\'épaules (point d\'épaule à point d\'épaule)', 'Across shoulders (shoulder point to shoulder point)', '46,0', '0,5'],
  ['F', 'Longueur d\'épaule', 'Shoulder length', '15,0', '0,3'],
  ['G', 'Carrure devant (à 15 cm du PHE)', 'Across front (15 cm from HPS)', '40,0', '0,5'],
  ['H', 'Largeur d\'encolure (couture à couture)', 'Neck width (seam to seam)', '17,0', '0,3'],
  ['I', 'Hauteur du point de cassure depuis le PHE', 'Break point height from HPS', '48,0', '0,5'],
  ['J', 'Largeur de revers', 'Lapel width', '9,0', '0,3'],
  ['K', 'Ouverture du cran', 'Notch opening', '3,5', '0,2'],
  ['L', '1er rang de boutons depuis le PHE', 'First button row from HPS', '50,0', '0,5'],
  ['M', 'Entraxe horizontal des boutons', 'Horizontal button spacing', '13,0', '0,3'],
  ['N', 'Entraxe vertical des boutons', 'Vertical button spacing', '10,0', '0,3'],
  ['O', 'Croisure (milieu devant → bord)', 'Overlap (centre front to edge)', '9,0', '0,3'],
  ['P', 'Poche poitrine : ouverture', 'Chest pocket: opening', '10,5', '0,3'],
  ['Q', 'Poche poitrine : hauteur de patte', 'Chest pocket: welt height', '2,4', '0,1'],
  ['R', 'Poche poitrine : angle arrière depuis le PHE', 'Chest pocket: back corner from HPS', '23,5', '0,5'],
  ['S', 'Poche basse : ouverture', 'Lower pocket: opening', '15,0', '0,3'],
  ['T', 'Poche basse : hauteur depuis le bas', 'Lower pocket: height from hem', '20,5', '0,5'],
  ['U', 'Poche basse : distance au milieu devant', 'Lower pocket: distance from centre front', '10,5', '0,3'],
];
function page4() {
  const s = 1.5, ox = 94, oy = 47;
  const P = tfm(ox, oy, s);
  const foot = (() => { const v = sub(G.LPT, G.B); const t = v[0] * G.ROLL[0] + v[1] * G.ROLL[1]; return add(G.B, mul(G.ROLL, t)); })();
  let g = '';
  g += dim(P, [8.5, 0], [8.5, 78.5], 'A', '78,5', { t: 0.865 });
  g += dim(P, [-27.7, 28.5], [27.7, 28.5], 'B', '56', { t: 0.7 });
  g += dim(P, [-25.5, 44], [25.5, 44], 'C', '51', { t: 0.7 });
  g += dim(P, [-29, 78.5], [29, 78.5], 'D', '58', { off: -4.5, t: 0.35 });
  g += dim(P, [-23, 4.5], [23, 4.5], 'E', '46', { off: 10.5, t: 0.25 });
  g += dim(P, G.HPS, G.SP, 'F', '15', { off: 2.6, t: 0.55 });
  g += dim(P, [-8.5, 0], [8.5, 0], 'H', '17', { off: 2.6, t: 0.5, lab: [-14, -2.6] });
  g += dim(P, [-20, 15], [20, 15], 'G', '40', { t: 0.08 });
  g += dim(P, [-9, 0], [-9, 48], 'I', '48', { off: -4, t: 0.42, ea: [-8.5, 0] });
  g += dim(P, [-6.5, 0], [-6.5, 50], 'L', '50', { off: -14, t: 0.8, ea: [-8.5, 0] });
  g += dim(P, foot, G.LPT, 'J', '9', { t: 0.5, lab: [18.5, 32] });
  g += dim(P, G.CPT, G.LPT, 'K', '3,5', { off: -1.4, t: 0.5, lab: [16.8, 11.8] });
  g += dim(P, [-6.5, 60], [6.5, 60], 'M', '13', { off: -2.8, t: 0.5 });
  g += dim(P, [6.5, 50], [6.5, 60], 'N', '10', { off: -2.6, t: 0.5, lab: [3.4, 47] });
  g += dim(P, [-9, 70.5], [0, 70.5], 'O', '9', { t: 0.5 });
  g += dim(P, [12.5, 22.6], [23, 21.1], 'P', '10,5', { off: 1.6, t: 0.5 });
  g += dim(P, [12.5, 25], [12.5, 22.6], 'Q', '2,4', { off: 1.3, t: 0.5, lab: [5, 23.6] });
  g += dim(P, [23.2, 0], [23.2, 23.5], 'R', '23,5', { t: 0.33 });
  g += dim(P, [10.5, 57.5], [25.5, 57.5], 'S', '15', { off: 1.6, t: 0.62 });
  g += dim(P, [19, 58.5], [19, 78.5], 'T', '20,5', { t: 0.5 });
  g += dim(P, [0, 58], [10.5, 58], 'U', '10,5', { off: 1.2, t: 0.5, lab: [4.8, 54.2] });
  const cf = `<path d="M ${f2(P([0, 22])[0])} ${f2(P([0, 22])[1])} L ${f2(P([0, 82])[0])} ${f2(P([0, 82])[1])}" stroke="#777" stroke-width="0.15" stroke-dasharray="3 0.8 0.6 0.8"/>`;
  const art = svgWrap(grp(ox, oy, s, D.front(s)) + cf + g);
  const body = art + table(FRONT_POM, 182, 31, 103, 'pom') +
    note(12, 180, 165, 'PHE : point haut d\'épaule (base du col). Mesures prises à plat, vêtement boutonné.', 'HPS: high point shoulder (collar base). Measured flat, garment buttoned.');
  return pageHTML(4, 'Mesures — vue devant', 'Measurements — front view', body);
}

// ================= PAGE 5 : MESURES DOS =================
const BACK_POM = [
  ['V', 'Longueur milieu dos (couture de col → bas)', 'Centre back length (collar seam to hem)', '76,0', '1,0'],
  ['W', 'Carrure dos (à 15 cm du PHE)', 'Across back (15 cm from HPS)', '43,0', '0,5'],
  ['X', 'Hauteur du col au milieu dos (tombant)', 'Collar height at centre back (fall)', '4,5', '0,2'],
  ['Y', 'Hauteur du pied de col (non visible)', 'Collar stand height (hidden)', '3,0', '0,2'],
  ['Z', 'Fente milieu dos : longueur', 'Centre back vent: length', '24,0', '0,5'],
  ['AA', 'Fente milieu dos : croisure', 'Centre back vent: overlap', '4,0', '0,2'],
  ['AB', 'Emmanchure droite (point d\'épaule → dessous de bras)', 'Armhole straight (shoulder point to underarm)', '23,5', '0,5'],
  ['AC', 'Hauteur d\'ourlet bas (non visible)', 'Body hem depth (hidden)', '4,0', '0,2'],
  ['AD', 'Profondeur d\'encolure dos (non visible)', 'Back neck drop (hidden)', '2,5', '0,2'],
  ['AE', 'Largeur d\'épaules (identique devant, cote E)', 'Across shoulders (same as front, E)', '46,0', '0,5'],
  ['AF', '½ tour de bas dos (identique devant, cote D)', '½ hem sweep (same as front, D)', '58,0', '1,0'],
];
function page5() {
  const s = 1.42, ox = 92, oy = 46;
  const P = tfm(ox, oy, s);
  let g = '';
  g += dim(P, [0, 2.5], [0, 78.5], 'V', '76', { off: -3.5, t: 0.42 });
  g += dim(P, [-21.5, 15], [21.5, 15], 'W', '43', { t: 0.22 });
  g += dim(P, [0, -0.7], [0, 3.8], 'X', '4,5', { off: 2.5, t: 0.5, lab: [8.5, -2.6] });
  g += dim(P, [-4, 54.5], [-4, 78.5], 'Z', '24', { off: 3, t: 0.4 });
  g += dim(P, [-4, 71], [0, 71], 'AA', '4', { t: 0.5, lab: [-12.5, 68] });
  g += dim(P, G.SP, G.U, 'AB', '23,5', { t: 0.5, lab: [17.5, 21] });
  g += `<path d="M ${f2(P([-28.8, 74.5])[0])} ${f2(P([-28.8, 74.5])[1])} L ${f2(P([28.8, 74.5])[0])} ${f2(P([28.8, 74.5])[1])}" stroke="#555" stroke-width="0.15" stroke-dasharray="1 0.7"/>`;
  g += dim(P, [14, 74.5], [14, 78.5], 'AC', '4', { t: 0.5, lab: [14, 70.5] });
  g += dim(P, [-23, 4.5], [23, 4.5], 'AE', '46', { off: 11, t: 0.25 });
  g += dim(P, [-29, 78.5], [29, 78.5], 'AF', '58', { off: -4.5, t: 0.35 });
  const art = svgWrap(grp(ox, oy, s, D.back(s)) + g);
  const body = art + table(BACK_POM, 180, 31, 105) +
    note(180, 140, 105, 'Les mesures de manche (longueur, biceps, coude, bas, fente, boutons) sont détaillées page 6.', 'Sleeve measurements (length, biceps, elbow, opening, vent, buttons) are detailed on page 6.') +
    note(12, 168, 160, 'Trait pointillé gris : ligne d\'ourlet, non visible à l\'endroit.', 'Grey dashed line: hem line, not visible on the right side.');
  return pageHTML(5, 'Mesures — vue dos', 'Measurements — back view', body);
}

// ================= PAGE 6 : MESURES MANCHE =================
const SLEEVE_POM = [
  ['AG', 'Longueur de manche (sommet de tête → bas)', 'Sleeve length (top of sleeve head to hem)', '64,0', '1,0'],
  ['AH', 'Longueur dessous de manche', 'Underarm sleeve length', '46,0', '0,5'],
  ['AI', 'Hauteur de tête de manche', 'Sleeve cap height', '17,0', '0,3'],
  ['AJ', '½ tour de biceps (au dessous de bras)', '½ biceps (at underarm)', '20,0', '0,5'],
  ['AK', '½ tour de coude (mi-longueur dessous de manche)', '½ elbow (half underarm length)', '16,5', '0,5'],
  ['AL', '½ bas de manche', '½ sleeve opening', '14,0', '0,3'],
  ['AM', 'Fente de manche : longueur', 'Sleeve vent: length', '10,0', '0,3'],
  ['AN', '1er bouton depuis le bas (centre)', 'First button from hem (centre)', '3,0', '0,2'],
  ['AO', 'Entraxe des boutons de manche', 'Sleeve button spacing', '2,0', '0,1'],
  ['AP', 'Hauteur d\'ourlet de manche (non visible)', 'Sleeve hem depth (hidden)', '4,0', '0,2'],
  ['AQ', 'Centre bouton → bord de fente', 'Button centre to vent edge', '1,4', '0,1'],
  ['AR', 'Boutonnière de manche : longueur', 'Sleeve buttonhole: length', '1,8', '0,1'],
];
function page6() {
  const SL = D.SL;
  const s = 1.85, ox = 30, oy = 41;
  const P = tfm(ox, oy, s);
  let g = grp(ox, oy, s, D.sleeve(s));
  g += dim(P, [10.5, 0], [10.5, 63.8], 'AG', '64', { off: -12.5, t: 0.3, ea: SL.crown, eb: SL.H2 });
  g += dim(P, SL.A, SL.H1, 'AH', '46', { off: 4.5, t: 0.28 });
  g += dim(P, [10.5, 0], [10.5, 17], 'AI', '17', { t: 0.55 });
  g += dim(P, SL.A, SL.Bk, 'AJ', '20', { t: 0.3 });
  g += dim(P, SL.E1, SL.E2, 'AK', '16,5', { t: 0.4 });
  g += dim(P, SL.H1, SL.H2, 'AL', '14', { off: -3.5, t: 0.45 });
  // détail fente (zoom)
  const zx = 92, zy = 40, zs = 4.4, x0 = 3, y0 = 50.2, wz = 19, hz = 15.6;
  const Z = tfm(zx - x0 * zs, zy - y0 * zs, zs);
  let z = `<defs><clipPath id="zc"><rect x="${zx}" y="${zy}" width="${f2(wz * zs)}" height="${f2(hz * zs)}"/></clipPath></defs>`;
  z += `<g clip-path="url(#zc)">${grp(zx - x0 * zs, zy - y0 * zs, zs, D.sleeve(zs))}</g>`;
  z += `<rect x="${zx}" y="${zy}" width="${f2(wz * zs)}" height="${f2(hz * zs)}" fill="none" stroke="#999" stroke-width="0.2"/>`;
  z += `<text x="${zx}" y="${zy - 2.5}" font-size="2.6" font-weight="600" fill="${INK}">Détail fente de manche · <tspan font-weight="400" font-style="italic">Sleeve vent detail</tspan> (×2,4)</text>`;
  // cadre de repérage sur la manche
  const r0 = P([x0, y0]);
  g += `<rect x="${f2(r0[0])}" y="${f2(r0[1])}" width="${f2(wz * s)}" height="${f2(hz * s)}" fill="none" stroke="#999" stroke-width="0.2" stroke-dasharray="1 0.6"/>`;
  g += `<path d="M ${f2(r0[0] + wz * s)} ${f2(r0[1])} L ${zx} ${f2(zy + hz * zs)}" stroke="#bbb" stroke-width="0.15"/>`;
  const bx = (k) => 15.6 - 1.4 + 0.02 * k;
  z += dim(Z, [15.6, 53.65], [15.6, 63.65], 'AM', '10', { off: -4.3, t: 0.35 });
  z += dim(Z, [bx(3), 60.65], [bx(3), 63.37], 'AN', '3', { off: 2.6, t: 0.5 });
  z += dim(Z, [bx(5), 58.65], [bx(3), 60.65], 'AO', '2', { off: 2.6, t: 0.5 });
  z += dim(Z, [8, 58.76], [8, 62.79], 'AP', '4', { t: 0.5 });
  z += dim(Z, [bx(7), 55.6], [15.6, 55.6], 'AQ', '1,4', { off: 1.2, t: 0.5, lab: [13.3, 51.6] });
  z += dim(Z, [bx(5) - 0.6, 58.59], [bx(5) + 1.2, 58.71], 'AR', '1,8', { off: -1.5, t: 0.5, lab: [19.4, 57.4] });
  const lbl = (p, fr, en) => { const q = Z(p); return `<text x="${f2(q[0])}" y="${f2(q[1])}" font-size="2.2" fill="${INK}">${fr} · <tspan font-style="italic" fill="#666">${en}</tspan></text>`; };
  const art = svgWrap(g + z);
  const body = art + table(SLEEVE_POM, 186, 31, 99) +
    note(92, 116, 84, 'Bouton corozo 24L, Ø 15,2 mm. Boutonnières fonctionnelles ; boutons cousus avec une tige de fil de 2 mm.', '24L corozo button, Ø 15.2 mm. Working buttonholes; buttons sewn with a 2 mm thread shank.') +
    note(92, 135, 84, 'Manche vue côté extérieur, à plat. Trait pointillé : couture avant (dessous) et ligne d\'ourlet, non visibles.', 'Sleeve laid flat, outer side. Dashed lines: front (under) seam and hem line, not visible.');
  return pageHTML(6, 'Mesures — manche', 'Measurements — sleeve', body);
}

module.exports = { page1, page2, page3, page4, page5, page6, pageHTML, nb, D, G, RED, INK, tfm, grp, svgWrap, note };
