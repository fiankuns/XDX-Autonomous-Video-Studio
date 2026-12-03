"""Install this skill into a workspace for Google Antigravity (and Claude Code).
Usage:
  python3 install.py <workspace>            -> <workspace>/.agent/skills/toon-3d-story-studio + .agent/workflows/toon-episode.md
  python3 install.py --global               -> ~/.gemini/antigravity/skills/toon-3d-story-studio (+ global_workflows)
  python3 install.py <workspace> --claude   -> also <workspace>/.claude/skills/toon-3d-story-studio
Then installs npm deps + Playwright Chromium and runs tools/doctor.py (skip with --no-deps)."""
import os, shutil, subprocess, sys
SRC = os.path.dirname(os.path.abspath(__file__)); NAME = 'toon-3d-story-studio'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
IGN = shutil.ignore_patterns('node_modules', 'build', 'renders', '__pycache__', '*.mp4', '*.wav')
targets = []
if '--global' in sys.argv:
    base = os.path.join(os.path.expanduser('~'), '.gemini', 'antigravity')
    targets.append((os.path.join(base, 'skills', NAME), os.path.join(base, 'global_workflows')))
if args:
    ws = os.path.abspath(args[0])
    targets.append((os.path.join(ws, '.agent', 'skills', NAME), os.path.join(ws, '.agent', 'workflows')))
    if '--claude' in sys.argv: targets.append((os.path.join(ws, '.claude', 'skills', NAME), None))
if not targets: sys.exit(__doc__)
for skill_dst, wf_dst in targets:
    if os.path.abspath(skill_dst) != SRC:
        if os.path.exists(skill_dst): shutil.rmtree(skill_dst)
        shutil.copytree(SRC, skill_dst, ignore=IGN)
    print('skill    ->', skill_dst)
    if wf_dst:
        os.makedirs(wf_dst, exist_ok=True); shutil.copy(os.path.join(SRC, 'workflows', 'toon-episode.md'), wf_dst)
        print('workflow ->', os.path.join(wf_dst, 'toon-episode.md'), '(run it with /toon-episode)')
first = targets[0][0]
if '--no-deps' in sys.argv: print('\n--no-deps: run `npm install && npx playwright install chromium` in', first); sys.exit(0)
print('\nnpm install ...'); subprocess.run('npm install', cwd=first, shell=True)
print('playwright chromium ...'); subprocess.run('npx playwright install chromium', cwd=first, shell=True)
for skill_dst, _ in targets[1:]:
    nm = os.path.join(skill_dst, 'node_modules')
    if not os.path.exists(nm): shutil.copytree(os.path.join(first, 'node_modules'), nm, symlinks=True)
subprocess.run([sys.executable, os.path.join(first, 'tools', 'doctor.py')])
