# Monta o vídeo final: abertura Black Friday -> fala com elementos 3D -> fechamento (selo + Zap)
# Música eletrônica abaixa automaticamente quando ele fala (sidechain), mix final em -14 LUFS.
import subprocess, json
INTRO_END = 2.25          # trecho "BLACK / DESCONTO" da animação
END_A, END_B = 7.30, 9.80 # fechamento: selo + Chama no Zap
X1, X2 = 0.30, 0.35       # duração das transições
TRUCK_AT = 28.15          # "pronto entrega" (tempo do vídeo cortado)
TRUCK_Y = 800
MUSIC_FROM = 15.3         # entrada da parte mais animada da faixa
fala = json.load(open('bruto/mapa.json'))['duration']
fala = float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','bruto/fala.mov'],capture_output=True,text=True).stdout)
o1 = INTRO_END - X1                     # fala começa aqui
o2 = o1 + fala - X2                     # fechamento começa aqui
total = o2 + (END_B - END_A)
fc = f"""
[0:v]trim=0:{INTRO_END},setpts=PTS-STARTPTS,fps=30,format=yuv420p[intro];
[0:v]trim={END_A}:{END_B},setpts=PTS-STARTPTS,fps=30,format=yuv420p[fim];
[2:v]format=rgba[ov];
[3:v]format=rgba,setpts=PTS+{TRUCK_AT}/TB[tr];
[1:v][ov]overlay=0:0:eof_action=pass[f1];
[f1][tr]overlay=0:{TRUCK_Y}:eof_action=pass,fps=30,format=yuv420p[fala];
[intro][fala]xfade=transition=zoomin:duration={X1}:offset={o1:.3f}[v01];
[v01][fim]xfade=transition=fadeblack:duration={X2}:offset={o2:.3f}[v];
[1:a]aresample=48000,adelay={int(o1*1000)}|{int(o1*1000)},apad=whole_dur={total:.3f}[voz];
[voz]asplit=2[voz1][voz2];
[4:a]atrim={MUSIC_FROM}:{MUSIC_FROM + total:.3f},asetpts=PTS-STARTPTS,aresample=48000,volume=0.5,
  afade=t=in:d=0.25,afade=t=out:st={total-1.6:.3f}:d=1.6[mus];
[mus][voz1]sidechaincompress=threshold=0.02:ratio=8:attack=25:release=350:makeup=1[musd];
[voz2][musd]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]
"""
open('bruto/compor.filter','w').write(fc)
cmd = ['ffmpeg','-y','-v','error','-stats',
       '-i','output/amecon-super-black-friday.mp4',
       '-i','bruto/fala.mov',
       '-framerate','30','-i','output/el-edicao/f%04d.png',
       '-framerate','30','-i','output/el-caminhao/f%04d.png',
       '-i','bruto/musica.mp3',
       '-filter_complex_script','bruto/compor.filter','-map','[v]','-map','[a]',
       '-c:v','libx264','-preset','slow','-crf','18','-pix_fmt','yuv420p','-r','30',
       '-c:a','aac','-b:a','256k','-movflags','+faststart','-t',f'{total:.3f}',
       'output/amecon-black-friday-video-final.mp4']
subprocess.run(cmd, check=True)
print('duração', round(total, 2))
