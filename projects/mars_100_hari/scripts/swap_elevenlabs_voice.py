#!/usr/bin/env python3
"""Swap temporary edge-tts voice track with user's ElevenLabs Zephlyn MP3/ZIP without re-rendering 3D video.

Usage:
  python3 projects/mars_100_hari/scripts/swap_elevenlabs_voice.py --input <narasi.mp3_or_zip> \
    --video-in <mars_100_hari_final.mp4> --video-out <mars_100_hari_elevenlabs.mp4>
"""
from __future__ import annotations

import argparse
import subprocess
import tempfile
import wave
import zipfile
from pathlib import Path

import numpy as np

from build_mars_audio import SR, TOTAL_SAMPLES, synth_bgm_and_sfx, write_wav_stereo


def extract_mp3_if_zip(path: Path, tmp_dir: Path) -> Path:
    if zipfile.is_zipfile(path):
        with zipfile.ZipFile(path, "r") as zf:
            for nm in zf.namelist():
                if nm.lower().endswith((".mp3", ".wav", ".m4a", ".mp4")):
                    out = tmp_dir / Path(nm).name
                    out.write_bytes(zf.read(nm))
                    return out
        raise ValueError(f"No audio file found inside {path}")
    return path


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", required=True, help="ElevenLabs MP3/WAV/M4A or .zip/.mp4 renamed wrapper")
    ap.add_argument("--video-in", required=True)
    ap.add_argument("--video-out", required=True)
    args = ap.parse_args()

    with tempfile.TemporaryDirectory() as td:
        tdir = Path(td)
        src_audio = extract_mp3_if_zip(Path(args.input), tdir)
        wav_48k = tdir / "voice_48k.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-nostdin", "-v", "error", "-i", str(src_audio), "-ac", "1", "-ar", str(SR), str(wav_48k)],
            check=True,
        )
        with wave.open(str(wav_48k), "rb") as wf:
            pcm = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0

        voice_track = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
        n = min(TOTAL_SAMPLES, len(pcm))
        voice_track[:n] = pcm[:n]

        win = int(0.08 * SR)
        env = np.convolve(np.abs(voice_track), np.ones(win) / win, mode="same")
        speech_mask = (env > 0.015).astype(np.float32)
        smooth_win = int(0.22 * SR)
        duck = np.convolve(speech_mask, np.ones(smooth_win) / smooth_win, mode="same")
        bgm_gain = 0.26 - 0.16 * np.clip(duck, 0.0, 1.0)

        bgm, sfx = synth_bgm_and_sfx()
        left = voice_track * 0.94 + bgm * bgm_gain * 1.03 + sfx * 0.45
        right = voice_track * 0.94 + bgm * bgm_gain * 0.97 + sfx * 0.45
        pre_wav = tdir / "pre.wav"
        norm_wav = tdir / "norm_15lufs.wav"
        write_wav_stereo(pre_wav, left, right)

        subprocess.run(
            [
                "ffmpeg", "-y", "-nostdin", "-v", "error", "-i", str(pre_wav),
                "-af", "loudnorm=I=-15.0:TP=-1.5:LRA=11.0", "-ar", str(SR), "-ac", "2", str(norm_wav),
            ],
            check=True,
        )
        subprocess.run(
            [
                "ffmpeg", "-y", "-nostdin", "-v", "error",
                "-i", args.video_in, "-i", str(norm_wav),
                "-map", "0:v:0", "-map", "1:a:0",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                "-movflags", "+faststart", "-shortest", args.video_out,
            ],
            check=True,
        )
        print("SWAPPED_OK", args.video_out)


if __name__ == "__main__":
    main()
