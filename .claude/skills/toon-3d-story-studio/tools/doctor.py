"""Engine check. Usage: python3 doctor.py   -> DOCTOR: PASS, or what is missing (fix: python3 setup.py)."""
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import toolenv
SKILL = toolenv.SKILL; bad = []; FIX = f'python3 "{os.path.join(SKILL, "setup.py")}"'
def ver(cmd):
    try: return subprocess.run(cmd, capture_output=True, text=True, timeout=60).stdout.strip()
    except Exception: return ''
print(f'python   {sys.version.split()[0]}  ({sys.executable})')
n = toolenv.node(); v = ver([n, '-v']) if n else ''
print(f'node     {v or "-"}  ({n or "not found"})')
if not v or int(v.lstrip('v').split('.')[0]) < 18: bad.append('Node.js 18+')
f = toolenv.ffmpeg(); print(f'ffmpeg   {"ok" if f else "-"}  ({f or "not found"})')
if not f: bad.append('ffmpeg')
for m in ('numpy', 'soundfile'):
    try: __import__(m); print(f'py:{m:9s} ok')
    except ImportError: bad.append(f'python module {m}'); print(f'py:{m:9s} -')
for d in ('three', '@fontsource/anton', 'playwright'):
    ok = os.path.exists(os.path.join(SKILL, 'node_modules', d)) or (d == 'playwright' and n and subprocess.run([n, '-e', "require.resolve('playwright')"], cwd=SKILL, capture_output=True).returncode == 0)
    print(f'npm:{d:17s} {"ok" if ok else "-"}')
    if not ok: bad.append(f'npm {d}')
if n:
    js = "const {chromium}=require('playwright');chromium.launch().then(b=>{console.log('ok');return b.close()}).catch(e=>{console.log('ERR '+e.message.split('\\n')[0]);process.exit(1)})"
    r = subprocess.run([n, '-e', js], cwd=SKILL, capture_output=True, text=True, timeout=120)
    print(f'chromium {"ok" if "ok" in r.stdout else r.stdout.strip()[:120] or "-"}')
    if 'ok' not in r.stdout: bad.append('Playwright Chromium')
try: import faster_whisper; print('whisper  ok (optional)')
except ImportError: print('whisper  - (optional: python3 setup.py --whisper)')
if bad: print('\nMISSING: ' + ', '.join(bad) + f'\nfix:     {FIX}')
print('DOCTOR:', 'PASS' if not bad else f'{len(bad)} problem(s)'); sys.exit(1 if bad else 0)
