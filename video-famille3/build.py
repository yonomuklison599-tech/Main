# Assemble scene.js : moteur « Dans cette ville » + persos v2 (Farid, Mehdi, figurants) + décors + chronologie + habillage
import re
L = open('../video-allan/scene.js').read().split('\n')
base = '\n'.join(L[:135])
base = base.replace("import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';", "import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';\nimport { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';")
base = base.replace("uniforms: { tDiffuse: { value: null }, sat: { value: 1.14 }, con: { value: 1.06 }, warm: { value: .03 } }", "uniforms: { tDiffuse: { value: null }, sat: { value: 1.14 }, con: { value: 1.06 }, warm: { value: .03 }, sep: { value: 0 } }")
base = base.replace("uniform float sat, con, warm; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(.299,.587,.114)); vec3 r = mix(vec3(l), c.rgb, sat); r = (r - .5) * con + .5; r += vec3(warm, warm * .4, -warm * .6);",
  "uniform float sat, con, warm, sep; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(.299,.587,.114)); vec3 r = mix(vec3(l), c.rgb, sat); r = (r - .5) * con + .5; r += vec3(warm, warm * .4, -warm * .6); r = mix(r, vec3(l * 1.08, l * .9, l * .68) + .04, sep);")
assert 'sep: { value: 0 }' in base and 'warm, sep;' in base
base = base.replace('// « Dans cette ville, tout le monde sort faire la fête… sauf moi » (Huss / Tchiki brrr, twist : coach Allan)', '// « L’aller simple » (vidéo famille)')
pp = open('../video-noel/papa.js').read().split('\n')
i0 = next(i for i, l in enumerate(pp) if l.startswith('// ================================================================ « LE COMPTEUR »'))
i1 = next(i for i, l in enumerate(pp) if l.startswith('const papa = makePapa'))
core = '\n'.join(pp[i0:i1])
core = core.replace("skin: '#a8683f'", "skin: '#b5845f'").replace('function makePapa(withHat = true) {', 'function makePapa(withHat = true, casque = false) {')
core = core.replace("  // bonnet de Père Noël", "  if (casque) { const hh = new THREE.Mesh(new THREE.SphereGeometry(.86, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#ffffff', { roughness: .35 })); hh.position.y = 1.32; hh.scale.set(1, .8, 1); hh.castShadow = true; head.add(hh); const br = new THREE.Mesh(new THREE.CylinderGeometry(.98, .98, .06, 24), mat('#ffffff', { roughness: .35 })); br.position.y = 1.32; head.add(br); const lb = new THREE.Mesh(new THREE.PlaneGeometry(.7, .2), new THREE.MeshBasicMaterial({ map: canvasTex(256, 72, (c) => { c.fillStyle = '#d0101b'; c.font = \"900 60px 'Inter Display'\"; c.textAlign = 'center'; c.fillText('EMS', 128, 56); }), transparent: true })); lb.position.set(0, 1.55, .78); lb.rotation.x = -.5; head.add(lb); hairG.children.forEach(h => { if (h.position.y > 1.3) h.visible = false; }); }\n  // bonnet de Père Noël")
assert 'casque = false' in core and "'EMS'" in core
st = open('../video-noel/studio.js').read().split('\n')
m0 = next(i for i, l in enumerate(st) if l.startswith('// ================================================================ MOI'))
m1 = next(i for i, l in enumerate(st) if l.startswith('const moi = makeMoi'))
moi = '\n'.join(st[m0:m1])
pc = open('../video-compteur/part3d.js').read().split('\n')
j0 = next(i for i, l in enumerate(pc) if l.startswith('const SETS = {};')); j1 = next(i for i, l in enumerate(pc) if l.startswith('// 1) COULOIR'))
rooms = '\n'.join(pc[j0:j1])
pb = open('../video-compteur/part3d_b.js').read().split('\n')
h0 = next(i for i, l in enumerate(pb) if l.startswith('function pill2')); h1 = next(i for i, l in enumerate(pb) if l.startswith('function drawBadges'))
helpers = '\n'.join(pb[h0:h1])
k0 = next(i for i, l in enumerate(pb) if l.startswith('let CH = []')); k1 = next(i for i, l in enumerate(pb) if l.startswith('// ---------------------------------------------------------------- rendu'))
caps = '\n'.join(pb[k0:k1]).replace("const words = ch.map(i => CAP[i].w.toUpperCase())", "const words = ch.map(i => CAP[i].w.toUpperCase().replace(/([^\\s])([!?:;]+)$/, '$1\\u00a0$2'))")
r1 = next(i for i, l in enumerate(pb) if l.startswith('window.__dbg'))
caps = caps.replace("g.fillStyle = act ? '#ffd23f' : '#fff';", "g.fillStyle = act ? (SPC[CAP[i].sp] || '#ffd23f') : '#fff';")
rend = '\n'.join(pb[k1:r1]).replace('camera.near = .03;', 'camera.near = .03; camera.far = 9000;').replace('camLight.intensity = 5 * clamp(fd / 5, .2, 1);', 'camLight.intensity = CAMI_ * clamp(fd / 5, .2, 1);')
fj = open('../video-farid/farid.js').read(); farid_sets = fj[:fj.index('// ---------------------------------------------------------------- chronologie')]
sj = open('../video-noel/sandrine.js').read(); sand = sj[sj.index('// ================================================================ SANDRINE'):sj.index('const sandrine = makeSandrine')]
gj = open('../video-sandrine/guirlandes.js').read(); g4 = gj[gj.index('function pose4'):gj.index('// ---------------------------------------------------------------- accessoires')] + gj[gj.index('function xtree'):gj.index('function cartonMesh')]
fj2 = open('../video-noel/famille.js').read(); fam = fj2[fj2.index('// ================================================================ FAMILLE ÉLARGIE'):fj2.index('const FAM = {')] + fj2[fj2.index('// --- Jean-Paul'):fj2.index('FAM.jeanpaul =')]
out = '\n'.join([base, 'let SEPIA = 0;', core, moi, rooms, farid_sets + '\n' + sand + '\n' + g4 + '\n' + fam + '\n' + (lambda s: s[:s.index('// ---------------------------------------------------------------- PARTIE 2')])(open('../video-famille2/famille2_ep.js').read()) + open('famille3_ep.js').read().replace('__META__', open('meta.json').read()), helpers, open('famille3_c.js').read(), caps, rend, 'window.ready = Promise.resolve().then(() => { window.__ready = true; });', 'window.__loaded = true;'])
open('scene.js', 'w').write(out); print(len(out))
