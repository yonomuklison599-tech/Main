# Génère les bruitages ElevenLabs (sound-generation) : python3 sfx_gen.py nom1 nom2 ...
import sys, json, urllib.request
P = {
 'vibre': ('phone vibrating on a wooden table, short buzz buzz notification', 1.5),
 'notif': ('smartphone message notification ping, cheerful short', .8),
 'tv_on': ('old CRT television switching on, static zap then hum', 1.2),
 'jingle': ('TV game show intro jingle, brass and synth fanfare, very short and punchy', 3.0),
 'buzzer': ('game show wrong answer buzzer, loud harsh short', 1.0),
 'tambour': ('snare drum roll building suspense, continuous', 4.0),
 'jackpot': ('game show jackpot win: cash register cha-ching, coins and crowd cheering', 3.0),
 'applause': ('studio audience applause and cheering', 3.0),
 'glouglou': ('thick motor oil draining and glugging into a metal pan', 2.5),
 'cliquet': ('mechanic ratchet wrench clicking quickly', 1.2),
 'vroum': ('small sporty hatchback engine short rev, vroom', 2.0),
 'avion': ('passenger jet airplane flyby whoosh roar', 4.0),
 'cabine': ('airplane cabin chime ding dong', 1.2),
 'shutter': ('smartphone camera shutter click', .6),
 'pluie': ('sudden light rain shower with thunder rumble', 2.5),
 'pompe': ('gas station fuel pump running with fast counter clicks', 3.0),
 'cloches': ('christmas sleigh bells and magical sparkle chime', 2.5),
 'papier': ('crumpling a sheet of paper', 1.0),
 'musique': ('upbeat cheerful christmas pop instrumental loop, sleigh bells, pizzicato, light drums, playful, 120 bpm', 22.0),
}
for n in sys.argv[1:]:
    txt, d = P[n]
    body = json.dumps({'text': txt, 'duration_seconds': d, 'prompt_influence': .5}).encode()
    q = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', body, {'xi-api-key': 'proxy-injected', 'Content-Type': 'application/json'})
    open(f'sfx/{n}.mp3', 'wb').write(urllib.request.urlopen(q, timeout=300).read()); print('ok', n)
