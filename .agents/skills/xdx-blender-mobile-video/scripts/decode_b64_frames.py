#!/usr/bin/env python3
"""Extract every B64BEGIN...B64END image block from a text/log file and save them.

Usage: python3 decode_b64_frames.py <text_or_log_file> <out_dir> [prefix]
Works with a saved tool output, a chat export, or a Claude Code session .jsonl.
"""
import base64, re, sys
from pathlib import Path

src, out = Path(sys.argv[1]), Path(sys.argv[2])
prefix = sys.argv[3] if len(sys.argv) > 3 else "frame"
out.mkdir(parents=True, exist_ok=True)
blocks = re.findall(r"B64BEGIN([A-Za-z0-9+/=]+)B64END", src.read_text(errors="ignore"))
for i, b in enumerate(blocks):
    data = base64.b64decode(b)
    ext = "png" if data[:4] == b"\x89PNG" else "jpg"
    p = out / f"{prefix}_{i:04d}.{ext}"
    p.write_bytes(data)
    print(p, len(data))
print("TOTAL", len(blocks))
