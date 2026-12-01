# Fabrique un timing.json APPROXIMATIF à partir de lignes.json, SANS générer de voix (pour tester l'animation gratuitement).
import json, re, unicodedata
L = json.load(open('lignes.json')); C = []; t = 0.
def n(x): x = unicodedata.normalize('NFD', x.lower()); return re.sub(r'[^a-z0-9]', '', ''.join(c for c in x if unicodedata.category(c) != 'Mn'))
for who, txt in L:
    for w_ in re.sub(r'\[[^\]]*\]', '', txt).split():
        if not n(w_): continue
        d = .12 + .055 * len(n(w_)); C.append({'t': round(t, 3), 'e': round(t + d, 3), 'w': w_, 'i': len(C), 'sp': who}); t += d + (.25 if w_[-1] in '.!?…' else .05)
    t += .35
json.dump({'captions': C, 'duration': t}, open('timing.json', 'w'), ensure_ascii=False, indent=0); print(len(C), 'mots', round(t, 1), 's')
