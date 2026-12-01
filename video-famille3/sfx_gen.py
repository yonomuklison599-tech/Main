# Génère les bruitages ElevenLabs (sound-generation) : python3 sfx_gen.py nom1 nom2 ...
import sys, json, urllib.request
P = {
 'ouaf': ('small toy poodle yapping, high pitched barks', 2.0),
 'miaou': ('cat meowing once, cute', 1.0),
 'livres': ('huge cascade of hundreds of books falling off shelves one after another, domino', 6.0),
 'stylo': ('pen writing quickly on paper', 2.0),
 'rires': ('family group laughing together loudly at dinner table', 3.0),
 'clap': ('enthusiastic hand clapping by one old man', 2.0),
 'page': ('turning a page of a thick old book', 1.0),
 'sonnette': ('apartment door bell ding dong', 1.5),
 'sirene': ('french police car siren two-tone pin-pon approaching and stopping', 4.0),
 'enfonce': ('door violently kicked open, loud bang, wood slam', 1.5),
 'menottes': ('metal handcuffs clicking shut, two ratchet clicks', 1.2),
 'fouille': ('rummaging through coat pockets and objects quickly, rustling', 2.5),
 'sonnerie': ('old landline telephone ringing twice, classic ring', 3.0),
 'grillons': ('crickets chirping in awkward silence', 3.0),
 'fete': ('upbeat festive disco dance party music, funky bass, claps, energetic, instrumental loop, 124 bpm', 22.0),
 'foule': ('small family group cheering and screaming with joy, celebrating wildly', 3.0),
 'champagne': ('champagne cork pop and fizzing pour', 2.0),
 'confettis': ('party popper confetti cannon pop with paper rustle', 1.5),
 'cacahuetes': ('bowl of peanuts knocked over, nuts scattering on wooden counter', 1.5),
 'tictac': ('loud wall clock ticking in silent room', 3.0),
}
for n in sys.argv[1:]:
    txt, d = P[n]
    body = json.dumps({'text': txt, 'duration_seconds': d, 'prompt_influence': .5}).encode()
    q = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128', body, {'xi-api-key': 'proxy-injected', 'Content-Type': 'application/json'})
    open(f'sfx/{n}.mp3', 'wb').write(urllib.request.urlopen(q, timeout=300).read()); print('ok', n)
