# Corta e acelera: falas em 1x, aplicação acelerada. Saídas: bruto/edit.mov (1080x1920) e bruto/mapa.json
import subprocess, json
SEG = [  # (início, fim, velocidade)  — tempos do vídeo original
 (2.10, 7.95, 1), (9.30, 13.95, 1), (13.95, 20.25, 3), (20.25, 23.40, 1), (23.40, 38.10, 4),
 (38.10, 41.30, 1), (41.30, 44.10, 3), (44.10, 47.50, 1), (47.50, 52.40, 3), (52.40, 54.10, 1),
 (54.10, 64.60, 4), (64.60, 68.20, 1), (68.20, 73.70, 4), (73.70, 76.85, 1), (76.85, 108.70, 6),
 (108.70, 111.05, 1), (111.05, 113.00, 3), (113.00, 119.70, 1), (119.70, 121.50, 3), (121.50, 128.15, 1.15), (128.15, 131.10, 1),
]
fv, fa, mapa, t = [], [], [], 0.0
for i, (a, b, sp) in enumerate(SEG):
    d = (b - a) / sp
    fv.append(f"[0:v]trim={a}:{b},setpts=(PTS-STARTPTS)/{sp},setsar=1[v{i}]")
    if sp == 1:
        fa.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={d-0.03:.3f}:d=0.03[a{i}]")
    elif sp < 1.5:
        fa.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={sp},afade=t=in:d=0.02,afade=t=out:st={d-0.03:.3f}:d=0.03[a{i}]")
    else:  # trechos acelerados: sem voz (a trilha cobre)
        fa.append(f"anullsrc=r=48000:cl=stereo,atrim=0:{d:.4f}[a{i}]")
    mapa.append(dict(a=a, b=b, sp=sp, t=round(t, 4))); t += d
cat = ''.join(f"[v{i}][a{i}]" for i in range(len(SEG)))
voz = "highpass=f=80,afftdn=nr=10:nf=-38,acompressor=threshold=-22dB:ratio=3:attack=8:release=120:makeup=2"
fc = ';'.join(fv + [x.replace('[0:a]', '[0:a]') for x in fa]) + f";{cat}concat=n={len(SEG)}:v=1:a=1[v][a0];[a0]{voz}[a]"
open('bruto/cortes.filter', 'w').write(fc)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'bruto/proxy.mov', '-filter_complex_script', 'bruto/cortes.filter', '-map', '[v]', '-map', '[a]',
                '-c:v', 'libx264', '-crf', '17', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', 'bruto/edit.mov'], check=True)
json.dump(dict(seg=mapa, dur=round(t, 4)), open('bruto/mapa.json', 'w'), indent=1)
print('duração', round(t, 2))
