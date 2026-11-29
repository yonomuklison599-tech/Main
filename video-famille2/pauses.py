# Ajoute des silences après certains mots (roulette qui s'arrête, suspense) et décale les sous-titres
import json, subprocess, numpy as np, wave
SR = 44100; ADD = {9: 0.4, 14: 0.5, 22: 0.4, 34: 0.8, 43: 0.4, 53: 0.6, 63: 0.4, 66: 0.8, 74: 0.4, 87: 0.8, 104: 0.4, 111: 0.3, 120: 0.9, 128: 0.4, 130: 0.9, 138: 0.5, 148: 0.3, 154: 0.4, 157: 0.7, 165: 0.4, 170: 0.5, 174: 0.9, 177: 0.8, 181: 0.3, 186: 1.0, 197: 0.5, 201: 0.6, 209: 0.4, 213: 0.6, 224: 0.8, 236: 1.0, 244: 0.4, 251: 0.4, 258: 1.0, 274: 0.5, 279: 0.4, 281: 0.6, 292: 1.0, 307: 0.4, 315: 0.6, 320: 0.5, 327: 0.6, 334: 0.5, 338: 0.4, 340: 0.6}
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
