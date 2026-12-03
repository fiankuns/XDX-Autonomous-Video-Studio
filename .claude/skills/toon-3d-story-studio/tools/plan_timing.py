"""Planned narration timing (no voice yet) -> seg.json. Calibrated on Indonesian narration (~2.6 words/s).
Usage: python3 plan_timing.py script.txt seg.json
When a real voice exists, replace with: timing.py voice.mp3 script.txt -> seg_from_words.py -> seg.json.
Shots are anchored to [segment, fraction], so swapping planned -> real timing needs NO shot edits."""
import json, sys

WPS_DUR, COMMA, QUESTION, ELLIPSIS, GAP, START = 0.385, 0.15, 0.10, 0.25, 0.32, 0.10

def read_lines(path):
    return [l.strip() for l in open(path, encoding='utf-8') if l.strip() and not l.strip().startswith('#')]

def plan(lines):
    seg, t = [], START
    for l in lines:
        d = len(l.split()) * WPS_DUR + l.count(',') * COMMA + l.count('?') * QUESTION + (ELLIPSIS if l.endswith('...') else 0)
        seg.append({"s": round(t, 2), "e": round(t + d, 2), "text": l}); t += d + GAP
    return seg

if __name__ == '__main__':
    seg = plan(read_lines(sys.argv[1]))
    json.dump(seg, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f"{len(seg)} segments, narration ends {seg[-1]['e']:.2f}s -> {sys.argv[2]}")
