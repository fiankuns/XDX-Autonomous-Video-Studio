"""Script gate — run BEFORE building anything. Encodes every story fix from production so no topic needs a rewrite.
Usage: python3 lint_script.py script.txt [--min 55 --max 75]
FAIL = must fix. WARN = check deliberately.
Rules: no placeholder labels; hook line <= 16 words, starts in-action (no 'Halo', 'Pernah', 'Di video ini');
an ON-SCREEN TEST line (ukur/uji/coba/bandingkan/sebelum..sesudah); a twist/'ternyata' line; the ending is a
character callback (dialogue in CAPS or '!' line) not a summary; each line <= 24 words (<= ~9.5 s per shot group);
total planned length inside the target window."""
import re, sys
from plan_timing import read_lines, plan

args = sys.argv[1:]; path = args[0]
lo = float(args[args.index('--min') + 1]) if '--min' in args else 55
hi = float(args[args.index('--max') + 1]) if '--max' in args else 75
L = read_lines(path); seg = plan(L); out = []
F = lambda m: out.append(('FAIL', m)); W = lambda m: out.append(('WARN', m))
for i, l in enumerate(L):
    if re.search(r'\[[^\]]*\]|\bTODO\b|\bXXX\b|lorem|^(narator|narrator|scene|adegan|shot)\s*\d*\s*:', l, re.I): F(f'line {i+1}: placeholder/label text -> write the real spoken line: "{l[:50]}"')
    n = len(l.split())
    if n > 24: F(f'line {i+1}: {n} words (max 24) -> split it')
    if n < 3: W(f'line {i+1}: only {n} words -> merge with a neighbour unless it is a punch line')
if L:
    h = L[0]
    if len(h.split()) > 16: F(f'hook (line 1) has {len(h.split())} words (max 16) -> cut to the conflict')
    if re.match(r'^(halo|hai|pernah|di video ini|kali ini|tahukah|apa kamu tahu)', h, re.I): F('hook opens with a greeting/question-to-viewer -> open IN the action (character + problem in frame 0)')
    if not re.search(r'[A-Z][a-z]+', h): W('hook names no character -> put a named character in line 1')
    end = L[-1]
    if not (end.isupper() or re.search(r'!', end) or re.search(r'^[A-Z]{3,}', end)): F('ending is not a character callback (expect shouted dialogue / "!" punch line) -> end on a character payoff, not a summary')
    if re.match(r'^(jadi|kesimpulannya|intinya|itulah)', end, re.I): F('ending line is a summary -> move the summary one line earlier and end on the callback')
body = ' '.join(L).lower()
if not re.search(r'\b(ukur|uji|coba|bandingkan|tes|percobaan|eksperimen)\w*', body) and not ('sebelum' in body and 'sesudah' in body): F('no on-screen TEST line (ukur/uji/coba/bandingkan, sebelum..sesudah) -> add a visible experiment beat')
if not re.search(r'\b(ternyata|padahal|faktanya|justru|masalahnya)\b', body): W('no twist word (ternyata/padahal/faktanya/justru/masalahnya) -> make the misconception explicit')
if len(re.findall(r'\?', body)) < 1: W('no question line -> add a curiosity beat ("Lho, kok bisa?")')
dur = seg[-1]['e'] + 1.35 if seg else 0
if dur < lo or dur > hi: F(f'planned length {dur:.1f}s outside {lo:.0f}-{hi:.0f}s -> add/remove lines')
if len(L) < 10: W(f'only {len(L)} lines -> fewer than ~14 shots; cuts every <= 6 s keep retention')
for lvl, m in out: print(f'{lvl:4s} {m}')
fails = sum(1 for o in out if o[0] == 'FAIL')
print(f'\nscript lint: {len(L)} lines, planned {dur:.1f}s -> {"PASS" if not fails else f"{fails} FAIL"}'); sys.exit(1 if fails else 0)
