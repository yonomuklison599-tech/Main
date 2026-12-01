# Assemble scene.js = moteur (moteur/1..4) + ta scène (DOSSIER/scene.js : personnages, décor, update, plans, habillage) + rendu (moteur/5)
#   python3 build.py exemple      -> scene.js
import sys
d = sys.argv[1] if len(sys.argv) > 1 else 'exemple'
parts = [open(f'moteur/{f}').read() for f in ['1_base.js', '2_personnages.js', '3_decors_objets.js', '4_habillage.js']] + [open(f'{d}/scene.js').read(), open('moteur/5_rendu.js').read()]
open('scene.js', 'w').write('\n'.join(parts)); print('scene.js ok')
