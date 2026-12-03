"""Resolve the engines the skill needs, preferring the private copies installed by setup.py.
Importing this module puts <skill>/.runtime/node and <skill>/.runtime/bin first on PATH, so every
subprocess call ('ffmpeg', 'node', 'npx') finds them on Windows, macOS and Linux."""
import os, shutil, sys
SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RT = os.path.join(SKILL, '.runtime'); WIN = os.name == 'nt'
NODE_DIR = os.path.join(RT, 'node') if WIN else os.path.join(RT, 'node', 'bin')
BIN = os.path.join(RT, 'bin')
for d in (BIN, NODE_DIR):
    if os.path.isdir(d) and d not in os.environ.get('PATH', '').split(os.pathsep):
        os.environ['PATH'] = d + os.pathsep + os.environ.get('PATH', '')

def ffmpeg():
    if os.environ.get('FFMPEG'): return os.environ['FFMPEG']
    p = shutil.which('ffmpeg')
    if p: return p
    try:
        import imageio_ffmpeg; return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception: return None

def node(): return shutil.which('node')
def npm(): return shutil.which('npm.cmd' if WIN else 'npm') or shutil.which('npm')
def npx(): return shutil.which('npx.cmd' if WIN else 'npx') or shutil.which('npx')

def media_duration(path):
    """Duration in seconds using ffmpeg only (no ffprobe needed)."""
    import re, subprocess
    err = subprocess.run([ffmpeg(), '-i', path], capture_output=True, text=True).stderr
    m = re.search(r'Duration: (\d+):(\d+):([\d.]+)', err)
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)) if m else 0.0
