"""Turn word timings (tools/timing.py -> words.json) into seg.json with per-word times (real voice sync).
Usage: python3 seg_from_words.py script.txt words.json seg.json
Each non-empty, non-# script line = one segment; words are matched in order by count."""
import json, sys
lines = [l.strip() for l in open(sys.argv[1], encoding='utf-8') if l.strip() and not l.strip().startswith('#')]
W = json.load(open(sys.argv[2]))
seg, k = [], 0
for l in lines:
    n = len(l.split()); ws = W[k:k + n]
    if not ws: break
    seg.append({"s": round(ws[0]["s"], 3), "e": round(ws[-1]["e"], 3), "text": l, "words": [{"s": round(w["s"], 3), "e": round(w["e"], 3)} for w in ws]}); k += n
if k != len(W): print(f"WARNING: script has {sum(len(l.split()) for l in lines)} words, ASR has {len(W)} - check words.json and fix with --fix")
json.dump(seg, open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(len(seg), 'segments ->', sys.argv[3])
