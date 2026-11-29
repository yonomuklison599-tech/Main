# Génère chaque réplique avec la bonne voix : Sandrine = Loulou, Farid = Patrick -> l_XX.mp3 ; écrit histoire.txt (texte pour les sous-titres)
import sys, json, urllib.request, os
VOIX = {'S': '1T2MOlQA0Xp3hNv1dBxp', 'F': 'sHDOgYycy7bpotWEX7uh'}
L = json.load(open('lignes.json'))
open('histoire.txt', 'w').write('\n'.join(t for _, t in L))
todo = [int(a) for a in sys.argv[1:]] or range(len(L))
for i in todo:
    sp, t = L[i]; f = f'l_{i:02d}.mp3'
    body = json.dumps({'text': t, 'model_id': 'eleven_v3', 'language_code': 'fr', 'voice_settings': {'stability': 0.0, 'similarity_boost': 0.8}}).encode()
    q = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOIX[sp]}?output_format=mp3_44100_128', body, {'xi-api-key': 'proxy-injected', 'Content-Type': 'application/json'})
    open(f, 'wb').write(urllib.request.urlopen(q, timeout=300).read()); print('ok', f, sp)
