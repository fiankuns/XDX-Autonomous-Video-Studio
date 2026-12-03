#!/usr/bin/env bash
# Mix SFX bed (+ optional voice) and loudness-normalise for Shorts.
# Usage: tools/mix.sh <sfx.wav> <out.wav> [voice.wav]
#   with voice: voice -16 LUFS target, SFX ducked under the voice (sidechain) ; without: -18 LUFS SFX-only
set -euo pipefail; SFX="$1"; OUT="$2"; VOICE="${3:-}"
if [ -n "$VOICE" ]; then
  ffmpeg -y -v error -i "$VOICE" -i "$SFX" -filter_complex \
   "[0:a]aresample=48000,asplit=2[v][vk];[1:a]aresample=48000,volume=0.55[s];[s][vk]sidechaincompress=threshold=0.04:ratio=6:attack=15:release=250[sd];[v][sd]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11" -ar 48000 "$OUT"
else
  ffmpeg -y -v error -i "$SFX" -af "loudnorm=I=-18:TP=-1.5:LRA=11" -ar 48000 "$OUT"
fi
echo "wrote $OUT"
