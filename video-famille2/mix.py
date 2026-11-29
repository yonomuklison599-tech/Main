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
    i0, i1 = int(a * SR), int(b * SR); fi = int(f * SR); mm = np.ones(N); mm[i0:i1] = 0
    mm[max(0, i0 - fi):i0] = np.linspace(1, 0, min(fi, i0)); mm[i1:i1 + fi] = np.linspace(0, 1, min(fi, N - i1)); return mm
import json as _j
META = _j.load(open('lines_meta.json')); LSn = META['LS']; O2N = {o: k for k, o in enumerate(META['N2O']) if o >= 0}
lnN = lambda k: w(LSn[k]); ln = lambda k: lnN(O2N[k])
def loop(n, t0, t1, g, fade=.4):
    x = load(n); L = int((t1 - t0) * SR); y = np.tile(x, int(np.ceil(L / len(x))) + 1)[:L].copy(); f = int(fade * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); put(sfx, y, t0, db(g))
music *= env(ln(25), ln(30))
loop('diner', 0, ln(45) + 3, -22)
fx('livres', .2, -18, 1.3, 1.5); fx('page', ln(1) + .3, -10); fx('impact', ln(3) + 1, -16, 1.4, .3)
fx('ding', lnN(5), -14, .8); fx('jingle', ln(4), -8); fx('pop', ln(4) + .3, -10); fx('pop', ln(4) + .6, -10, 1.1)
fx('cloches', ln(6), -14); fx('ding', ln(8) + .5, -12, 1.3); fx('page', ln(10), -10); fx('buzzer', ln(12) + .2, -18, 1.3, .3)
fx('ding', lnN(17), -16, .8); fx('pop', ln(19), -10); fx('success', ln(20), -16, 1, .8); fx('buzzer', ln(21) + 1.2, -12, 1, .5); fx('impact', ln(22), -10, 1.2, .4); fx('rires', ln(23), -10)
fx('ding', lnN(28) + .2, -16, .9); fx('ding2', ln(25) - .2, -14, 1.4); fx('impact', ln(28), -12, .8, .6); fx('rires', ln(30) + 1.5, -14, 1.1, 2)
fx('pop', ln(32) + .8, -10); fx('miaou', ln(35) - .3, -10); fx('rires', ln(36), -6); fx('clap', ln(39), -14, 1, 1.2)
fx('ding', lnN(44), -16, .8); fx('ding', lnN(46), -14, .7); fx('shutter', ln(41) + 1, -8); fx('shutter', ln(41) + 1.4, -10); fx('impact', ln(44), -12, 1.2, .4); fx('cloches', ln(45) + 2, -8)
for kN in range(len(LSn)): fx('whoosh2', lnN(kN) - .12, -21, 1.15, .35)
mix = voice + music * duck * db(-18) + sfx * db(-7)
mix = np.tanh(mix * 1.1) / np.tanh(1.1); mix = mix[:int(DUR * SR)]; mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))
with wave.open('tmp_mix.wav', 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tmp_mix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', '-ac', '2', 'audio_final.wav'], check=True)
os.remove('tmp_mix.wav'); print('ok', round(DUR, 2), 's')
