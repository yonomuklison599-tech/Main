# Génère des bruitages / une musique de fond avec ElevenLabs (sound-generation) -> sfx/NOM.mp3
#   Ajoute tes descriptions (en anglais, c'est plus précis) dans P, puis :  python3 sfx_gen.py whoosh pop musique
import sys, os, json, urllib.request
KEY = os.environ.get('ELEVENLABS_API_KEY') or sys.exit('Définis ELEVENLABS_API_KEY')
P = {
 'whoosh': ('fast cinematic whoosh transition', 1.0),
 'pop': ('cartoon pop sound, short', .6),
 'ding': ('bright notification ding', 1.0),
 'impact': ('heavy comedic impact hit', 1.0),
 'buzzer': ('game show wrong answer buzzer', 1.0),
 'rires': ('group of people laughing together', 3.0),
 'applause': ('small audience applause and cheering', 3.0),
 'riser': ('suspense riser building up', 2.0),
 'musique': ('upbeat playful instrumental background loop, pizzicato and light drums, 115 bpm', 22.0),
}
os.makedirs('sfx', exist_ok=True)
for n in sys.argv[1:]:
    txt, d = P[n]
    body = json.dumps({'text': txt, 'duration_seconds': d, 'prompt_influence': .5}).encode()
    q = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', body, {'xi-api-key': KEY, 'Content-Type': 'application/json'})
    open(f'sfx/{n}.mp3', 'wb').write(urllib.request.urlopen(q, timeout=300).read()); print('ok', n)
