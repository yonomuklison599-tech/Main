# Mixage Sandrine : voix Liam + musique de Noël (boucle) + bruitages calés sur les mots -> audio_final.wav
import json, subprocess, os, wave
import numpy as np
SR, VO = 44100, 0.15
CAP = json.load(open('timing.json'))['captions']
OFF = 0
w = lambda i: CAP[i + OFF]['t'] + VO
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


# musique de Noël joyeuse ; coupée la nuit et au bar
def env(a, b, f=.4):
    i0, i1 = int(a * SR), int(b * SR); fi = int(f * SR); m = np.ones(N); m[i0:i1] = 0
    m[max(0, i0 - fi):i0] = np.linspace(1, 0, min(fi, i0)); m[i1:i1 + fi] = np.linspace(0, 1, min(fi, N - i1)); return m
music *= env(w(56), w(65) + .2) * env(w(157) - .2, w(169)) * env(w(176), w(216) - .3)
def loop(n, t0, t1, g, fade=.4):
    x = load(n); L = int((t1 - t0) * SR); y = np.tile(x, int(np.ceil(L / len(x))) + 1)[:L].copy(); f = int(fade * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); put(sfx, y, t0, db(g))
fx('jingle', .05, -10); fx('cartons', w(16), -10); fx('cartons', w(18) - .2, -14, 1.1)
for k in range(14): fx('pop', w(20) + k * (w(22) - w(20)) / 14, -12, .9 + k * .03)
fx('jingle', w(22), -14); fx('hohoho', w(28), -8); for_ = [fx('pop', w(i), -8, 1.2 + (i - 38) * .1) for i in (38, 39, 40)]
fx('reveil', w(41) - .5, -10, 1, 1.6); fx('ding', w(48) + .2, -10, 1.3)
loop('pasdeloup', w(56), w(65) + .3, -12); fx('impact', w(66), -14, 1.2, .4); fx('whoosh2', w(69) - .12, -16, 1.1, .4)
fx('buzzer', w(74), -16, 1.3, .3); fx('pop', w(82), -8); fx('pop', w(83), -8, 1.1)
for k in range(int((w(102) - w(85)) / 1.2) + 1):
    t0 = w(85) + k * 1.2; fx('whoosh2', t0 - .05, -16, 1.2, .4); fx('pop' if k % 2 else 'impact', t0 + .3, -12, 1.1, .4)
loop('pasdeloup', w(85), w(102), -16); fx('portiere', w(111), -6); fx('hohoho', w(104), -16, 1.1, 1.0)
fx('chasse', w(126) - .1, -10); fx('ding', w(133) - .3, -12, 1.2)
loop('grzz', w(134), w(157), -16); fx('riser', w(140), -14, 1, 1.5); fx('ding2', w(144), -10)
fx('clics', w(147) + .2, -6); fx('avion', w(152), -8, 1, 3.5)
loop('grzz', w(157), w(169), -10); fx('impact', w(157), -8, .8, .5)
fx('whoosh', w(176) - .2, -12, 1, .6); fx('porte', w(181) + .3, -8); loop('bar', w(181) + .4, w(216) - .2, -14, 1.0)
fx('jingle', w(183), -12); fx('impact', w(197), -12, 1.3, .3); loop('tictac', w(205), w(213), -12)
fx('sante', w(213), -10); fx('tada', w(216) + .3, -8); fx('applause', w(223), -10, 1, 2.5); fx('jingle', w(226), -8)
for i in [8, 20, 27, 35, 41, 48, 56, 69, 78, 85, 102, 113, 126, 134, 141, 147, 152, 157, 169, 176, 182, 196, 204, 216]: fx('whoosh2', w(i) - .12, -18, 1.15, .4)
mix = voice + music * duck * db(-18) + sfx * db(-7)
mix = np.tanh(mix * 1.1) / np.tanh(1.1); mix = mix[:int(DUR * SR)]; mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))
with wave.open('tmp_mix.wav', 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tmp_mix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', '-ac', '2', 'audio_final.wav'], check=True)
os.remove('tmp_mix.wav'); print('ok', round(DUR, 2), 's')
