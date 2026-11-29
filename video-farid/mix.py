# Mixage Farid : voix Liam + musique de Noël (boucle) + bruitages calés sur les mots -> audio_final.wav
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

# musique de Noël (qu'il déteste) jusqu'au Chiquito, puis ambiance de bar
mf = np.ones(N); a0, a1 = int((w(128) - .6) * SR), int((w(128) + .2) * SR); mf[a0:a1] = np.linspace(1, 0, a1 - a0); mf[a1:] = 0; music *= mf
def loop(n, t0, t1, g, fade=.4):
    x = load(n); i0 = int(t0 * SR); L = int((t1 - t0) * SR); y = np.tile(x, int(np.ceil(L / len(x))) + 1)[:L].copy(); f = int(fade * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); put(sfx, y, t0, db(g))
loop('chantier', 0, w(51), -14); loop('chantier', w(88), w(101), -16)
fx('radio', w(8) - .1, -8, 1, w(13) - w(8) + .4); fx('pelle', w(29) + .1, -10); fx('pelle', w(33), -12, 1.1)
fx('scratch', w(50) - .05, -6); fx('whoosh2', w(51) - .12, -14, 1.1, .5); loop('diner', w(51), w(62), -16); loop('diner', w(101) - .5, we(117), -18)
for i in [68, 70, 72, 74, 76]: fx('pop', w(i), -8, 1 + (i - 68) * .02)
fx('ding', w(77), -10, 1.3); fx('whoosh2', w(79) - .12, -14, 1.1, .5); fx('cloches', w(80), -16, .8)
fx('whoosh2', w(88) - .12, -14, 1.1, .5); fx('applause', w(91), -18, 1.2, 1.5)
for i in [106, 110, 113]: fx('impact', w(i), -14, 1.4, .3)
fx('bam', we(117) - .07, -2); fx('impact', we(117) - .05, -6, .8, .6); fx('assiette', we(117) + .05, -8); fx('assiette', w(118) + .1, -14, 1.2)
fx('whoosh', w(128) - .3, -12, 1, .6); fx('porte', w(133), -8); loop('bar', w(128) + .2, w(231) + 2.0, -13, 1.0)
fx('sante', w(134), -6); fx('biere', w(141), -8); fx('pop', w(180), -8); fx('success', w(182), -14, 1.1, .8)
for i in [190, 193]: fx('buzzer', w(i) + .1, -18, 1.3, .3)
fx('ding2', w(197) + .1, -10); fx('sante', w(206), -8, 1.05); fx('pop', w(208), -10); fx('pop', w(210), -10)
fx('cloches', w(221), -14, .9); fx('ding', w(228), -10, .8)
for i in [8, 22, 29, 38, 62, 68, 101, 123, 134, 145, 173, 199, 220]: fx('whoosh2', w(i) - .12, -17, 1.15, .4)
mix = voice + music * duck * db(-20) + sfx * db(-7)
mix = np.tanh(mix * 1.1) / np.tanh(1.1); mix = mix[:int(DUR * SR)]; mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))
with wave.open('tmp_mix.wav', 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tmp_mix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', '-ac', '2', 'audio_final.wav'], check=True)
os.remove('tmp_mix.wav'); print('ok', round(DUR, 2), 's')
