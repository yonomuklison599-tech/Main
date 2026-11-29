# Ajoute des silences après certains mots (roulette qui s'arrête, suspense) et décale les sous-titres
import json, subprocess, numpy as np, wave
SR = 44100; ADD = {13: 0.3, 21: 0.4, 26: 0.4, 32: 0.5, 39: 0.4, 43: 0.6, 51: 0.8, 63: 0.3, 71: 0.8, 84: 0.6, 93: 0.3, 98: 0.4, 108: 1.0, 118: 0.4, 124: 0.3, 129: 0.7, 141: 0.3, 147: 0.3, 148: 0.8, 159: 0.3, 163: 0.8, 176: 0.5, 182: 0.6, 191: 0.4, 192: 0.6, 200: 0.3, 202: 0.6, 212: 0.3, 217: 0.6, 226: 1.0, 236: 0.6, 242: 0.6, 248: 0.6, 253: 0.6, 258: 0.3, 262: 1.2, 273: 0.3, 283: 0.6, 313: 0.3, 315: 0.8, 321: 0.4, 325: 0.5, 331: 0.5, 336: 2.6, 340: 0.8, 348: 1.4, 350: 0.8}
v = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voix.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout, dtype=np.float32)
d = json.load(open('timing.json')); C = d['captions']; out, cur, sh = [], 0, 0.
for c in C:
    c['t'] = round(c['t'] + sh, 3); c['e'] = round(c['e'] + sh, 3)
    if c['i'] in ADD:
        nx = C[c['i'] + 1]['t'] if c['i'] + 1 < len(C) else c['e'] - sh + .4; e0, e1 = c['e'] - sh + .02, max(c['e'] - sh + .1, nx - .02); fr = int(.02 * SR); cands = [int(x * SR) for x in np.arange(e0, e1, .01)]; ci = min(cands, key=lambda q: float(np.sum(v[q - fr:q + fr] ** 2))) if cands else int((c['e'] - sh + .08) * SR); out += [v[cur:ci], np.zeros(int(ADD[c['i']] * SR), np.float32)]; cur = ci; sh += ADD[c['i']]
out.append(v[cur:]); y = np.concatenate(out); d['duration'] = len(y) / SR; json.dump(d, open('timing.json','w'), ensure_ascii=False, indent=0)
with wave.open('voix.wav','wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes())
SPK = json.load(open('speakers.json'))
for c in d['captions']: c['sp'] = SPK[c['i']] if c['i'] < len(SPK) else 'MEHDI'
json.dump(d, open('timing.json','w'), ensure_ascii=False, indent=0)
print(round(len(y)/SR,1), 's')
