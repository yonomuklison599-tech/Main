# Génère les bruitages ElevenLabs (sound-generation) : python3 sfx_gen.py nom1 nom2 ...
import sys, json, urllib.request
P = {
 'chantier': ('construction site ambience, distant hammering, drill, workers, outdoor', 5.0),
 'radio': ('tinny small portable radio playing cheerful christmas jingle bells song, lo-fi', 5.0),
 'pelle': ('shovel scraping and digging into wet concrete', 2.0),
 'scratch': ('vinyl record scratch, comedic stop', .8),
 'diner': ('family christmas dinner ambience, cutlery on plates, soft chatter', 5.0),
 'bam': ('heavy fist slamming hard on a wooden dinner table, plates and glasses rattling', 1.5),
 'assiette': ('ceramic plate cracking and breaking', 1.2),
 'bar': ('lively french bar ambience, friends laughing and chatting, glasses clinking, background music', 8.0),
 'biere': ('beer pouring from tap into a glass with foam', 2.5),
 'sante': ('group of friends cheering sante and clinking beer glasses', 2.0),
 'porte': ('bar door opening with small bell jingle, street to warm bar', 1.5),
}
for n in sys.argv[1:]:
    txt, d = P[n]
    body = json.dumps({'text': txt, 'duration_seconds': d, 'prompt_influence': .5}).encode()
    q = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', body, {'xi-api-key': 'proxy-injected', 'Content-Type': 'application/json'})
    open(f'sfx/{n}.mp3', 'wb').write(urllib.request.urlopen(q, timeout=300).read()); print('ok', n)
