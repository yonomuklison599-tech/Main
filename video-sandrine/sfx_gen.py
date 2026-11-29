# Génère les bruitages ElevenLabs (sound-generation) : python3 sfx_gen.py nom1 nom2 ...
import sys, json, urllib.request
P = {
 'reveil': ('digital alarm clock beeping in the early morning', 2.0),
 'cartons': ('cardboard boxes being dragged and dropped on a wooden floor', 2.0),
 'hohoho': ('jolly santa claus laughing ho ho ho', 2.0),
 'pasdeloup': ('sneaky tiptoe pizzicato strings, comedic sneaking music', 6.0),
 'portiere': ('van rear doors slamming shut', 1.0),
 'chasse': ('toilet flushing', 2.0),
 'clics': ('many smartphone camera shutters clicking quickly', 2.0),
 'grzz': ('electric buzzing of flashing christmas lights, disco flicker hum', 3.0),
 'tictac': ('clock ticking fast, comedic time passing', 3.0),
 'tada': ('triumphant comedic fanfare ta-da with crowd cheer', 3.0),
 'jingle': ('magical christmas sparkle sleigh bells whoosh', 1.5),
}
for n in sys.argv[1:]:
    txt, d = P[n]
    body = json.dumps({'text': txt, 'duration_seconds': d, 'prompt_influence': .5}).encode()
    q = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', body, {'xi-api-key': 'proxy-injected', 'Content-Type': 'application/json'})
    open(f'sfx/{n}.mp3', 'wb').write(urllib.request.urlopen(q, timeout=300).read()); print('ok', n)
