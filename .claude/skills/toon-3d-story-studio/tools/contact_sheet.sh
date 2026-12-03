#!/usr/bin/env bash
# Tile PNGs (numeric order) into one sheet for eyeballing. Usage: tools/contact_sheet.sh <dir> <out.png> [cols=6]
set -euo pipefail; D="$1"; OUT="$2"; C="${3:-6}"
L=$(mktemp); ls "$D"/*.png | sort -V | sed "s/.*/file '&'/" > "$L"; n=$(wc -l < "$L"); R=$(( (n + C - 1) / C ))
ffmpeg -y -v error -f concat -safe 0 -i "$L" -vf "scale=180:320,tile=${C}x${R}:padding=4:color=black" -frames:v 1 "$OUT"; rm "$L"; echo "wrote $OUT ($n tiles)"
