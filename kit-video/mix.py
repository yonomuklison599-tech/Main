# Mixage : voix + musique (boucle, baisse sous la voix) + bruitages calés sur les mots (cues.py) -> audio_final.wav (−14 LUFS)
import json, subprocess, os, wave
import numpy as np
SR, VO = 44100, 0.15
CAP = json.load(open('timing.json'))['captions']
w = lambda i: CAP[i]['t'] + VO          # début du mot n° i (indices visibles dans timing.json)
we = lambda i: CAP[i]['e'] + VO         # fin du mot n° i
DUR = CAP[-1]['e'] + VO + 1.6; N = int(DUR * SR) + SR
def decode(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, dtype=np.float32).copy()
def put(buf, x, t, g=1.0):
    i = int(t * SR)
    if 0 <= i < len(buf): j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g
def db(x): return 10 ** (x / 20)
voice = np.zeros(N); put(voice, decode('voix.wav'), VO); voice /= np.max(np.abs(voice)) + 1e-9; voice *= .9
env = np.sqrt(np.convolve(voice ** 2, np.ones(2205) / 2205, mode='same')); env = np.convolve(env, np.ones(8820) / 8820, mode='same')
duck = 1 - .5 * np.clip(env / (np.percentile(env[env > 1e-4], 60) + 1e-9), 0, 1)
music = np.zeros(N)
if os.path.exists('sfx/musique.mp3'):
    m = decode('sfx/musique.mp3'); xf = int(.8 * SR); out_ = m.copy()
    while len(out_) < N: a = out_[-xf:] * np.linspace(1, 0, xf) + m[:xf] * np.linspace(0, 1, xf); out_ = np.concatenate([out_[:-xf], a, m[xf:]])
    music = out_[:N] / (np.max(np.abs(out_[:N])) + 1e-9); music[-int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR))
CACHE = {}
def load(n):
    if n not in CACHE:
        x = decode(f'sfx/{n}.mp3'); a = np.abs(x); x = x[np.argmax(a > a.max() * .03):]; CACHE[n] = x / (np.max(np.abs(x)) + 1e-9)
    return CACHE[n]
def pitch(x, r): return np.interp(np.arange(0, len(x), r), np.arange(len(x)), x)
def cut(x, d, f=.25): n = min(len(x), int(d * SR)); y = x[:n].copy(); k = min(n, int(f * SR)); y[-k:] *= np.linspace(1, 0, k); return y
sfx = np.zeros(N)
def fx(n, t, g=-6, r=1.0, d=None):
    """fx('nom', instant_en_s, gain_dB, vitesse, durée_max)"""
    x = load(n) if r == 1 else pitch(load(n), r)
    put(sfx, cut(x, d) if d else x, t, db(g))
def couper_musique(a, b, f=.4):
    global music; i0, i1, fi = int(a * SR), int(b * SR), int(f * SR); music[i0:i1] = 0
exec(open('cues.py').read()) if os.path.exists('cues.py') else None   # tes bruitages : fx('pop', w(12), -8) ...
mix = voice + music * duck * db(-18) + sfx * db(-7)
mix = np.tanh(mix * 1.1) / np.tanh(1.1); mix = mix[:int(DUR * SR)]; mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))
with wave.open('tmp_mix.wav', 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tmp_mix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', '-ac', '2', 'audio_final.wav'], check=True); os.remove('tmp_mix.wav')
print('ok', round(DUR, 2), 's')
