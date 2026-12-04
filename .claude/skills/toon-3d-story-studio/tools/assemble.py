"""Assemble an episode into a self-contained build folder.
Usage: python3 assemble.py <episode_dir> [<build_dir>]   (default build_dir = <episode_dir>/build)
<episode_dir> must contain: episode.js (+ script.txt). Timing source, first found wins:
  seg.json (real voice: timing.py -> seg_from_words.py)  >  script.txt (planned, plan_timing.py)
Output: build/episode.html = templates/head.html + SEG + engine/core.js + engine/kit.js + engine/cast.js + episode.js + engine/runtime.js
        build/motion.js, build/node_modules -> <skill>/node_modules (run `npm install` once in the skill folder)."""
import json, os, re, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__)); SKILL = os.path.dirname(HERE)
sys.path.insert(0, HERE); from plan_timing import read_lines, plan

ep = os.path.abspath(sys.argv[1]); build = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(ep, 'build')
os.makedirs(build, exist_ok=True)
rd = lambda p: open(p, encoding='utf-8').read()
if os.path.exists(os.path.join(ep, 'seg.json')): seg = json.load(open(os.path.join(ep, 'seg.json'), encoding='utf-8')); src = 'seg.json (voice)'
else: seg = plan(read_lines(os.path.join(ep, 'script.txt'))); src = 'script.txt (planned)'
js = rd(os.path.join(ep, 'episode.js'))
m = re.search(r"title:\s*'([^']*)'", js); title = m.group(1) if m else 'toon-3d-story-studio'
html = (rd(os.path.join(SKILL, 'templates', 'head.html')).replace('{{TITLE}}', title)
        + '\nconst SEG = window.__SEG || ' + json.dumps(seg, ensure_ascii=False) + ';\n'
        + rd(os.path.join(SKILL, 'engine', 'core.js')) + '\n' + rd(os.path.join(SKILL, 'engine', 'kit.js')) + '\n' + rd(os.path.join(SKILL, 'engine', 'cast.js'))
        + '\n// ===================== EPISODE =====================\n' + js
        + '\n' + rd(os.path.join(SKILL, 'engine', 'runtime.js')) + '\n</script>\n</body>\n</html>\n')
open(os.path.join(build, 'episode.html'), 'w', encoding='utf-8').write(html)
shutil.copy(os.path.join(SKILL, 'engine', 'motion.js'), build)
nm_src = os.environ.get('TOON_NODE_MODULES') or os.path.join(SKILL, 'node_modules'); nm = os.path.join(build, 'node_modules')
if not os.path.exists(os.path.join(nm_src, 'three')): sys.exit(f'missing {nm_src}/three -> run `npm install` in {SKILL}')
if os.path.islink(nm) or os.path.exists(nm):
    if os.path.islink(nm): os.unlink(nm)
else: pass
if not os.path.exists(nm):
    try: os.symlink(nm_src, nm, target_is_directory=True)
    except OSError:   # Windows without symlink rights -> directory junction (no admin), else copy
        import subprocess
        if not (os.name == 'nt' and subprocess.run(['cmd', '/c', 'mklink', '/J', nm, nm_src], capture_output=True).returncode == 0): shutil.copytree(nm_src, nm)
print(f'assembled {build}/episode.html  ({len(seg)} segments from {src}, narration ends {seg[-1]["e"]:.2f}s)')
