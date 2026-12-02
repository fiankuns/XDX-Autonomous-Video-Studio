#!/usr/bin/env bash
# Upscale an on-device 356x633 render to 1080x1920 (Lanczos + light unsharp). Works for images and videos.
set -euo pipefail
in="$1"; out="$2"
ffmpeg -v error -y -i "$in" -vf "scale=1080:1920:flags=lanczos,unsharp=5:5:0.6:5:5:0.0" -q:v 2 "$out"
echo "OK $out"
