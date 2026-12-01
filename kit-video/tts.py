# Génère une réplique par fichier (l_00.mp3, l_01.mp3…) avec la voix de chaque personnage.
#   lignes.json : [["PERSONNAGE", "[émotion] texte"], ...]      voix.json : {"PERSONNAGE": "voice_id", ...}
#   Clé API : variable d'environnement ELEVENLABS_API_KEY (jamais dans un fichier).
#   python3 tts.py            -> toutes les répliques
#   python3 tts.py 3 7 12     -> seulement ces répliques (pour corriger)
# Une réplique "TOUS" est dite par toutes les voix listées dans TOUS (voix.json) et mixée.
import sys, os, json, urllib.request, subprocess
KEY = os.environ.get('ELEVENLABS_API_KEY') or sys.exit('Définis ELEVENLABS_API_KEY')
VOIX = json.load(open('voix.json')); L = json.load(open('lignes.json'))
open('histoire.txt', 'w').write('\n'.join(t for _, t in L))
def tts(vid, t, f):
    body = json.dumps({'text': t, 'model_id': 'eleven_v3', 'language_code': 'fr', 'voice_settings': {'stability': 0.0, 'similarity_boost': 0.8}}).encode()
    q = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128', body, {'xi-api-key': KEY, 'Content-Type': 'application/json'})
    open(f, 'wb').write(urllib.request.urlopen(q, timeout=300).read())
for i in ([int(a) for a in sys.argv[1:]] or range(len(L))):
    sp, t = L[i]; f = f'l_{i:02d}.mp3'
    if sp == 'TOUS':
        parts = []
        for k, who in enumerate(VOIX.get('TOUS', [])): tts(VOIX[who], t, f'tous_{k}.mp3'); parts.append(f'tous_{k}.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y'] + sum([['-i', p] for p in parts], []) + ['-filter_complex', f'amix=inputs={len(parts)}:normalize=0,volume=0.6', f], check=True)
    else: tts(VOIX[sp], t, f)
    print('ok', f, sp)
