# Génère chaque réplique avec la voix du personnage -> l_XX.mp3 ; TOUS = Sandrine + Anaëlle + Morgane + Mamie mixées
import sys, json, urllib.request, subprocess
VOIX = json.load(open('voix.json')); L = json.load(open('lignes.json'))
open('histoire.txt', 'w').write('\n'.join(t for _, t in L))
def tts(vid, t, f):
    body = json.dumps({'text': t, 'model_id': 'eleven_v3', 'language_code': 'fr', 'voice_settings': {'stability': 0.0, 'similarity_boost': 0.8}}).encode()
    q = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128', body, {'xi-api-key': 'proxy-injected', 'Content-Type': 'application/json'})
    open(f, 'wb').write(urllib.request.urlopen(q, timeout=300).read())
todo = [int(a) for a in sys.argv[1:]] or range(len(L))
for i in todo:
    sp, t = L[i]; f = f'l_{i:02d}.mp3'
    if sp == 'TOUS':
        parts = []
        for k, who in enumerate(['SANDRINE', 'ANAËLLE', 'MORGANE', 'MAMIE']): tts(VOIX[who], t, f'tous_{k}.mp3'); parts.append(f'tous_{k}.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y'] + sum([['-i', p] for p in parts], []) + ['-filter_complex', f'amix=inputs={len(parts)}:normalize=0,volume=0.6', f], check=True)
    else: tts(VOIX[sp], t, f)
    print('ok', f, sp)
