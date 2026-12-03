"""Tile PNGs (numeric order) into one sheet for eyeballing.
Usage: python3 contact_sheet.py <dir> <out.png> [cols=6]"""
import os, re, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import toolenv
d, out = sys.argv[1], sys.argv[2]; C = int(sys.argv[3]) if len(sys.argv) > 3 else 6
key = lambda f: [int(x) if x.isdigit() else x for x in re.split(r'(\d+)', f)]
files = sorted([f for f in os.listdir(d) if f.lower().endswith('.png')], key=key)
if not files: sys.exit('no PNGs in ' + d)
R = (len(files) + C - 1) // C
with tempfile.NamedTemporaryFile('w', suffix='.txt', delete=False) as L:
    for f in files: L.write("file '%s'\n" % os.path.abspath(os.path.join(d, f)).replace('\\', '/'))
subprocess.run([toolenv.ffmpeg(), '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', L.name, '-vf', f'scale=180:320,tile={C}x{R}:padding=4:color=black', '-frames:v', '1', out], check=True)
os.unlink(L.name); print(f'wrote {out} ({len(files)} tiles)')
