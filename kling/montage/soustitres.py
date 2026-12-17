# Génère un fichier ASS (JP jaune + FR blanc dessous) puis l'incruste avec ffmpeg.
# Usage : python3 soustitres.py video.mp4 sortie.mp4 timings.txt
# timings.txt : une ligne par réplique "debut|fin|japonais|français"
import sys, subprocess, json
src, out, tim = sys.argv[1:4]
p = json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','json',src]))['streams'][0]
W, H = p['width'], p['height']
k = H / 1080
def t(s):
    s = float(s); h = int(s // 3600); m = int(s % 3600 // 60); return f"{h}:{m:02d}:{s % 60:05.2f}"
head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: JP,IPAGothic,{round(54*k)},&H0000E5FF,&H000000FF,&H00000000,&H64000000,-1,0,0,0,100,100,2,0,1,{max(2,round(4*k))},{max(1,round(2*k))},2,40,40,{round(92*k)},1
Style: FR,DejaVu Sans,{round(40*k)},&H00FFFFFF,&H000000FF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,{max(2,round(3.5*k))},{max(1,round(2*k))},2,40,40,{round(40*k)},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev = []
for line in open(tim, encoding='utf-8'):
    line = line.strip()
    if not line or line.startswith('#'): continue
    a, b, jp, fr = line.split('|')
    ev.append(f"Dialogue: 0,{t(a)},{t(b)},JP,,0,0,0,,{jp}")
    ev.append(f"Dialogue: 0,{t(a)},{t(b)},FR,,0,0,0,,{fr}")
open('soustitres.ass', 'w', encoding='utf-8').write(head + '\n'.join(ev) + '\n')
subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-vf','ass=soustitres.ass','-c:v','libx264','-crf','17','-preset','slow','-c:a','copy',out], check=True)
print('ok', W, H)
