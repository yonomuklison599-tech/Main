# Cherche des voix françaises dans la bibliothèque ElevenLabs :  python3 chercher_voix.py male grumpy
#                                                              python3 chercher_voix.py female joyful
# Puis teste-les :  python3 chercher_voix.py --test VOICE_ID "[grumpy] Ma phrase test." test_nom.mp3
import sys, os, json, urllib.request, urllib.parse
KEY = os.environ.get('ELEVENLABS_API_KEY') or sys.exit('Définis ELEVENLABS_API_KEY')
H = {'xi-api-key': KEY}
if sys.argv[1] == '--test':
    vid, txt, out = sys.argv[2:5]
    body = json.dumps({'text': txt, 'model_id': 'eleven_v3', 'language_code': 'fr', 'voice_settings': {'stability': 0.0, 'similarity_boost': 0.8}}).encode()
    q = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{vid}?output_format=mp3_44100_128', body, {**H, 'Content-Type': 'application/json'})
    open(out, 'wb').write(urllib.request.urlopen(q, timeout=300).read()); print('ok', out); sys.exit()
gender, search = sys.argv[1], ' '.join(sys.argv[2:])
q = urllib.request.Request('https://api.elevenlabs.io/v1/shared-voices?' + urllib.parse.urlencode({'page_size': 20, 'language': 'fr', 'gender': gender, 'search': search}), headers=H)
for v in json.loads(urllib.request.urlopen(q, timeout=60).read()).get('voices', []):
    print(v['voice_id'], '|', v['name'][:40], '|', v.get('age'), '|', v.get('accent'), '|', (v.get('description') or '')[:90].replace('\n', ' '))
