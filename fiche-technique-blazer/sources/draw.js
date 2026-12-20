// Rendu SVG des vues à plat (coordonnées cm, épaisseurs passées en cm).
const G = require('./geo.js');
const { d, MIR, add, sub, mul, lerp } = G;

function mk(s) {
  // s = mm par cm ; renvoie des épaisseurs en unités cm
  return { main: 0.34 / s, seam: 0.2 / s, fine: 0.15 / s, dash: `${1.2 / s} ${0.8 / s}`, dot: `${0.5 / s} ${0.6 / s}` };
}
const path = (dd, o) => `<path d="${dd}" fill="${o.fill || 'none'}" stroke="${o.stroke || 'none'}" stroke-width="${o.w || 0}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
const line = (a, b, o) => path(`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`, o);

function button(c, r, o, w) {
  const h = r * 0.22, hr = r * 0.09;
  return `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="${o.button}" stroke="${o.stroke}" stroke-width="${w.seam}"/>` +
    `<circle cx="${c[0]}" cy="${c[1]}" r="${r * 0.72}" fill="none" stroke="${o.stroke}" stroke-width="${w.fine * 0.7}"/>` +
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => `<circle cx="${c[0] + i * h}" cy="${c[1] + j * h}" r="${hr}" fill="${o.stroke}"/>`).join('');
}

function defaults(o) {
  return Object.assign({ fill: '#fff', stroke: '#1a1a1a', inside: '#ececec', button: '#fff', lining: '#efede8' }, o || {});
}

// ---------- Vue devant ----------
function front(s, opt) {
  const o = defaults(opt), w = mk(s);
  const S = { fill: o.fill, stroke: o.stroke, w: w.main };
  let g = '';
  // intérieur visible (encolure dos / doublure)
  g += path(d([['M', MIR(G.N)], ['L', G.N], ['L', [0, 30]], ['Z']]), { fill: o.inside });
  // manches
  g += path(d(G.sleeve, MIR), S) + path(d(G.sleeve), S);
  // panneau dessous (droit porté) puis panneau dessus
  g += path(d(G.body, MIR), S) + path(d(G.lapel, MIR), S);
  g += path(d(G.body), S) + path(d(G.lapel), S);
  g += path(d(G.collar), S);
  g += path(d(G.collarFold), { stroke: o.stroke, w: w.seam });
  // coutures
  for (const tf of [(p) => p, MIR]) {
    g += path(d(G.sidePanel, tf), { stroke: o.stroke, w: w.seam });
    g += path(d(G.sidePanelLow, tf), { stroke: o.stroke, w: w.seam });
    g += path(d(G.dart, tf), { stroke: o.stroke, w: w.seam });
    // couture avant de manche
    const a = add(add(G.U, mul(G.nv, 1.8)), mul(G.dv, 3)), b = add(G.CI, mul(G.nv, 1.8)), c = add(G.midI, mul(G.nv, 1.8));
    g += path(d([['M', a], ['Q', c, b]], tf), { stroke: o.stroke, w: w.seam });
    // poche basse
    const P = G.lowPocket;
    g += path(d([['M', [P.x0, P.y - 0.5]], ['L', [P.x1, P.y - 0.5]], ['L', [P.x1, P.y + 0.5]], ['L', [P.x0, P.y + 0.5]], ['Z']], tf), { fill: o.fill, stroke: o.stroke, w: w.seam });
    g += path(d([['M', [P.x0, P.y]], ['L', [P.x1, P.y]]], tf), { stroke: o.stroke, w: w.fine });
  }
  // poche poitrine (gauche portée = droite du dessin)
  const cp = G.chestPocket;
  g += path(d([['M', cp.a], ['L', cp.b], ['L', [cp.b[0], cp.b[1] - cp.h]], ['L', [cp.a[0], cp.a[1] - cp.h]], ['Z']]), { fill: o.fill, stroke: o.stroke, w: w.seam });
  // boutonnière de revers
  const u = G.nrm(sub(G.LPT, G.GN));
  const bc = [6.4, 20.6];
  g += line(sub(bc, mul(u, 1.1)), add(bc, mul(u, 1.1)), { stroke: o.stroke, w: w.main * 1.1 });
  // boutonnières devant + boutons
  for (const y of [50, 60]) {
    g += line([-6.5, y], [-4.1, y], { stroke: o.stroke, w: w.main * 1.3 });
  }
  for (const b of G.buttons) g += button(b, 1.0, o, w);
  return g;
}

// ---------- Vue dos ----------
function back(s, opt) {
  const o = defaults(opt), w = mk(s);
  const S = { fill: o.fill, stroke: o.stroke, w: w.main };
  let g = '';
  g += path(d(G.sleeve, MIR), S) + path(d(G.sleeve), S);
  for (const tf of [(p) => p, MIR]) {
    g += path(d([...G.backHalf, ['Z']], tf), { fill: o.fill });
    g += path(d(G.backHalf, tf), { stroke: o.stroke, w: w.main });
  }
  for (const tf of [(p) => p, MIR]) {
    g += path(d(G.backCollar, tf), { fill: o.fill });
    g += path(d(G.backCollar.slice(0, 4), tf), { stroke: o.stroke, w: w.main });
    g += path(d(G.backSide, tf), { stroke: o.stroke, w: w.seam });
    // couture de coude + fente + boutons
    const sa = sub(add(G.O1, mul(G.dv, 1.5)), mul(G.nv, 2.6));
    const sm = sub(G.midO, mul(G.nv, 2.6));
    const se = sub(G.CO, mul(G.nv, 2.6));
    g += path(d([['M', sa], ['Q', sm, se]], tf), { stroke: o.stroke, w: w.seam });
    const vt = sub(se, mul(G.dv, 10));
    g += path(d([['M', vt], ['L', add(vt, mul(G.nv, 1.2))]], tf), { stroke: o.stroke, w: w.seam });
    for (const k of [3, 5, 7]) {
      const c = sub(sub(G.CO, mul(G.dv, k)), mul(G.nv, 1.4));
      g += path(d([['M', sub(c, mul(G.nv, 1.0))], ['L', add(c, mul(G.nv, 0.5))]], tf), { stroke: o.stroke, w: w.main * 1.1 });
      const cc = tf(c);
      g += button(cc, 0.76, o, w);
    }
  }
  // milieu dos + fente
  g += line([0, 3.8], [0, G.HY], { stroke: o.stroke, w: w.seam * 1.2 });
  g += path(`M 0 54.5 L -4 54.5 L -4 ${G.HY}`, { stroke: o.stroke, w: w.fine, dash: w.dash });
  return g;
}

// ---------- Vue intérieure (veste ouverte) ----------
// panneau droit du dessin = devant gauche porté (X = 56 - x)
const TR = (p) => [56 - p[0], p[1]];
const TL = (p) => [-(56 - p[0]), p[1]];
const FAC = [['M', [0, G.HY]], ['C', [0.3, 60], [1.2, 40], [3, 26]], ['C', [5, 12], [9, 4.5], [12.3, 1.2]]];
const FACR = [['M', [12.3, 1.2]], ['C', [9, 4.5], [5, 12], [3, 26]], ['C', [1.2, 40], [0.3, 60], [0, G.HY]]];
const BSIDE = [['C', [27.2, 33], [25.4, 38], G.WA], ['C', [25.6, 52], [28.3, 66], G.HS]];

const TT = (segs, tf) => segs.map((s) => s[0] === 'Z' ? s : [s[0], ...s.slice(1).map(tf)]);
function insidePanel(tf, o, w) {
  const sx = tf === TR ? (p) => p : MIR;
  const u = G.ROLL;
  const rC = G.reflect(G.CQ, G.B, u), rL = G.reflect(G.LPT, G.B, u), rG = G.reflect(G.GN, G.B, u);
  const outline = d([['M', sx(G.HS)], ...TT([['L', [G.EDGE + 1, G.HY]], ['Q', [G.EDGE, G.HY], [G.EDGE, G.HY - 1]], ['L', G.B], ['Q', rC, rL], ['L', rG], ['L', G.R], ['Q', [6.8, 4.5], G.HPS], ['L', G.SP], ['C', [23.5, 14], [24.6, 23.6], G.U]], tf), ...TT(BSIDE, sx), ['Z']]);
  let g = path(outline, { fill: o.fill });
  const lin = d([['M', tf([12.3, 1.2])], ...TT([['L', G.SP], ['C', [23.5, 14], [24.6, 23.6], G.U]], tf), ...TT(BSIDE, sx), ['L', tf([0, G.HY])], ...TT(FAC.slice(1), tf), ['Z']]);
  g += path(lin, { fill: o.lining });
  const x1 = sx([28.85, 0])[0], x0 = tf([0, 0])[0];
  g += path(`M ${x1} 76.5 L ${x0} 76.5 L ${x0} ${G.HY} L ${sx(G.HS)[0]} ${G.HY} Z`, { fill: o.fill });
  g += path(`M ${x1} 76.5 L ${x0} 76.5`, { stroke: o.stroke, w: w.seam });
  g += path(`M ${sx([28.7, 0])[0]} 75.6 L ${tf([0.03, 0])[0]} 75.6`, { stroke: o.stroke, w: w.fine, dash: w.dash });
  g += path(d(FAC, tf), { stroke: o.stroke, w: w.seam });
  g += path(d([['M', G.B], ['L', G.R]], tf), { stroke: o.stroke, w: w.fine, dash: w.dash });
  g += path(d([['M', [G.EDGE, 74.5]], ['L', [0, 74.5]]], tf), { stroke: o.stroke, w: w.fine, dash: w.dash });
  g += path(outline, { stroke: o.stroke, w: w.main });
  return g;
}

function jetted(a, b, h, o, w, tf) {
  // poche passepoilée entre a et b (horizontale), hauteur h
  const y = a[1];
  let g = path(d([['M', [a[0], y - h / 2]], ['L', [b[0], y - h / 2]], ['L', [b[0], y + h / 2]], ['L', [a[0], y + h / 2]], ['Z']], tf), { fill: o.fill, stroke: o.stroke, w: w.seam });
  g += path(d([['M', [a[0], y]], ['L', [b[0], y]]], tf), { stroke: o.stroke, w: w.fine });
  return g;
}

function inside(s, opt) {
  const o = defaults(opt), w = mk(s);
  let g = '';
  // dos : doublure
  for (const tf of [(p) => p, MIR]) {
    g += path(d([...G.backHalf, ['Z']], tf), { fill: o.lining });
  }
  // col (pied) vu de l'intérieur
  const col = [['M', [-8.5, 0]], ['Q', [0, 5], [8.5, 0]], ['L', [8.9, -2.9]], ['Q', [0, 1.9], [-8.9, -2.9]], ['Z']];
  g += path(d(col), { fill: o.fill, stroke: o.stroke, w: w.main });
  // parementure d'encolure dos
  const fac = [['M', [-8.5, 0]], ['Q', [-6, 2.3], [0, 2.5]], ['Q', [6, 2.3], [8.5, 0]], ['L', [12.3, 1.27]], ['C', [10, 6.5], [4, 8.5], [0, 8.5]], ['C', [-4, 8.5], [-10, 6.5], [-12.3, 1.27]], ['Z']];
  g += path(d(fac), { fill: o.fill, stroke: o.stroke, w: w.seam });
  // fente : tissu visible
  g += path(`M -4 54.5 L 4 54.5 L 4 ${G.HY} L -4 ${G.HY} Z`, { fill: o.fill, stroke: o.stroke, w: w.seam });
  g += line([0, 54.5], [0, G.HY], { stroke: o.stroke, w: w.seam });
  // bande d'ourlet dos
  g += path(`M -28.85 76.5 L -4 76.5 L -4 ${G.HY} L -29 ${G.HY} Z M 4 76.5 L 28.85 76.5 L 29 ${G.HY} L 4 ${G.HY} Z`, { fill: o.fill });
  g += path(`M -28.85 76.5 L -4 76.5 M 4 76.5 L 28.85 76.5`, { stroke: o.stroke, w: w.seam });
  g += path(`M -28.7 75.6 L -4 75.6 M 4 75.6 L 28.7 75.6`, { stroke: o.stroke, w: w.fine, dash: w.dash });
  // pli d'aisance milieu dos
  g += line([0, 8.5], [0, 54.5], { stroke: o.stroke, w: w.seam });
  g += line([-1, 8.5], [-1, 12.5], { stroke: o.stroke, w: w.fine, dash: w.dash });
  g += line([1, 8.5], [1, 12.5], { stroke: o.stroke, w: w.fine, dash: w.dash });
  // contour dos
  for (const tf of [(p) => p, MIR]) g += path(d(G.backHalf, tf), { stroke: o.stroke, w: w.main });
  // griffe, étiquette taille, suspente
  g += `<rect x="-2.5" y="4.6" width="5" height="2" fill="#1a1a1a" stroke="${o.stroke}" stroke-width="${w.fine}"/>`;
  g += `<text x="0" y="5.95" font-size="0.62" text-anchor="middle" fill="#f1ede4" font-family="Inter" font-weight="600" letter-spacing="0.05">CLAUDE MONTANA</text>`;
  g += `<rect x="-1" y="6.6" width="2" height="1.5" fill="#fff" stroke="${o.stroke}" stroke-width="${w.fine}"/>`;
  g += `<text x="0" y="7.62" font-size="0.75" text-anchor="middle" fill="#1a1a1a" font-family="Inter" font-weight="600">48</text>`;
  g += path('M -1.5 2.45 C -1.5 5.2, 1.5 5.2, 1.5 2.45', { stroke: o.stroke, w: w.main * 0.9 });
  // panneaux devant
  g += insidePanel(TR, o, w) + insidePanel(TL, o, w);
  // poches intérieures – devant gauche porté (droite du dessin)
  g += jetted([-3, 25], [11, 25], 1, o, w, TR);
  // patte pointue + bouton
  g += path(d([['M', [1.5, 25.5]], ['L', [6.5, 25.5]], ['L', [4, 30.5]], ['Z']], TR), { fill: o.fill, stroke: o.stroke, w: w.seam });
  g += line(TR([4, 28.6]), TR([4, 30.0]), { stroke: o.stroke, w: w.main });
  g += button(TR([4, 29.6]), 0.635, o, w);
  g += jetted([-6.5, 34], [1.5, 34], 1, o, w, TR);
  // bouton intérieur (chevalier)
  g += button(TR([6.5, 50]), 0.76, o, w);
  // étiquette composition couture côté gauche
  g += `<rect x="28.6" y="61.5" width="3" height="7" fill="#fff" stroke="${o.stroke}" stroke-width="${w.seam}"/>`;
  for (let i = 0; i < 5; i++) g += line([29.2, 62.7 + i * 1.1], [31.0, 62.7 + i * 1.1], { stroke: '#888', w: w.fine * 0.8 });
  // devant droit porté (gauche du dessin)
  g += jetted([-3, 25], [11, 25], 1, o, w, TL);
  g += jetted([-1, 40], [11, 40], 1, o, w, TL);
  // boutonnière intérieure (pour bouton de chevalier)
  g += line(TL([-6.5, 50]), TL([-4.7, 50]), { stroke: o.stroke, w: w.main * 1.3 });
  return g;
}

// ---------- Manche seule (vue extérieure, à plat) ----------
const SL = {
  A: [0, 17], Bk: [20, 17], crown: [10.5, 0], E1: [1.8, 40], E2: [18.3, 40], H1: [5, 62.5], H2: [18.8, 63.8],
};
SL.outline = [['M', SL.A], ['C', [3, 6], [7, 0.4], SL.crown], ['C', [14.5, 0.3], [19, 5], SL.Bk], ['Q', [19.6, 30], SL.E2], ['Q', [18.6, 52], SL.H2], ['L', SL.H1], ['Q', [2.6, 50], SL.E1], ['Q', [0.6, 28], SL.A], ['Z']];
SL.seam = (t) => lerp([17.0, 9.2], [15.6, 63.65], t);
function sleeve(s, opt) {
  const o = defaults(opt), w = mk(s);
  let g = path(d(SL.outline), { fill: o.fill, stroke: o.stroke, w: w.main });
  // couture de coude
  g += path(`M 17 9.2 Q 17.4 36 15.6 63.65`, { stroke: o.stroke, w: w.seam });
  // couture avant (dessous de manche, légèrement visible)
  g += path(`M 2.4 18.5 Q 2.6 40 6.2 62.6`, { stroke: o.stroke, w: w.seam, dash: w.dash });
  // ourlet invisible
  g += path(`M 5.35 58.5 L 18.6 59.8`, { stroke: o.stroke, w: w.fine, dash: w.dash });
  // fente : haut de fente
  g += line([15.95, 53.65], [17.6, 53.8], { stroke: o.stroke, w: w.seam });
  for (const k of [3, 5, 7]) {
    const y = 63.65 - k;
    const x = 15.6 - 1.4 + 0.02 * k;
    g += line([x - 0.6, y - 0.06], [x + 1.2, y + 0.06], { stroke: o.stroke, w: w.main * 1.1 });
    g += button([x, y], 0.76, o, w);
  }
  return g;
}

module.exports = { front, back, inside, sleeve, SL, TR, TL, mk, button, defaults };
