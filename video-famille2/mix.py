# Mixage famille : voix Liam + musique de Noël (boucle) + bruitages calés sur les mots -> audio_final.wav
import json, subprocess, os, wave
import numpy as np
SR, VO = 44100, 0.15
CAP = json.load(open('timing.json'))['captions']
OFF = 0
w = lambda i: CAP[i + OFF]['t'] + VO
OFF = 0
DUR = CAP[-1]['e'] + VO + 1.6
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
    i0, i1 = int(a * SR), int(b * SR); fi = int(f * SR); m = np.ones(N); m[i0:i1] = 0
    m[max(0, i0 - fi):i0] = np.linspace(1, 0, min(fi, i0)); m[i1:i1 + fi] = np.linspace(0, 1, min(fi, N - i1)); return m
music *= env(w(227), w(263)) * env(w(316) - .1, w(349))
def loop(n, t0, t1, g, fade=.4):
    x = load(n); L = int((t1 - t0) * SR); y = np.tile(x, int(np.ceil(L / len(x))) + 1)[:L].copy(); f = int(fade * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); put(sfx, y, t0, db(g))
fx('sonnette', .1, -10); fx('page', w(27) + .3, -10); fx('impact', w(40), -16, 1.4, .3)
for k in range(5): fx('ouaf', w(52) + .3 + k * 1.6, -10, 1 + (k % 2) * .08, 1.2)
fx('impact', w(68), -18, 1.5, .3); fx('ding', w(83), -12, 1.3); fx('rires', w(94), -10); fx('buzzer', w(99) + .2, -20, 1.4, .3)
fx('whoosh2', w(109) - .12, -14, 1.1, .5); loop('diner', w(109), w(227), -20)
fx('ding', w(125) + .3, -14, .9); fx('pop', w(148), -6, .8); fx('pop', w(156), -10, 1.2)
fx('impact', w(192), -10, 1.2, .4); fx('rires', w(194), -14, 1.1, 2); fx('whoosh', w(213), -12, 1.2, .6); fx('buzzer', w(225), -16, 1.3, .3)
fx('page', w(227) + .2, -8); fx('impact', w(237), -14, .8, .5); loop('stylo', w(243), w(254), -12); fx('buzzer', w(255), -12, 1, .6)
fx('cloches', w(263), -12)
for k in range(8): fx('ouaf', w(284) + k * .7, -12, 1 + (k % 3) * .06, .8)
fx('miaou', w(287) + .1, -8); loop('clap', w(294), w(314), -12); fx('jingle', w(301), -10)
fx('bam', w(316) + .3, -2); fx('impact', w(316) + .32, -6, .8, .6); fx('assiette', w(316) + .4, -12)
fx('livres', w(326) + .4, -4); fx('livres', w(326) + 4.0, -8, .95); fx('impact', w(336) + .5, -10, .7, .8)
fx('miaou', w(349) - .9, -4); fx('rires', w(349), -6); fx('applause', w(351), -12, 1, 2); fx('cloches', w(352), -8)
for i in [8, 22, 27, 52, 64, 72, 94, 99, 119, 130, 149, 164, 183, 203, 218, 227, 237, 249, 254, 263, 284, 314, 337, 341, 351]: fx('whoosh2', w(i) - .12, -19, 1.15, .4)
mix = voice + music * duck * db(-18) + sfx * db(-7)
mix = np.tanh(mix * 1.1) / np.tanh(1.1); mix = mix[:int(DUR * SR)]; mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))
with wave.open('tmp_mix.wav', 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tmp_mix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', '-ac', '2', 'audio_final.wav'], check=True)
os.remove('tmp_mix.wav'); print('ok', round(DUR, 2), 's')
