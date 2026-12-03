"""Render the full episode in N parallel headless-Chromium workers, then encode MP4 (+ audio).
Usage: python3 render_parallel.py <build> <out.mp4> [audio.wav] [--workers 3] [--fps 30]
Works on Windows, macOS, Linux (no bash needed). Set TOON_GPU=1 on a desktop with a GPU for speed."""
import json, math, os, shutil, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import toolenv
HERE = os.path.dirname(os.path.abspath(__file__))
a = [x for x in sys.argv[1:]]
opt = lambda k, d: int(a[a.index(k) + 1]) if k in a else d
N, FPS = opt('--workers', 3), opt('--fps', 30)
pos = [x for i, x in enumerate(a) if not x.startswith('--') and (i == 0 or not a[i - 1].startswith('--'))]
B, OUT, AUD = pos[0], pos[1], (pos[2] if len(pos) > 2 else None)
NODE, FF = toolenv.node(), toolenv.ffmpeg()
if not NODE or not FF: sys.exit('node/ffmpeg not found -> run: python3 setup.py (in the skill folder)')
FR = os.path.join(B, 'frames'); shutil.rmtree(FR, ignore_errors=True); os.makedirs(FR)
subprocess.run([NODE, os.path.join(HERE, 'render.js'), B, 'cues', os.path.join(B, 'cues.json')], check=True)
dur = json.load(open(os.path.join(B, 'cues.json')))['duration']; tot = math.ceil(dur * FPS); ch = math.ceil(tot / N)
print(f'duration {dur:.2f}s -> {tot} frames, {N} workers')
procs = []
for i in range(N):
    f0, f1 = i * ch, min(tot, (i + 1) * ch)
    if f0 >= f1: continue
    log = open(os.path.join(B, f'render_{i}.log'), 'w')
    procs.append((subprocess.Popen([NODE, os.path.join(HERE, 'render.js'), B, 'frames', FR, str(f0), str(f1), str(FPS)], stdout=log, stderr=subprocess.STDOUT), log))
bad = [p for p, l in procs if p.wait() != 0]
for _, l in procs: l.close()
if bad: sys.exit(f'{len(bad)} worker(s) failed, see {B}/render_*.log')
cnt = len([f for f in os.listdir(FR) if f.endswith('.png')])
if cnt != tot: sys.exit(f'frame count {cnt} != {tot}')
cmd = [FF, '-y', '-v', 'error', '-framerate', str(FPS), '-i', os.path.join(FR, 'f_%05d.png')]
if AUD: cmd += ['-i', AUD, '-c:a', 'aac', '-b:a', '192k', '-shortest']
cmd += ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT]
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True); subprocess.run(cmd, check=True); print('wrote', OUT)
