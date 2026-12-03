"""Stage 0 setup check. Usage: python3 doctor.py   -> DOCTOR: PASS or the exact fix commands."""
import os, shutil, subprocess, sys
SKILL = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); bad = []
def run(c):
    try: return subprocess.run(c, capture_output=True, text=True, timeout=60)
    except Exception as e: return None
r = run(['node', '-v'])
if not r or r.returncode: bad.append(('Node.js 18+ missing', 'install from https://nodejs.org'))
elif int(r.stdout.strip().lstrip('v').split('.')[0]) < 18: bad.append((f'Node {r.stdout.strip()} too old', 'install Node 18+'))
if not shutil.which('ffmpeg'): bad.append(('ffmpeg missing', 'winget install ffmpeg  |  brew install ffmpeg  |  apt install ffmpeg'))
for m in ('numpy', 'soundfile'):
    try: __import__(m)
    except ImportError: bad.append((f'python module {m} missing', f'{sys.executable} -m pip install {m}'))
for d in ('three', '@fontsource/anton'):
    if not os.path.exists(os.path.join(SKILL, 'node_modules', d)): bad.append((f'{d} not installed', f'cd "{SKILL}" && npm install'))
r = run(['node', '-e', "const {chromium}=require('playwright');chromium.launch().then(b=>{console.log('ok');return b.close()}).catch(e=>{console.log('ERR '+e.message.split('\\n')[0]);process.exit(1)})"]) if shutil.which('node') else None
if not r or r.returncode or 'ok' not in r.stdout:
    bad.append(('Playwright Chromium not usable', f'cd "{SKILL}" && npm install && npx playwright install chromium'))
for what, fix in bad: print(f'MISSING  {what}\n   fix:  {fix}')
print('DOCTOR:', 'PASS' if not bad else f'{len(bad)} problem(s)'); sys.exit(1 if bad else 0)
