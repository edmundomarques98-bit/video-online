# Junta: vídeo editado + camada de elementos + voz tratada + música eletrônica (abaixa quando ele fala), -14 LUFS.
import json, subprocess
dur = json.load(open('bruto/mapa.json'))['dur']; HOLD = 1.8; total = dur + HOLD
MUS = '../amecon-blackfriday/bruto/musica.mp3'; MUSIC_FROM = 15.3
fc = (f"[0:v]tpad=stop_mode=clone:stop_duration={HOLD},fps=30[b];[b][1:v]overlay=0:0:eof_action=pass,format=yuv420p[v];"
      f"[0:a]aresample=48000,apad=whole_dur={total:.3f},asplit=2[voz1][voz2];"
      f"[2:a]atrim={MUSIC_FROM}:{MUSIC_FROM + total:.3f},asetpts=PTS-STARTPTS,aresample=48000,volume=0.55,afade=t=in:d=0.4,afade=t=out:st={total - 1.8:.3f}:d=1.8[mus];"
      f"[mus][voz1]sidechaincompress=threshold=0.02:ratio=8:attack=25:release=400:makeup=1[musd];"
      f"[voz2][musd]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'bruto/edit.mov', '-framerate', '30', '-i', 'output/camada-x/f%04d.png', '-i', MUS,
                '-filter_complex', fc, '-map', '[v]', '-map', '[a]', '-t', f'{total:.3f}', '-c:v', 'libx264', '-preset', 'slow', '-crf', '20',
                '-maxrate', '12M', '-bufsize', '24M', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', 'output/mantamix-rejuntamix-amecon.mp4'], check=True)
print('duração', round(total, 2))
