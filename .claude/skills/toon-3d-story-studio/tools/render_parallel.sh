#!/usr/bin/env bash
# Render the full episode in N parallel Chromium workers, then encode MP4 (+ audio if given).
# Usage: tools/render_parallel.sh <build> <out.mp4> [audio.wav] [workers=3] [fps=30]
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; B="$1"; OUT="$2"; AUD="${3:-}"; N="${4:-3}"; FPS="${5:-30}"
FR="$B/frames"; rm -rf "$FR"; mkdir -p "$FR"
node "$HERE/render.js" "$B" cues "$B/cues.json"
DUR=$(python3 -c "import json;print(json.load(open('$B/cues.json'))['duration'])")
TOT=$(python3 -c "import math;print(math.ceil($DUR*$FPS))"); CH=$(( (TOT + N - 1) / N ))
echo "duration ${DUR}s -> $TOT frames, $N workers"
pids=(); for ((i=0;i<N;i++)); do a=$((i*CH)); b=$(( a+CH < TOT ? a+CH : TOT )); node "$HERE/render.js" "$B" frames "$FR" $a $b $FPS > "$B/render_$i.log" 2>&1 & pids+=($!); done
for p in "${pids[@]}"; do wait $p || { echo "worker failed, see $B/render_*.log"; exit 1; }; done
CNT=$(ls "$FR" | wc -l); [ "$CNT" -eq "$TOT" ] || { echo "frame count $CNT != $TOT"; exit 1; }
if [ -n "$AUD" ]; then
  ffmpeg -y -v error -framerate $FPS -i "$FR/f_%05d.png" -i "$AUD" -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
else
  ffmpeg -y -v error -framerate $FPS -i "$FR/f_%05d.png" -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -movflags +faststart "$OUT"
fi
echo "wrote $OUT"
