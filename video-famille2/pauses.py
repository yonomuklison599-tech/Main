# Ajoute des silences après certains mots (roulette qui s'arrête, suspense) et décale les sous-titres
import json, subprocess, numpy as np, wave
SR = 44100; ADD = {9: 0.4, 14: 0.5, 22: 0.4, 34: 0.8, 57: 0.8, 58: 0.8, 67: 0.4, 77: 0.6, 87: 0.4, 90: 0.8, 98: 0.4, 111: 0.8, 128: 0.4, 135: 0.3, 144: 0.9, 152: 0.4, 154: 0.9, 162: 0.8, 170: 0.5, 180: 0.3, 186: 0.4, 189: 0.7, 197: 0.4, 202: 0.5, 206: 0.9, 209: 0.8, 213: 0.3, 218: 1.0, 222: 0.8, 233: 0.5, 237: 0.6, 245: 0.4, 249: 0.6, 260: 0.8, 272: 1.0, 280: 0.4, 287: 0.4, 294: 1.0, 310: 0.5, 315: 0.4, 317: 0.6, 328: 1.0, 343: 0.4, 351: 0.6, 354: 0.8, 357: 0.8, 361: 0.8, 366: 0.5, 373: 0.6, 380: 0.5, 384: 0.4, 386: 0.6}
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
