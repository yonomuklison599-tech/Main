# Ajoute des silences après certains mots (roulette qui s'arrête, suspense) et décale les sous-titres
import json, subprocess, numpy as np, wave
SR = 44100; ADD = {6: .45, 10: .4, 20: .4, 25: .5, 47: .6, 54: .8, 62: .7, 69: .5, 74: .5, 84: 1.3, 85: 1.0, 90: .3, 93: .4, 99: .9, 111: .5, 117: .3, 121: .6, 128: .3, 139: 1.0, 148: .6, 161: .3, 167: .3, 179: .8, 188: .2, 202: .4, 207: .9, 216: .4, 220: .6, 223: .3, 225: .4}
v = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voix.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout, dtype=np.float32)
d = json.load(open('timing.json')); C = d['captions']; out, cur, sh = [], 0, 0.
for c in C:
    c['t'] = round(c['t'] + sh, 3); c['e'] = round(c['e'] + sh, 3)
    if c['i'] in ADD:
        nx = C[c['i'] + 1]['t'] if c['i'] + 1 < len(C) else c['e'] - sh + .4; e0, e1 = c['e'] - sh + .02, max(c['e'] - sh + .1, nx - .02); fr = int(.02 * SR); cands = [int(x * SR) for x in np.arange(e0, e1, .01)]; ci = min(cands, key=lambda q: float(np.sum(v[q - fr:q + fr] ** 2))) if cands else int((c['e'] - sh + .08) * SR); out += [v[cur:ci], np.zeros(int(ADD[c['i']] * SR), np.float32)]; cur = ci; sh += ADD[c['i']]
out.append(v[cur:]); y = np.concatenate(out); d['duration'] = len(y) / SR; json.dump(d, open('timing.json','w'), ensure_ascii=False, indent=0)
with wave.open('voix.wav','wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes())
print(round(len(y)/SR,1), 's')
