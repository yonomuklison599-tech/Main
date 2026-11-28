# Mixage Noël : voix Liam + musique de Noël (boucle) + bruitages calés sur les mots -> audio_final.wav
import json, subprocess, os, wave
import numpy as np
SR, VO = 44100, 0.15
CAP = json.load(open('timing.json'))['captions']
OFF = 7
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
fx('cloches', .05, -12); fx('pop', .15, -8); fx('pop', CAP[2]['t'] + VO, -8, 1.1)
for i in range(6): fx('vibre', w(0) + .2 + i * .45, -14, 1, .45); fx('notif', w(0) + .22 + i * .45, -12, 1 + i * .04)
fx('pop', w(14) + .3, -8); fx('pop', w(21), -12, 1.2); fx('papier', w(24), -10); fx('papier', w(27), -12, 1.1)
for i in [30, 32, 36]: fx('pop', w(i), -8, 1 + (i - 30) * .03)
fx('impact', w(39), -16, 1.3, .4); fx('whoosh2', w(44), -16, 1.4, .5)
fx('tv_on', w(48) - .35, -8); fx('jingle', w(48), -6); fx('applause', w(55) + .2, -14, 1, 1.6)
for i in [56, 63]: fx('pop', w(i), -8)
for i in [62, 66, 86]: fx('buzzer', w(i), -6)
fx('tambour', w(68), -8, 1, w(78) - w(68)); fx('jackpot', w(78), -4); fx('applause', w(78) + .4, -10, 1, 2.5)
for i in [80, 82, 84]: fx('pop', w(i), -8); fx('ding', w(i) + .1, -12, 1.2)
fx('impact', w(89), -8, 1, .4); fx('whoosh', we(92) - .1, -10, 1, .7)
fx('whoosh2', w(93) + .1, -14, 1, .5); fx('cliquet', w(100), -10); fx('glouglou', w(103), -6)
for i in [106, 110, 114]: fx('success', w(i), -16, 1.2, .8)
fx('cloches', w(117), -10); fx('vroum', w(129), -6)
fx('whoosh', w(133) - .55, -10, 1.1, .7); fx('avion', w(133), -8); fx('cabine', w(138), -10)
fx('riser', w(143), -18, 1, 1.4)
for d in [0, .3, .6]: fx('pop', w(152) + d, -8, 1 + d * .3)
fx('cloches', w(155), -12); fx('shutter', w(164), -6); fx('buzzer', w(170), -16, 1.2, .4)
fx('applause', w(182), -14, 1.1, 1.5); fx('ding', w(186), -10); fx('pluie', w(189) - .1, -10, 1, 1.6); fx('pompe', w(191), -10, 1, 2.0); fx('pompe', w(196), -10, 1.6, 1.8)
fx('whoosh2', w(201) - .12, -12, 1, .5); fx('cloches', w(201), -12); fx('applause', w(210), -8, 1, 3); fx('jackpot', w(210), -14, 1.1, 1.5); fx('impact', w(218), -8, 1, .4); fx('cloches', w(223), -8)
for i in [19, 133, 142, 173, 186, 189, 191]: fx('whoosh2', w(i) - .12, -15, 1.1, .5)
mix = voice + music * duck * db(-17) + sfx * db(-7)
mix = np.tanh(mix * 1.1) / np.tanh(1.1); mix = mix[:int(DUR * SR)]; mix[-int(.4 * SR):] *= np.linspace(1, 0, int(.4 * SR))
with wave.open('tmp_mix.wav', 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tmp_mix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', '-ac', '2', 'audio_final.wav'], check=True)
os.remove('tmp_mix.wav'); print('ok', round(DUR, 2), 's')
