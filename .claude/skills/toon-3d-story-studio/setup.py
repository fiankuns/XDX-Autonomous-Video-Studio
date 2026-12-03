"""One-command engine installer for toon-3d-story-studio (Windows / macOS / Linux, no admin needed).

    python3 setup.py                 install everything that is missing, then run tools/doctor.py
    python3 setup.py --check         only report (doctor)
    python3 setup.py --whisper       also install faster-whisper (word timings from a voiceover)
    python3 setup.py --no-browser    skip the Playwright Chromium download
    python3 setup.py --portable-node always use the private Node.js even if one is installed

What it installs (only when missing):
  1. Python modules   numpy, soundfile, imageio-ffmpeg  (+ faster-whisper with --whisper)
  2. ffmpeg           static binary from imageio-ffmpeg -> .runtime/bin/   (if no ffmpeg on PATH)
  3. Node.js 20 LTS   portable build from nodejs.org, SHA-256 verified -> .runtime/node/  (if no Node >= 18)
  4. npm packages     three 0.164.1, @fontsource/anton, playwright  -> node_modules/
  5. Chromium         npx playwright install chromium   (headless browser that renders the frames)
Everything lands inside this skill folder (.runtime/, node_modules/) except Python modules and the
Playwright browser cache. Delete those folders to uninstall."""
import hashlib, io, os, platform, shutil, subprocess, sys, tarfile, urllib.request, zipfile
SKILL = os.path.dirname(os.path.abspath(__file__)); RT = os.path.join(SKILL, '.runtime'); WIN = os.name == 'nt'
NODE_VER = 'v20.18.1'
A = sys.argv[1:]
sys.path.insert(0, os.path.join(SKILL, 'tools'))

def step(msg): print(f'\n== {msg}', flush=True)
def run(cmd, **kw):
    print('   $', ' '.join(cmd) if isinstance(cmd, list) else cmd, flush=True)
    return subprocess.run(cmd, **kw).returncode == 0

def doctor(): return subprocess.run([sys.executable, os.path.join(SKILL, 'tools', 'doctor.py')]).returncode
if '--check' in A: sys.exit(doctor())

if sys.version_info < (3, 9): sys.exit(f'Python 3.9+ needed (this is {platform.python_version()}). Run setup.ps1 / setup.sh to install it.')

# 1. Python modules ---------------------------------------------------------------
step('Python modules')
mods = {'numpy': 'numpy', 'soundfile': 'soundfile', 'imageio_ffmpeg': 'imageio-ffmpeg'}
if '--whisper' in A: mods['faster_whisper'] = 'faster-whisper'
need = []
for m, pkg in mods.items():
    try: __import__(m)
    except ImportError: need.append(pkg)
if need:
    if subprocess.run([sys.executable, '-m', 'pip', '--version'], capture_output=True).returncode: run([sys.executable, '-m', 'ensurepip', '--upgrade'])
    base = [sys.executable, '-m', 'pip', 'install', '--disable-pip-version-check', *need]
    ok = run(base) or run(base + ['--user']) or run(base + ['--user', '--break-system-packages'])
    if not ok: sys.exit('pip install failed: ' + ' '.join(need))
else: print('   ok (already installed)')

import toolenv  # noqa: E402  (puts .runtime dirs on PATH)

# 2. ffmpeg -----------------------------------------------------------------------
step('ffmpeg')
if shutil.which('ffmpeg'): print('   ok', shutil.which('ffmpeg'))
else:
    import importlib; imf = importlib.import_module('imageio_ffmpeg'); src = imf.get_ffmpeg_exe()
    os.makedirs(os.path.join(RT, 'bin'), exist_ok=True); dst = os.path.join(RT, 'bin', 'ffmpeg.exe' if WIN else 'ffmpeg')
    shutil.copy2(src, dst); os.chmod(dst, 0o755); print('   installed private ffmpeg ->', dst)

# 3. Node.js ------------------------------------------------------------------------
step('Node.js (>= 18)')
def node_major():
    n = shutil.which('node')
    if not n: return 0
    try: return int(subprocess.run([n, '-v'], capture_output=True, text=True).stdout.strip().lstrip('v').split('.')[0])
    except Exception: return 0
if node_major() >= 18 and '--portable-node' not in A: print('   ok', shutil.which('node'))
else:
    mach = platform.machine().lower(); arch = 'arm64' if mach in ('arm64', 'aarch64') else 'x64'
    plat, ext = ('win', 'zip') if WIN else ('darwin', 'tar.gz') if sys.platform == 'darwin' else ('linux', 'tar.xz')
    name = f'node-{NODE_VER}-{plat}-{arch}'; url = f'https://nodejs.org/dist/{NODE_VER}/{name}.{ext}'
    print('   downloading', url)
    data = urllib.request.urlopen(url, timeout=300).read()
    sums = urllib.request.urlopen(f'https://nodejs.org/dist/{NODE_VER}/SHASUMS256.txt', timeout=60).read().decode()
    want = next(l.split()[0] for l in sums.splitlines() if l.endswith(f'{name}.{ext}'))
    if hashlib.sha256(data).hexdigest() != want: sys.exit('Node download checksum mismatch, aborting')
    os.makedirs(RT, exist_ok=True); tmp = os.path.join(RT, '_node_tmp'); shutil.rmtree(tmp, ignore_errors=True)
    def safe(n): p = os.path.realpath(os.path.join(tmp, n)); assert p.startswith(os.path.realpath(tmp)), 'unsafe path in archive'
    if ext == 'zip':
        z = zipfile.ZipFile(io.BytesIO(data)); [safe(n) for n in z.namelist()]; z.extractall(tmp)
    else:
        t = tarfile.open(fileobj=io.BytesIO(data), mode='r:*'); [safe(m.name) for m in t.getmembers()]; t.extractall(tmp, **({'filter': 'data'} if hasattr(tarfile, 'data_filter') else {}))
    shutil.rmtree(os.path.join(RT, 'node'), ignore_errors=True); shutil.move(os.path.join(tmp, name), os.path.join(RT, 'node')); shutil.rmtree(tmp)
    importlib = __import__('importlib'); importlib.reload(toolenv)
    print('   installed private Node', NODE_VER, '->', os.path.join(RT, 'node'))

# 4. npm packages -------------------------------------------------------------------
step('npm packages (three, font, playwright)')
npm = toolenv.npm()
if not npm: sys.exit('npm not found after Node install')
have = all(os.path.exists(os.path.join(SKILL, 'node_modules', p)) for p in ('three', '@fontsource/anton', 'playwright'))
if have: print('   ok (node_modules present)')
elif not run([npm, 'install', '--no-audit', '--no-fund'], cwd=SKILL, shell=WIN): sys.exit('npm install failed')

# 5. Chromium -------------------------------------------------------------------------
step('Playwright Chromium')
if '--no-browser' in A: print('   skipped (--no-browser)')
else:
    cmd = [toolenv.npx(), 'playwright', 'install', 'chromium']
    if sys.platform.startswith('linux') and hasattr(os, 'geteuid') and os.geteuid() == 0: cmd.append('--with-deps')
    if not run(cmd, cwd=SKILL, shell=WIN): print('   WARNING: browser install failed; on Linux try: sudo npx playwright install-deps chromium')

step('Check')
sys.exit(doctor())
