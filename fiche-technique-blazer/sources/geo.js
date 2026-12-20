// Géométrie du blazer croisé – coordonnées en cm.
// Vue devant : x depuis le milieu devant (positif = droite du dessin = côté gauche porté),
// y vers le bas depuis la ligne du point haut d'épaule (PHE).
const G = {};
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];
const len = (a) => Math.hypot(a[0], a[1]);
const nrm = (a) => mul(a, 1 / len(a));
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
G.add = add; G.sub = sub; G.mul = mul; G.len = len; G.nrm = nrm; G.lerp = lerp;

function lineInter(p, r, q, s) {
  // p + t r = q + u s
  const cr = r[0] * s[1] - r[1] * s[0];
  const t = ((q[0] - p[0]) * s[1] - (q[1] - p[1]) * s[0]) / cr;
  return add(p, mul(r, t));
}
function reflect(P, A, u) {
  const v = sub(P, A);
  const d = v[0] * u[0] + v[1] * u[1];
  return sub(add(A, mul(u, 2 * d)), v);
}
G.reflect = reflect;

// Points clés
const HPS = [8.5, 0], SP = [23, 4.5], U = [28, 26], WA = [25.5, 44], HS = [29, 78.5];
const HY = 78.5, EDGE = -9, B = [EDGE, 48], N = [6.2, 3.2];
const LPT = [11.8, 17.2], GN = [7.8, 15.8], CPT = [9.8, 14.4], K = [11.7, 4.8], T = [9.5, 0.1];
const ROLL = nrm(sub(N, B));
const R = lineInter(GN, sub(GN, LPT), B, sub(N, B));
const nL = nrm([-(LPT[1] - B[1]), LPT[0] - B[0]]); // normale
const CQ0 = add(lerp(B, LPT, 0.5), mul(nL[0] > 0 ? nL : mul(nL, -1), 1.3));
Object.assign(G, { HPS, SP, U, WA, HS, HY, EDGE, B, N, LPT, GN, CPT, K, T, R, CQ: CQ0, ROLL });

// ---- outils de chemin ----
// seg : ['M',p] ['L',p] ['Q',c,p] ['C',c1,c2,p] ['Z']
const f = (n) => (Math.round(n * 1000) / 1000).toString();
function d(segs, tf = (p) => p) {
  return segs.map((s) => {
    if (s[0] === 'Z') return 'Z';
    return s[0] + ' ' + s.slice(1).map((p) => { const q = tf(p); return f(q[0]) + ' ' + f(q[1]); }).join(' ');
  }).join(' ');
}
const MIR = (p) => [-p[0], p[1]];
G.d = d; G.MIR = MIR;

// Emmanchure devant SP -> U et côté U -> HS
const ARM = [['C', [23.5, 14], [24.6, 23.6], U]];
const SIDE = [['C', [27.2, 33], [25.4, 38], WA], ['C', [25.6, 52], [28.3, 66], HS]];

// Corps du panneau dessus (devant gauche porté), vue devant
G.body = [
  ['M', B], ['L', R], ['L', N], ['Q', [7.6, 1.0], HPS], ['L', SP], ...ARM, ...SIDE,
  ['L', [EDGE + 1, HY]], ['Q', [EDGE, HY], [EDGE, HY - 1]], ['Z'],
];
G.lapel = [['M', B], ['L', R], ['L', GN], ['L', LPT], ['Q', CQ0, B], ['Z']];

// Col complet (symétrique)
const colR = [['L', GN], ['L', CPT], ['C', [11.0, 10.5], [11.9, 7.2], K], ['C', [11.5, 2.6], [10.9, 0.6], T], ['C', [6, -0.6], [2.5, -0.7], [0, -0.7]]];
G.collar = [
  ['M', R], ...colR,
  ['C', [-2.5, -0.7], [-6, -0.6], MIR(T)], ['C', [-10.9, 0.6], [-11.5, 2.6], MIR(K)], ['C', [-11.9, 7.2], [-11.0, 10.5], MIR(CPT)],
  ['L', MIR(GN)], ['L', MIR(R)], ['L', MIR(N)], ['Q', [0, 3.8], N], ['Z'],
];
G.collarFold = [['M', MIR(N)], ['Q', [0, 3.8], N]];

// Manches (vue devant et dos identiques)
const TH = 16 * Math.PI / 180;
const dv = [Math.sin(TH), Math.cos(TH)], nv = [Math.cos(TH), -Math.sin(TH)];
const O1 = add(U, mul(nv, 11.5));
const CO = add(O1, mul(dv, 49));
const CI = sub(CO, mul(nv, 10.5));
const midO = add(lerp(O1, CO, 0.5), mul(nv, 0.6));
const midI = add(lerp(U, CI, 0.5), mul(nv, 0.7));
G.sleeve = [
  ['M', SP], ['C', [27.8, 6.0], sub(O1, mul(dv, 7)), O1], ['Q', midO, CO], ['L', CI], ['Q', midI, U],
  ['C', [24.6, 23.6], [23.5, 14], SP], ['Z'],
];
Object.assign(G, { dv, nv, O1, CO, CI, midO, midI });
G.sleevePoint = (along, across) => {
  // along : 0 en haut (O1) -> 1 au bas (CO) le long du bord extérieur ; across : cm vers l'intérieur
  return sub(lerp(O1, CO, along), mul(nv, across));
};

// Petit côté, pince
G.sidePanel = [['M', [24.9, 22.6]], ['C', [24.5, 34], [24.4, 46], [24.8, 57.5]]];
G.sidePanelLow = [['M', [25.3, 58.5]], ['L', [26.4, HY]]];
G.dart = [['M', [18.4, 30.5]], ['Q', [17.9, 45], [18.1, 57.5]]];

// Poches
G.chestPocket = { a: [12.5, 25], b: [23.0, 23.5], h: 2.4 };
G.lowPocket = { x0: 10.5, x1: 25.5, y: 58, h: 1.0 };
G.buttons = [[-6.5, 50], [6.5, 50], [-6.5, 60], [6.5, 60]];

// Dos
G.backHalf = [
  ['M', [0, 2.5]], ['Q', [6, 2.3], HPS], ['L', SP], ['C', [23.8, 13], [25, 23.5], U], ...SIDE, ['L', [0, HY]],
];
G.backSide = [['M', [23.7, 13.5]], ['C', [21.6, 26], [21.2, 36], [21.5, 44]], ['C', [21.8, 54], [23.2, 68], [23.9, HY]]];
G.backCollar = [
  ['M', [0, -0.7]], ['C', [2.5, -0.7], [6, -0.6], T], ['C', [11.0, 0.6], [12.4, 1.3], [12.8, 2.0]], ['C', [9, 3.3], [4, 3.8], [0, 3.8]], ['Z'],
];

module.exports = G;
