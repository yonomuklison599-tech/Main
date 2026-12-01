# Mixage « L’aller simple » : voix + musique de Noël (boucle) + bruitages calés sur les mots -> audio_final.wav
import json, subprocess, os, wave
import numpy as np
SR, VO = 44100, 0.15
CAP = json.load(open('timing.json'))['captions']
OFF = 0
w = lambda i: CAP[i + OFF]['t'] + VO
OFF = 0
DUR = json.load(open('timing.json'))['duration'] + VO + .9
N = int(DUR * SR) + SR
def decode(p, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', p] + (['-af', af] if af else []) + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32).copy()
def put(buf, x, t, g=1.0):
    i = int(t * SR)
    if i < 0 or i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g
def db(x): return 10 ** (x / 20)
voice = np.zeros(N); put(voice, decode('voix.wav'), VO); voice /= np.max(np.abs(voice)) + 1e-9; voice *= .9
env = np.sqrt(np.convolve(voice ** 2, np.ones(2205) / 2205, mode='same')); env = np.convolve(env, np.ones(8820) / 8820, mode='same')
duck = 1 - .5 * np.clip(env / (np.percentile(env[env > 1e-4], 60) + 1e-9), 0, 1)
m = decode('sfx/musique.mp3'); xf = int(.8 * SR); m = m[:len(m) - 200]; seg_ = m.copy(); out_ = seg_.copy()
while len(out_) < N:
    a = out_[-xf:] * np.linspace(1, 0, xf) + seg_[:xf] * np.linspace(0, 1, xf); out_ = np.concatenate([out_[:-xf], a, seg_[xf:]])
music = out_[:N]; music /= np.max(np.abs(music)) + 1e-9
fade = np.ones(N); fade[-int(1.2 * SR):] = np.linspace(1, 0, int(1.2 * SR)); music *= fade
CACHE = {}
def load(n):
    if n not in CACHE:
        x = decode(f'sfx/{n}.mp3'); a = np.abs(x); x = x[np.argmax(a > a.max() * .03):]; CACHE[n] = x / (np.max(np.abs(x)) + 1e-9)
    return CACHE[n]
def pitch(x, r): return np.interp(np.arange(0, len(x), r), np.arange(len(x)), x)
def cut(x, d, f=.25):
    n = min(len(x), int(d * SR)); y = x[:n].copy(); k = min(n, int(f * SR)); y[-k:] *= np.linspace(1, 0, k); return y
sfx = np.zeros(N)
def fx(n, t, g=-6, r=1.0, d=None):
    x = load(n) if r == 1 else pitch(load(n), r)
    if d: x = cut(x, d)
    put(sfx, x, t, db(g))
def pouf(t, g=-4, r=1.0): fx('pop', t, g, r); fx('whoosh2', t - .05, g - 8, 1.3 * r, .5)
we = lambda i: CAP[i + OFF]['e'] + VO
def bip(t0, g_=-10):
    n = int(.13 * SR); tt = np.arange(n) / SR; x = np.sin(2 * np.pi * 1050 * tt) * np.minimum(1, np.minimum(tt / .005, (.13 - tt) / .02)); put(sfx, x * .9, t0, db(g_))



def env(a, b, f=.4):
    i0, i1 = int(a * SR), int(b * SR); fi = int(f * SR); mm = np.ones(N); mm[i0:i1] = 0
    mm[max(0, i0 - fi):i0] = np.linspace(1, 0, min(fi, i0)); mm[i1:i1 + fi] = np.linspace(0, 1, min(fi, N - i1)); return mm

LSn = json.load(open('meta.json'))['LS']; lnN = lambda k: w(LSn[k]); END_ = DUR
def loop(n, t0, t1, g, fade=.4):
    x = load(n); L = int((t1 - t0) * SR); y = np.tile(x, int(np.ceil(L / len(x))) + 1)[:L].copy(); f = int(fade * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); put(sfx, y, t0, db(g))
def raw(n):
    return decode(f'sfx/{n}.mp3') / 1.0
# musique de Noël : repas uniquement (coupée au bar et au « Quoi ? »)
music *= env(w(14) - .2, lnN(16) - .3) * env(w(196), (N - 2) / SR)
loop('diner', 0, w(14), -22); loop('diner', lnN(16), w(196), -22)
loop('bar', w(14), lnN(16), -20)
fx('whoosh', w(14) - .1, -14); fx('biere', lnN(2) + .4, -12)
fx('sirene', w(51) - 3.6, -14); fx('enfonce', w(51) - .4, -2); fx('impact', w(51) - .35, -8, 1, .5)
fx('whoosh2', lnN(8), -16); fx('fouille', w(70), -10); fx('cacahuetes', w(76), -8); fx('page', w(88), -10); fx('pop', w(81), -12); fx('pop', w(85), -12, 1.1)
fx('menottes', we(104) - .45, -4); fx('impact', w(117), -8, 1.2, .5); fx('avion', w(116), -16)
fx('scratch', lnN(14) - .05, -10); fx('impact', lnN(14), -10, .8, .5)
fx('ding', w(124), -16, .8); fx('whoosh', lnN(16) - .2, -12); fx('ding', w(147), -16, 1.2)
fx('sonnerie', w(167) - 1.35, -6, 1, 1.25)
loop('sirene', lnN(22), lnE22 := lnN(23), -30)
fx('scratch', w(196) - .02, -8); fx('tictac', we(196) + .15, -10, 1, 2.9); fx('grillons', we(196) + .5, -16, 1, 2.4)
fx('foule', lnN(27), -4); fx('confettis', lnN(27), -10)
loop('fete', lnN(28) - .1, lnN(37) - .2, -10, .2); loop('fete', lnN(37) - .2, lnN(40), -26, .2); loop('fete', lnN(40), END_, -12, .3)
fx('pop', w(215), -12); fx('champagne', w(220), -6); fx('success', w(230), -14, 1, .8); fx('miaou', w(232), -12)
fx('confettis', w(235), -6); fx('confettis', w(238) + .4, -8, 1.1); fx('pop', w(248), -12); fx('buzzer', w(251), -18, 1.3, .3)
fx('ding', w(258), -14); fx('sirene', lnN(37), -22); fx('impact', lnN(38), -12, .8, .4); fx('applause', lnN(40) + .3, -14); fx('jingle', lnN(40) + .4, -10)
mix = voice + music * duck * db(-18) + sfx * db(-7)
mix = np.tanh(mix * 1.1) / np.tanh(1.1); mix = mix[:int(DUR * SR)]; mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))
with wave.open('tmp_mix.wav', 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tmp_mix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', '-ac', '2', 'audio_final.wav'], check=True)
os.remove('tmp_mix.wav'); print('ok', round(DUR, 2), 's')
