"""Mix the SFX bed (+ optional voice) and loudness-normalise for Shorts.
Usage: python3 mix.py <sfx.wav> <out.wav> [voice.wav]
With voice: SFX ducked under the voice (sidechain), -16 LUFS. Without: SFX only, -18 LUFS."""
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import toolenv
sfx, out = sys.argv[1], sys.argv[2]; voice = sys.argv[3] if len(sys.argv) > 3 else None; FF = toolenv.ffmpeg()
if voice:
    fc = ('[0:a]aresample=48000,asplit=2[v][vk];[1:a]aresample=48000,volume=0.55[s];'
          '[s][vk]sidechaincompress=threshold=0.04:ratio=6:attack=15:release=250[sd];'
          '[v][sd]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11')
    subprocess.run([FF, '-y', '-v', 'error', '-i', voice, '-i', sfx, '-filter_complex', fc, '-ar', '48000', out], check=True)
else:
    subprocess.run([FF, '-y', '-v', 'error', '-i', sfx, '-af', 'loudnorm=I=-18:TP=-1.5:LRA=11', '-ar', '48000', out], check=True)
print('wrote', out)
