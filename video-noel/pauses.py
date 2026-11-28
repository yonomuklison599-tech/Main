# Ajoute des silences après certains mots (roulette qui s'arrête, suspense) et décale les sous-titres
import json, subprocess, numpy as np, wave
SR = 44100; ADD = {3: .4, 13: .4, 18: .5, 40: .6, 47: .8, 55: .7, 62: .5, 67: .5, 77: 1.3, 78: 1.0, 83: .3, 86: .4, 92: .9, 104: .5, 110: .3, 114: .6, 121: .3, 132: 1.0, 141: .6, 154: .3, 160: .3, 172: .8, 181: .2, 195: .4, 200: .9, 209: .4, 213: .6, 216: .3, 218: .4}
v = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','voix.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout, dtype=np.float32)
d = json.load(open('timing.json')); C = d['captions']; out, cur, sh = [], 0, 0.
for c in C:
    c['t'] = round(c['t'] + sh, 3); c['e'] = round(c['e'] + sh, 3)
    if c['i'] in ADD:
        ci = int((c['e'] - sh + .08) * SR); out += [v[cur:ci], np.zeros(int(ADD[c['i']] * SR), np.float32)]; cur = ci; sh += ADD[c['i']]
out.append(v[cur:]); y = np.concatenate(out); d['duration'] = len(y) / SR; json.dump(d, open('timing.json','w'), ensure_ascii=False, indent=0)
with wave.open('voix.wav','wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes())
print(round(len(y)/SR,1), 's')
