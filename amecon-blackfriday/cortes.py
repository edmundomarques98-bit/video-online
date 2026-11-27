# Gera a fala cortada (sem silêncios) com zoom alternado e áudio tratado.
# Saídas: bruto/fala.mp4 e bruto/mapa.json (tempo original -> tempo cortado)
import subprocess, json, re
SRC = 'bruto/1127.mp4'
log = subprocess.run(['ffmpeg','-v','info','-i','bruto/audio16k.wav','-af','highpass=f=90,silencedetect=n=-32dB:d=0.22','-f','null','-'],capture_output=True,text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
sil = list(zip(st, en))
PAD = 0.08
end_total = 70.23 + 0.12
segs = []; cur = sil[0][1] - PAD                       # primeira fala
for s, e in sil[1:]:
    if s >= 70.0: break
    segs.append((cur, s + PAD)); cur = e - PAD
segs.append((cur, end_total))
ZOOMS = [1.0, 1.22, 1.08, 1.32]                        # alterna enquadramento a cada corte
parts = []; amap = []; t = 0
fv = []; fa = []
for i, (a, b) in enumerate(segs):
    z = ZOOMS[i % len(ZOOMS)]; d = b - a
    # leve aproximação contínua dentro do trecho; foco no rosto (x 50%, y ~26%)
    zexpr = f"({z}+0.025*t/{d:.3f})"
    fv.append(f"[0:v]trim={a:.3f}:{b:.3f},setpts=PTS-STARTPTS,"
              f"scale=w='trunc(1080*{zexpr}/2)*2':h='trunc(1920*{zexpr}/2)*2':eval=frame:flags=bicubic,"
              f"crop=1080:1920:x='(iw-1080)/2':y='(ih-1920)*0.26',setsar=1[v{i}]")
    fa.append(f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={d-0.02:.3f}:d=0.02[a{i}]")
    amap.append({'src_a': a, 'src_b': b, 'dst_a': t, 'zoom': z}); t += d
cat = ''.join(f"[v{i}][a{i}]" for i in range(len(segs)))
voice = "highpass=f=80,afftdn=nr=12:nf=-38,acompressor=threshold=-22dB:ratio=3:attack=8:release=120:makeup=2,equalizer=f=3000:t=q:w=1.2:g=2"
fc = ';'.join(fv + fa) + f";{cat}concat=n={len(segs)}:v=1:a=1[v][a0];[a0]{voice}[a]"
open('bruto/cortes.filter','w').write(fc)
subprocess.run(['ffmpeg','-y','-v','error','-i',SRC,'-filter_complex_script','bruto/cortes.filter','-map','[v]','-map','[a]',
                '-c:v','libx264','-crf','16','-preset','medium','-r','30','-c:a','pcm_s16le','bruto/fala.mov'],check=True)
json.dump({'segments': amap, 'duration': t}, open('bruto/mapa.json','w'), indent=1)
print(len(segs), 'trechos, duração', round(t,2))
