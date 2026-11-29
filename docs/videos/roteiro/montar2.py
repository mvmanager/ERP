import json, subprocess, glob, sys
marcas = json.load(open('marcas2.json'))
video = glob.glob('bruto2/*.webm')[0]
ins = ['-i', video]; filtros = []; labels = []
for k, (sid, t) in enumerate(marcas, start=1):
    ins += ['-i', sid + '.mp3']
    ms = int((t + 0.35) * 1000)
    filtros.append(f'[{k}:a]adelay={ms}|{ms},volume=1.0[a{k}]'); labels.append(f'[a{k}]')
filtros.append(''.join(labels) + f'amix=inputs={len(labels)}:normalize=0[aud]')
cmd = ['ffmpeg', '-y', *ins, '-filter_complex', ';'.join(filtros), '-map', '0:v', '-map', '[aud]',
       '-vf', 'scale=1920:1080:flags=lanczos', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', 'demo-prospect-orcamento-ate-aprovacao.mp4']
r = subprocess.run(cmd, capture_output=True, text=True); print(r.returncode, r.stderr[-600:] if r.returncode else 'ok')
