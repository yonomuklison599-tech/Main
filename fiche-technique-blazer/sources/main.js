const fs = require('fs');
const path = require('path');
const B = require('./build.js');
const { pageHTML, nb, D, G, INK, grp, svgWrap, note } = B;

// ---------- tableaux génériques ----------
function grid(cols, rows, x, y, w, cls = '') {
  return `<div class="tb ${cls}" style="left:${x}mm;top:${y}mm;width:${w}mm"><table>
  <thead><tr>${cols.map((c) => `<th style="width:${c[2] || 'auto'}">${c[0]}${c[1] ? `<br><i>${c[1]}</i>` : ''}</th>`).join('')}</tr></thead>
  <tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="c"' : ''}>${Array.isArray(c) ? `<div class="fr">${nb(c[0])}</div><div class="en">${c[1]}</div>` : nb(String(c))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

// ---------- symboles d'entretien (ISO 3758) ----------
function care(x, y, k) {
  const st = `stroke="${INK}" stroke-width="0.28" fill="none"`;
  const X = (cx, cy, r) => `<path d="M ${cx - r} ${cy - r} L ${cx + r} ${cy + r} M ${cx + r} ${cy - r} L ${cx - r} ${cy + r}" ${st}/>`;
  const s = [];
  // lavage interdit
  s.push(`<path d="M 0.4 2.2 L 1.3 6.6 L 6.7 6.6 L 7.6 2.2 M 0.4 2.2 Q 1.4 3.3 2.3 2.2 Q 3.2 3.3 4.1 2.2 Q 5 3.3 5.9 2.2 Q 6.8 3.3 7.6 2.2" ${st}/>` + X(4, 4.2, 3));
  // chlore interdit
  s.push(`<path d="M 4 1.2 L 7.6 7 L 0.4 7 Z" ${st}/>` + X(4, 4.6, 3));
  // sèche-linge interdit
  s.push(`<rect x="0.8" y="0.8" width="6.4" height="6.4" ${st}/><circle cx="4" cy="4" r="2.4" ${st}/>` + X(4, 4, 3.2));
  // repassage 2 points
  s.push(`<path d="M 0.6 6.4 L 7.4 6.4 L 7.4 4.6 Q 7.2 2 4.4 2 L 2.6 2 Q 1.4 2 0.6 6.4 Z M 2.6 2 L 2.6 1.2 L 6 1.2" ${st}/><circle cx="3.2" cy="4.6" r="0.35" fill="${INK}"/><circle cx="4.8" cy="4.6" r="0.35" fill="${INK}"/>`);
  // nettoyage à sec P
  s.push(`<circle cx="4" cy="4" r="3.2" ${st}/><text x="4" y="5.3" font-size="3.6" text-anchor="middle" fill="${INK}" font-weight="500">P</text>`);
  return s.map((g, i) => `<g transform="translate(${x + i * k} ${y}) scale(${k / 9})">${g}</g>`).join('');
}

// ================= PAGE 7 : MATIÈRES =================
function page7() {
  const cols = [['Réf.', 'Ref.', '8mm'], ['Matière', 'Material', '52mm'], ['Composition', 'Content', '38mm'], ['Grammage', 'Weight', '16mm'], ['Laize', 'Width', '13mm'], ['Conso. T48', 'Usage', '16mm'], ['Coloris', 'Colour', '38mm'], ['Emplacement', 'Placement', 'auto']];
  const rows = [
    ['T1', ['Tissu principal : sergé 2/2 peigné, Super 120\'s', 'Main fabric: worsted 2/2 twill, Super 120\'s'], ['100 % laine vierge', '100% virgin wool'], '260 g/m²', '150 cm', '1,85 m', ['Navy 19-3832 TCX / Cardamom Seed 17-0529 TCX', 'See colour page'], ['Devants, dos, petits côtés, manches, dessus de col, parementures, passepoils, patte de poche poitrine', 'Fronts, backs, side panels, sleeves, top collar, facings, jets, chest welt']],
    ['D1', ['Doublure corps et manches : taffetas cupro', 'Body and sleeve lining: cupro taffeta'], ['100 % cupro', '100% cupro'], '65 g/m²', '140 cm', '1,60 m', ['Ton sur ton (lab-dip à valider)', 'Tone-on-tone (lab-dip to approve)'], ['Devants, dos, manches, patte de poche intérieure', 'Fronts, back, sleeves, inside pocket tab']],
    ['P1', ['Toile de poche', 'Pocketing'], ['65 % polyester, 35 % coton', '65% polyester, 35% cotton'], '110 g/m²', '150 cm', '0,35 m', ['Ton sur ton', 'Tone-on-tone'], ['Sacs des poches basses, poche poitrine et poches intérieures', 'Lower, chest and inside pocket bags']],
    ['E1', ['Entoilage thermocollant tissé', 'Woven fusible interlining'], ['65 % polyester, 35 % viscose', '65% polyester, 35% viscose'], '45 g/m²', '112 cm', '1,40 m', ['Anthracite (Navy), naturel (Cardamom)', 'Charcoal (Navy), natural (Cardamom)'], ['Devants complets, parementures, dessus de col, parementure d\'encolure dos, haut des petits côtés', 'Full fronts, facings, top collar, back neck facing, upper side panels']],
    ['E2', ['Thermocollant non tissé léger', 'Lightweight non-woven fusible'], ['100 % polyester', '100% polyester'], '25 g/m²', '90 cm', '0,40 m', ['Anthracite, naturel', 'Charcoal, natural'], ['Bandes d\'ourlet bas et manches (5 cm), fentes, emplacements de poches, passepoils', 'Hem and sleeve hem strips (5 cm), vents, pocket positions, jets']],
    ['F1', ['Feutre de dessous de col (melton), coupé en biais', 'Undercollar melton, cut on the bias'], ['70 % laine, 30 % viscose', '70% wool, 30% viscose'], '300 g/m²', '150 cm', '0,15 m', ['Assorti au tissu', 'Matched to fabric'], ['Dessous de col', 'Undercollar']],
  ];
  let body = grid(cols, rows, 12, 31, 273, 'mat');
  // étiquette de composition 1:1
  const lx = 22, ly = 106;
  let svg = `<rect x="${lx}" y="${ly}" width="30" height="70" fill="#fff" stroke="${INK}" stroke-width="0.25"/>`;
  svg += `<line x1="${lx}" y1="${ly + 8}" x2="${lx + 30}" y2="${ly + 8}" stroke="#bbb" stroke-width="0.15" stroke-dasharray="0.8 0.5"/>`;
  const t = (y, s, txt, w = 400) => `<text x="${lx + 15}" y="${y}" font-size="${s}" text-anchor="middle" font-weight="${w}" fill="${INK}">${txt}</text>`;
  svg += t(ly + 5.2, 1.6, 'Zone de couture · seam', 400).replace(INK, '#999');
  svg += t(ly + 13, 2.2, 'CLAUDE MONTANA', 600);
  svg += t(ly + 19, 1.75, 'Tissu principal', 600) + t(ly + 21.6, 1.75, '100 % laine vierge');
  svg += t(ly + 24.2, 1.6, 'Main fabric: 100% virgin wool');
  svg += t(ly + 29.4, 1.75, 'Doublure', 600) + t(ly + 32, 1.75, '100 % cupro');
  svg += t(ly + 34.6, 1.6, 'Lining: 100% cupro');
  svg += t(ly + 40.6, 1.55, 'Nettoyage à sec uniquement') + t(ly + 42.8, 1.55, 'Dry clean only');
  svg += care(lx + 2.2, ly + 46, 5.2);
  svg += t(ly + 57.5, 1.5, 'Repasser avec pattemouille') + t(ly + 59.7, 1.5, 'Iron with a pressing cloth');
  svg += t(ly + 64.5, 1.5, 'Réf. BLZ-001 · AH27') + t(ly + 66.7, 1.5, 'Fabriqué en [à compléter]');
  const art = svgWrap(svg);
  body += art;
  body += `<div class="box" style="left:60mm;top:106mm;width:68mm">
    <div class="bt">Étiquette composition-entretien · <i>Care label</i></div>
    <p>Satin polyester imprimé, 30 × 70 mm, échelle 1:1, cousue dans la couture côté gauche de la doublure, bord supérieur à 17 cm du bas.</p>
    <p class="en">Printed polyester satin, 30 × 70 mm, scale 1:1, sewn into the left lining side seam, top edge 17 cm above hem.</p>
    <p>Symboles ISO 3758 : ne pas laver, ne pas chlorer, pas de sèche-linge, repassage 150 °C maximum, nettoyage à sec professionnel (P).</p>
    <p class="en">ISO 3758 symbols: do not wash, do not bleach, do not tumble dry, iron 150 °C max, professional dry clean (P).</p>
  </div>`;
  body += `<div class="box" style="left:136mm;top:106mm;width:149mm">
    <div class="bt">Construction et finitions · <i>Construction and finishing</i></div>
    <ul>
      <li>${nb('Valeurs de couture : 1 cm ; milieu dos, côtés et couture de coude : 2 cm (réserve de retouche) ; ourlets bas et manches : 4 cm.')}<span class="en">Seam allowances: 1 cm; centre back, side and elbow seams: 2 cm (alteration allowance); body and sleeve hems: 4 cm.</span></li>
      <li>${nb('Coutures ouvertes et repassées, 4,5 points/cm. Aucune surpiqûre apparente.')}<span class="en">Seams pressed open, 4.5 stitches/cm. No visible topstitching.</span></li>
      <li>${nb('Construction entièrement thermocollée, droit-fil sur ligne de cassure, encolure et emmanchures.')}<span class="en">Fully fused construction, stay tape on roll line, neckline and armholes.</span></li>
      <li>${nb('Ourlets au point invisible. Doublure montée à la machine avec plis d\'aisance : milieu dos 2 cm, bas 1,5 cm, manches 1 cm.')}<span class="en">Blind-stitched hems. Machine-bagged lining with ease: centre back 2 cm, hem 1.5 cm, sleeves 1 cm.</span></li>
      <li>${nb('Thermocollage et repassage : paramètres selon la fiche du fournisseur d\'entoilage [à compléter].')}<span class="en">Fusing and pressing: settings per interlining supplier data sheet [to be completed].</span></li>
    </ul>
  </div>`;
  return pageHTML(7, 'Matières', 'Materials', body);
}

// ================= PAGE 8 : ACCESSOIRES =================
function page8() {
  const cols = [['Réf.', 'Ref.', '8mm'], ['Article', 'Item', '40mm'], ['Description', '', '64mm'], ['Dimensions', '', '27mm'], ['Composition', 'Content', '24mm'], ['Qté', 'Qty', '10mm'], ['Emplacement', 'Placement', 'auto']];
  const rows = [
    ['B1', ['Bouton devant', 'Front button'], ['Corozo 4 trous, mat, teint ton sur ton', '4-hole matt corozo, dyed to match'], '32L · Ø 20,3 mm', ['Corozo', 'Corozo nut'], '4 + 1', ['Devant : 2 boutonnés, 2 décoratifs', 'Front: 2 working, 2 decorative']],
    ['B2', ['Bouton de manche', 'Sleeve button'], ['Corozo 4 trous, mat, ton sur ton', '4-hole matt corozo, tone-on-tone'], '24L · Ø 15,2 mm', ['Corozo', 'Corozo nut'], '6 + 1', ['3 par manche, fente fonctionnelle', '3 per sleeve, working vent']],
    ['B3', ['Bouton intérieur (chevalier)', 'Jigger button'], ['Corozo 4 trous, mat, ton sur ton', '4-hole matt corozo, tone-on-tone'], '24L · Ø 15,2 mm', ['Corozo', 'Corozo nut'], '1', ['Intérieur devant gauche, 1er rang', 'Inside left front, first row']],
    ['B4', ['Bouton de patte de poche', 'Pocket tab button'], ['Corozo 4 trous, mat, ton sur ton', '4-hole matt corozo, tone-on-tone'], '20L · Ø 12,7 mm', ['Corozo', 'Corozo nut'], '1', ['Poche poitrine intérieure gauche', 'Left inside breast pocket']],
    ['S1', ['Épaulettes', 'Shoulder pads'], ['Épaulette tailleur montée, ouate et feutre aiguilleté', 'Set-in tailoring pad, wadding and needle felt'], '24 × 15 cm, ép. 10 mm', ['100 % polyester', '100% polyester'], '1 paire', ['Épaules', 'Shoulders']],
    ['S2', ['Têtes de manche (cigarettes)', 'Sleeve heads'], ['Bande de ouate doublée de toile', 'Wadding strip backed with canvas'], '32 × 4 cm', ['100 % polyester', '100% polyester'], '1 paire', ['Têtes de manche', 'Sleeve caps']],
    ['S3', ['Droit-fil thermocollant', 'Fusible stay tape'], ['Ruban tissé thermocollant', 'Woven fusible tape'], 'Largeur 10 mm', ['100 % polyester', '100% polyester'], '3,50 m', ['Cassure, encolure, emmanchures, bords devant', 'Roll line, neckline, armholes, front edges']],
    ['F1', ['Fil de couture', 'Sewing thread'], ['Fil à âme polyester guipée, ton sur ton', 'Core-spun thread, tone-on-tone'], 'Nm 120', ['100 % polyester', '100% polyester'], '350 m', ['Toutes coutures, 4,5 points/cm', 'All seams, 4.5 stitches/cm']],
    ['F2', ['Fil de boutonnière', 'Buttonhole thread'], ['Fil retors avec cordonnet de renfort, ton sur ton', 'Twisted thread with gimp cord, tone-on-tone'], 'Nm 30', ['100 % polyester', '100% polyester'], '15 m', ['Boutonnières devant, revers, manches, intérieure', 'Front, lapel, sleeve and inside buttonholes']],
    ['F3', ['Fil de pose de boutons', 'Button sewing thread'], ['Pose en parallèle, tige 3 mm (devant), 2 mm (manches)', 'Parallel stitching, 3 mm shank (front), 2 mm (sleeves)'], 'Nm 50', ['100 % polyester', '100% polyester'], '10 m', ['Tous les boutons', 'All buttons']],
    ['L1', ['Griffe', 'Brand label'], ['Tissée damassée, fond noir, texte écru, bords repliés', 'Damask woven, black ground, ecru text, folded ends'], '50 × 20 mm', ['100 % polyester', '100% polyester'], '1', ['Parementure d\'encolure dos, à 2 cm de l\'encolure', 'Back neck facing, 2 cm below neck seam']],
    ['L2', ['Étiquette taille', 'Size label'], ['Tissée damassée, « 48 »', 'Damask woven, "48"'], '20 × 15 mm', ['100 % polyester', '100% polyester'], '1', ['Centrée sous la griffe', 'Centred below brand label']],
    ['L3', ['Étiquette composition-entretien', 'Care label'], ['Satin imprimé recto verso, FR/EN, symboles ISO', 'Double-sided printed satin, FR/EN, ISO symbols'], '30 × 70 mm', ['100 % polyester', '100% polyester'], '1', ['Couture côté gauche de doublure, à 17 cm du bas', 'Left lining side seam, 17 cm above hem']],
    ['L4', ['Suspente', 'Hanger loop'], ['Ganse tissée, ton sur ton', 'Woven tape, tone-on-tone'], '6 × 70 mm (finie)', ['100 % polyester', '100% polyester'], '1', ['Couture d\'encolure milieu dos', 'Centre back neck seam']],
    ['L5', ['Étiquette carton et sachet de rechange', 'Swing tag and spare button bag'], ['Carton 350 g/m², sachet transparent zippé', '350 gsm card, clear zip bag'], '50 × 90 mm / 50 × 70 mm', ['Papier / polyéthylène', 'Paper / polyethylene'], '1 + 1', ['Attache 125 mm à la boutonnière de revers', '125 mm tag pin at lapel buttonhole']],
    ['C1', ['Cintre et housse', 'Hanger and garment bag'], ['Cintre bois à épaules larges, housse non tissée respirante', 'Wide-shoulder wooden hanger, breathable non-woven bag'], '44 cm / 60 × 100 cm', ['Bois / polypropylène', 'Wood / polypropylene'], '1 + 1', ['Conditionnement', 'Packing']],
  ];
  let body = grid(cols, rows, 12, 31, 230, 'acc');
  // boutons à l'échelle 1:1
  const bx = 259;
  let svg = '';
  const o = D.defaults({ button: '#f4f1ea' });
  const w = D.mk(1);
  const bt = [['32L', 'Ø 20,3 mm', 10.16, 52], ['24L', 'Ø 15,2 mm', 7.62, 80], ['20L', 'Ø 12,7 mm', 6.35, 103]];
  for (const [l, dd, r, y] of bt) {
    svg += D.button([bx + 8, y], r, o, w);
    svg += `<text x="${bx + 8}" y="${y + r + 4}" font-size="2.6" text-anchor="middle" font-weight="600" fill="${INK}">${l}</text>`;
    svg += `<text x="${bx + 8}" y="${y + r + 7.2}" font-size="2.3" text-anchor="middle" fill="#555">${dd}</text>`;
  }
  svg += `<text x="${bx + 8}" y="37" font-size="2.6" text-anchor="middle" font-weight="600" fill="${INK}">Boutons, échelle 1:1</text>`;
  svg += `<text x="${bx + 8}" y="40.4" font-size="2.3" text-anchor="middle" font-style="italic" fill="#666">Buttons, scale 1:1</text>`;
  // griffe 1:1
  svg += `<rect x="${bx - 17}" y="126" width="50" height="20" fill="#1a1a1a"/><text x="${bx + 8}" y="137.6" font-size="4" text-anchor="middle" fill="#f1ede4" font-weight="600" letter-spacing="0.6">CLAUDE MONTANA</text>`;
  svg += `<rect x="${bx - 2}" y="149" width="20" height="15" fill="#fff" stroke="${INK}" stroke-width="0.25"/><text x="${bx + 8}" y="158.6" font-size="5" text-anchor="middle" fill="${INK}" font-weight="600">48</text>`;
  svg += `<text x="${bx + 8}" y="122.5" font-size="2.6" text-anchor="middle" font-weight="600" fill="${INK}">Griffe et taille, 1:1</text>`;
  svg += `<text x="${bx + 8}" y="168.5" font-size="2.3" text-anchor="middle" font-style="italic" fill="#666">Brand and size labels, 1:1</text>`;
  body += svgWrap(svg);
  body += note(12, 156, 230, 'Rechange : 1 bouton 32L + 1 bouton 24L par vêtement. Total boutons : 32L × 5, 24L × 8, 20L × 1. Corozo teint dans la masse au coloris du tissu.', 'Spares: 1 × 32L + 1 × 24L per garment. Button total: 32L × 5, 24L × 8, 20L × 1. Corozo dyed through to match the fabric colour.');
  return pageHTML(8, 'Accessoires et fournitures', 'Trims and accessories', body);
}

// ================= PAGE 9 : COULEURS =================
function page9() {
  const C = [
    { n: '01', name: 'Navy', code: 'PANTONE 19-3832 TCX', pname: 'Navy Blue', hex: '#403F6F', rgb: '64 · 63 · 111', fill: '#403F6F', line: '#15142a', inside: '#2b2a4e', btn: '#2f2e55',
      rows: [['Tissu', 'Fabric', '19-3832 TCX Navy Blue'], ['Doublure cupro', 'Cupro lining', 'Ton sur ton, lab-dip sur 19-3832 TCX'], ['Boutons corozo', 'Corozo buttons', 'Teints marine, finition mate'], ['Fils', 'Threads', 'Ton sur ton marine'], ['Entoilage', 'Interlining', 'Anthracite'], ['Griffe', 'Brand label', 'Fond noir, texte écru']] },
    { n: '02', name: 'Cardamom Seed', code: 'PANTONE 17-0529 TCX', pname: 'Cardamom Seed', hex: '#757331', rgb: '117 · 115 · 49', fill: '#757331', line: '#24230c', inside: '#5c5a24', btn: '#5f5d27',
      rows: [['Tissu', 'Fabric', '17-0529 TCX Cardamom Seed'], ['Doublure cupro', 'Cupro lining', 'Ton sur ton, lab-dip sur 17-0529 TCX'], ['Boutons corozo', 'Corozo buttons', 'Teints olive, finition mate'], ['Fils', 'Threads', 'Ton sur ton olive'], ['Entoilage', 'Interlining', 'Naturel'], ['Griffe', 'Brand label', 'Fond noir, texte écru']] },
  ];
  let svg = '', html = '';
  C.forEach((c, i) => {
    const x0 = 12 + i * 140;
    const s = 0.92, ox = x0 + 64, oy = 40;
    svg += grp(ox, oy, s, D.front(s, { fill: c.fill, stroke: c.line, inside: c.inside, button: c.btn }));
    svg += `<rect x="${x0}" y="125" width="34" height="46" fill="${c.fill}"/>`;
    html += `<div class="cw" style="left:${x0}mm;top:31mm;width:130mm"><span class="num">${c.n}</span> ${c.name}</div>`;
    html += `<div class="cs" style="left:${x0 + 38}mm;top:124mm;width:92mm">
      <div class="pc">${c.code} · ${c.pname}</div>
      <div class="hx">Écran (approx.) · <i>Screen (approx.)</i> : ${c.hex} · RGB ${c.rgb}</div>
      <table>${c.rows.map((r) => `<tr><td><b>${r[0]}</b> · <i>${r[1]}</i></td><td>${nb(r[2])}</td></tr>`).join('')}</table>
    </div>`;
  });
  html += note(12, 174, 273, 'Les valeurs écran sont indicatives : valider chaque teinte sur standard physique Pantone TCX et lab-dip fournisseur avant production.', 'Screen values are indicative: approve each shade against a physical Pantone TCX standard and supplier lab-dip before production.');
  return pageHTML(9, 'Coloris', 'Colourways', svgWrap(svg) + html);
}

const CSS = `
@page { size: 297mm 210mm; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Inter', sans-serif; color: ${INK}; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 297mm; height: 210mm; position: relative; overflow: hidden; page-break-after: always; background: #fff; }
.page:last-child { page-break-after: auto; }
.art { position: absolute; left: 0; top: 0; width: 297mm; height: 210mm; }
.hd { position: absolute; left: 12mm; right: 12mm; top: 9mm; height: 17mm; display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 0.35mm solid ${INK}; padding-bottom: 2.4mm; }
.wm { font-size: 13pt; font-weight: 600; letter-spacing: 0.16em; }
.sub { font-size: 7.4pt; color: #555; margin-top: 1.2mm; }
.pt { text-align: right; }
.pt .t { font-size: 14pt; font-weight: 600; }
.pt .e { font-size: 9pt; font-style: italic; color: #666; margin-top: 0.6mm; }
.ct { position: absolute; left: 12mm; right: 12mm; bottom: 8mm; height: 11mm; display: grid; grid-template-columns: 1.55fr 0.8fr 1fr 1fr 0.55fr 1.4fr 0.8fr 0.6fr; border: 0.25mm solid ${INK}; }
.cc { border-left: 0.2mm solid #bbb; padding: 1.2mm 2mm; }
.cc:first-child { border-left: none; }
.cl { font-size: 5.8pt; color: #666; }
.cv { font-size: 8pt; font-weight: 600; margin-top: 0.8mm; white-space: nowrap; }
.blank { display: inline-block; width: 34mm; border-bottom: 0.2mm solid #888; height: 3mm; }
.co { position: absolute; font-size: 7.6pt; line-height: 1.22; }
.co.L { text-align: right; }
.co .fr { font-weight: 600; }
.co .en { font-style: italic; color: #666; font-size: 7pt; margin-top: 0.2mm; }
.note { position: absolute; font-size: 6.8pt; color: #555; line-height: 1.3; }
.note i { color: #777; }
.tb { position: absolute; }
.tb table { width: 100%; border-collapse: collapse; font-size: 6.9pt; line-height: 1.2; }
.tb th { text-align: left; font-weight: 600; border-bottom: 0.35mm solid ${INK}; padding: 1mm 1.2mm; vertical-align: bottom; font-size: 6.9pt; }
.tb th i { font-weight: 400; color: #666; }
.tb td { border-bottom: 0.15mm solid #ccc; padding: 0.75mm 1.2mm; vertical-align: top; }
.tb td.c, .tb th.c { width: 9mm; }
.tb .n { text-align: right; width: 12mm; white-space: nowrap; }
.tb .fr { font-weight: 500; }
.tb .en { font-style: italic; color: #666; }
.tb.mat table { font-size: 6.8pt; line-height: 1.15; }
.tb.mat td { padding: 0.8mm 1.2mm; }
.tb.acc table { font-size: 6.4pt; line-height: 1.13; }
.tb.acc td { padding: 0.45mm 1.1mm; }
.tb.pom table { font-size: 6.5pt; line-height: 1.12; }
.tb.pom td { padding: 0.42mm 1.2mm; }
.box { position: absolute; font-size: 7.2pt; line-height: 1.32; }
.box .bt { font-weight: 600; font-size: 8.4pt; border-bottom: 0.3mm solid ${INK}; padding-bottom: 1mm; margin-bottom: 1.6mm; }
.box .bt i { font-weight: 400; color: #666; }
.box p { margin-bottom: 1.1mm; }
.box .en { font-style: italic; color: #666; display: block; }
.box ul { list-style: none; }
.box li { margin-bottom: 1.5mm; padding-left: 3mm; position: relative; }
.box li::before { content: ''; position: absolute; left: 0; top: 1.4mm; width: 1.2mm; height: 0.3mm; background: ${INK}; }
.cw { position: absolute; font-size: 12pt; font-weight: 600; }
.cw .num { color: #888; font-weight: 400; margin-right: 1.5mm; }
.cs { position: absolute; font-size: 7.4pt; }
.cs .pc { font-size: 10pt; font-weight: 600; }
.cs .hx { color: #666; margin: 0.8mm 0 2mm; font-size: 6.8pt; }
.cs table { width: 100%; border-collapse: collapse; }
.cs td { border-bottom: 0.15mm solid #ccc; padding: 0.9mm 1mm 0.9mm 0; vertical-align: top; }
.cs td i { color: #666; }
`;

const pages = [B.page1(), B.page2(), B.page3(), B.page4(), B.page5(), B.page6(), page7(), page8(), page9()];
const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Fiche technique — Blazer croisé homme BLZ-001</title><style>${CSS}</style></head><body>${pages.join('\n')}</body></html>`;
fs.writeFileSync(path.join(__dirname, 'fiche.html'), html);

(async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, 'fiche.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: process.argv[2] || path.join(__dirname, 'fiche.pdf'), width: '297mm', height: '210mm', printBackground: true, preferCSSPageSize: true });
  await b.close();
})();
