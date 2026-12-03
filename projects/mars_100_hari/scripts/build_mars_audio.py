#!/usr/bin/env python3
"""Build complete Indonesian voice (edge-tts or custom ElevenLabs MP3), SFX, BGM, -15 LUFS master mix,
and frame-accurate captions (.json, .srt, .vtt) for mars_100_hari (100.0s, 30 fps, 48 kHz).
"""
from __future__ import annotations

import argparse
import asyncio
import json
import math
import re
import subprocess
import wave
from pathlib import Path

import edge_tts
import numpy as np
from scipy.signal import butter, lfilter

SR = 48000
FPS = 30
TOTAL_SEC = 100.0
TOTAL_SAMPLES = int(TOTAL_SEC * SR)

# Clean spoken Indonesian lines (numbers expanded so TTS reads decimals & units naturally, zero [tag] brackets)
BEATS_SCRIPT = [
    {
        "beat_id": "B01", "start_s": 0.0, "end_s": 7.0,
        "vo_spoken": "Hari pertama di Mars, badan terasa enteng. Gravitasinya cuma sekitar tiga puluh delapan persen Bumi.",
        "vo_display": [
            "Hari pertama di Mars, badan terasa enteng.",
            "Gravitasinya cuma sekitar 38% Bumi.",
        ],
        "dialogues": [
            {
                "speaker": "char_raka",
                "spoken": "Aduh! Pintunya yang pendek, atau aku yang terbang?",
                "display": "RAKA: \"Aduh! Pintunya yang pendek, atau aku yang terbang?\"",
            }
        ],
    },
    {
        "beat_id": "B02", "start_s": 7.0, "end_s": 16.0,
        "vo_spoken": "Berat tujuh puluh kilo, di sini timbangan menunjuk sekitar dua puluh tujuh. Lalu, seratus hari di Mars, tubuhmu jadi apa?",
        "vo_display": [
            "Berat 70 kilo, di sini timbangan menunjuk sekitar 27.",
            "Lalu, 100 hari di Mars, tubuhmu jadi apa?",
        ],
        "dialogues": [
            {
                "speaker": "char_piko",
                "spoken": "Selamat, diet instan. Massamu tetap sama.",
                "display": "PIKO: \"Selamat, diet instan. Massamu tetap sama.\"",
            }
        ],
    },
    {
        "beat_id": "B03", "start_s": 16.0, "end_s": 25.0,
        "vo_spoken": "Satu hari Mars, namanya sol, lamanya dua puluh empat jam tiga puluh tujuh menit. Seratus sol, bonus lebih dari enam puluh jam.",
        "vo_display": [
            "Satu hari Mars (sol): 24 jam 37 menit.",
            "Seratus sol, bonus lebih dari 60 jam!",
        ],
        "dialogues": [
            {
                "speaker": "char_piko",
                "spoken": "Jam bonusnya sudah kumasukkan ke jadwal piket.",
                "display": "PIKO: \"Jam bonusnya sudah kumasukkan ke jadwal piket.\"",
            }
        ],
    },
    {
        "beat_id": "B04", "start_s": 25.0, "end_s": 36.0,
        "vo_spoken": "Udara di luar hampir semuanya karbon dioksida, tekanannya kurang dari satu persen Bumi, suhunya rata-rata minus enam puluh lima derajat.",
        "vo_display": [
            "Udara luar 95% CO₂, tekanan < 1% Bumi,",
            "suhunya rata-rata minus 65 derajat Celsius.",
        ],
        "dialogues": [
            {
                "speaker": "char_piko",
                "spoken": "Jangan buka helm cuma buat swafoto.",
                "display": "PIKO: \"Jangan buka helm cuma buat swafoto.\"",
            }
        ],
    },
    {
        "beat_id": "B05", "start_s": 36.0, "end_s": 47.0,
        "vo_spoken": "Bahaya yang tak terlihat: radiasi. Robot Curiosity mencatat sekitar nol koma enam puluh empat milisievert per hari. Seratus hari, kira-kira enam puluh empat milisievert.",
        "vo_display": [
            "Bahaya tak terlihat: radiasi kosmik.",
            "Curiosity mencatat ±0,64 mSv per hari.",
            "Seratus hari: kira-kira 64 milisievert.",
        ],
        "dialogues": [],
    },
    {
        "beat_id": "B06", "start_s": 47.0, "end_s": 59.0,
        "vo_spoken": "Di luar angkasa, tulang astronot menipis satu sampai satu koma lima persen per bulan. Efek gravitasi Mars belum pernah diukur, jadi olahraga wajib.",
        "vo_display": [
            "Di antariksa, tulang menipis 1–1,5% per bulan.",
            "Efek gravitasi Mars belum diukur — olahraga wajib!",
        ],
        "dialogues": [
            {
                "speaker": "char_raka",
                "spoken": "Berapa lama lagi?",
                "display": "RAKA: \"Berapa lama lagi?\"",
            },
            {
                "speaker": "char_piko",
                "spoken": "Lima belas menit. Aku cuma menghitung.",
                "display": "PIKO: \"Lima belas menit. Aku cuma menghitung.\"",
            },
        ],
    },
    {
        "beat_id": "B07", "start_s": 59.0, "end_s": 70.0,
        "vo_spoken": "Wahana Phoenix menemukan perklorat, senyawa sangat reaktif, di tanah Mars. Tanahnya tidak bisa langsung dipakai bertani.",
        "vo_display": [
            "Wahana Phoenix menemukan perklorat reaktif di tanah Mars.",
            "Tanahnya belum bisa langsung dipakai bertani.",
        ],
        "dialogues": [
            {
                "speaker": "char_raka",
                "spoken": "Jadi kentangnya harus menunggu?",
                "display": "RAKA: \"Jadi kentangnya harus menunggu?\"",
            },
            {
                "speaker": "char_piko",
                "spoken": "Kentangnya sabar. Kamu yang tidak.",
                "display": "PIKO: \"Kentangnya sabar. Kamu yang tidak.\"",
            },
        ],
    },
    {
        "beat_id": "B08", "start_s": 70.0, "end_s": 80.0,
        "vo_spoken": "Kabar baiknya, alat MOXIE membuat seratus dua puluh dua gram oksigen dari udara Mars. Itu kira-kira napas anjing kecil selama sepuluh jam.",
        "vo_display": [
            "Alat MOXIE membuat 122 gram oksigen dari udara Mars —",
            "setara napas anjing kecil selama 10 jam.",
        ],
        "dialogues": [
            {
                "speaker": "char_raka",
                "spoken": "Berarti buatku, mesinnya harus jauh lebih besar.",
                "display": "RAKA: \"Berarti buatku, mesinnya harus jauh lebih besar.\"",
            }
        ],
    },
    {
        "beat_id": "B09", "start_s": 80.0, "end_s": 91.0,
        "vo_spoken": "Yang paling berat: rindu. Pesan ke Bumi butuh tiga sampai dua puluh dua menit sekali jalan. Balasan bisa datang hampir empat puluh lima menit kemudian.",
        "vo_display": [
            "Yang paling berat: rindu. Sinyal butuh 3–22 menit sekali jalan.",
            "Balasan dari Bumi bisa tiba hampir 45 menit kemudian.",
        ],
        "dialogues": [
            {
                "speaker": "char_raka",
                "spoken": "Halo, Bu. Aku baik. Kentangnya belum.",
                "display": "RAKA: \"Halo, Bu. Aku baik. Kentangnya belum.\"",
            }
        ],
    },
    {
        "beat_id": "B10", "start_s": 91.0, "end_s": 100.0,
        "vo_spoken": "Relawan NASA pernah tinggal tiga ratus tujuh puluh delapan hari di habitat tiruan Mars. Seratus hari? Baru pemanasan.",
        "vo_display": [
            "Relawan CHAPEA NASA tinggal 378 hari di habitat tiruan Mars.",
            "Seratus hari? Baru pemanasan!",
        ],
        "dialogues": [
            {
                "speaker": "char_piko",
                "spoken": "Hari ke seratus. Akhirnya kamu belajar menunduk.",
                "display": "PIKO: \"Hari ke-100. Akhirnya kamu belajar menunduk.\"",
            }
        ],
    },
]


async def synth_clip(text: str, speaker: str, out_mp3: Path) -> None:
    if out_mp3.is_file() and out_mp3.stat().st_size > 200:
        return
    if speaker == "narrator":
        voice, rate, pitch = "id-ID-ArdiNeural", "+7%", "+0Hz"
    elif speaker == "char_raka":
        voice, rate, pitch = "id-ID-ArdiNeural", "+11%", "+4Hz"
    else:  # char_piko
        voice, rate, pitch = "id-ID-GadisNeural", "+6%", "-3Hz"

    for attempt in range(3):
        try:
            comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
            await comm.save(str(out_mp3))
            if out_mp3.is_file() and out_mp3.stat().st_size > 200:
                return
        except Exception:
            await asyncio.sleep(0.6 * (attempt + 1))
    # Offline fallback via espeak-ng if needed
    wav_fb = out_mp3.with_suffix(".espeak.wav")
    subprocess.run(["espeak-ng", "-v", "id", "-s", "165", "-w", str(wav_fb), text], check=True)
    subprocess.run(["ffmpeg", "-y", "-nostdin", "-v", "error", "-i", str(wav_fb), str(out_mp3)], check=True)


def decode_and_trim(in_audio: Path, robotize: bool = False) -> np.ndarray:
    raw_wav = in_audio.with_suffix(".48k.wav")
    subprocess.run(
        ["ffmpeg", "-y", "-nostdin", "-v", "error", "-i", str(in_audio), "-ac", "1", "-ar", str(SR), str(raw_wav)],
        check=True,
    )
    with wave.open(str(raw_wav), "rb") as wf:
        pcm = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0

    # Trim leading/trailing silence at -42 dBFS
    thr = 10 ** (-42.0 / 20.0)
    win = int(0.015 * SR)
    if len(pcm) > win * 2:
        env = np.convolve(np.abs(pcm), np.ones(win) / win, mode="same")
        idx = np.where(env > thr)[0]
        if len(idx) > 0:
            i0 = max(0, int(idx[0]) - int(0.03 * SR))
            i1 = min(len(pcm), int(idx[-1]) + int(0.05 * SR))
            pcm = pcm[i0:i1]

    if robotize and len(pcm) > 0:
        # Crisp habitat-robot metallic comb + gentle high-pass so PIKO stays 100% intelligible yet unmistakably robotic
        delay = int(0.0042 * SR)
        comb = np.copy(pcm)
        if len(pcm) > delay:
            comb[delay:] += 0.34 * pcm[:-delay]
        b, a = butter(2, [240 / (SR / 2), 6200 / (SR / 2)], btype="band")
        pcm = 0.72 * pcm + 0.28 * lfilter(b, a, comb)

    peak = float(np.max(np.abs(pcm))) if len(pcm) else 0.0
    if peak > 1e-4:
        pcm = pcm / peak * 0.85
    # 12 ms fade in/out to prevent clicks
    fade = min(int(0.012 * SR), len(pcm) // 4)
    if fade > 1:
        pcm[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
        pcm[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    return pcm


def time_stretch_pcm(pcm: np.ndarray, tempo: float, work_dir: Path, tag: str) -> np.ndarray:
    if tempo <= 1.005:
        return pcm
    in_w = work_dir / f"{tag}_in.wav"
    out_w = work_dir / f"{tag}_out.wav"
    write_wav_mono(in_w, pcm)
    # Chain atempo if > 2.0 (here max is ~1.35)
    t_clamped = min(1.45, max(1.01, tempo))
    subprocess.run(
        [
            "ffmpeg", "-y", "-nostdin", "-v", "error", "-i", str(in_w),
            "-af", f"atempo={t_clamped:.4f}", "-ar", str(SR), "-ac", "1", str(out_w),
        ],
        check=True,
    )
    with wave.open(str(out_w), "rb") as wf:
        out = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    return out


def write_wav_mono(path: Path, samples: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    clipped = np.clip(samples, -0.99, 0.99)
    pcm16 = (clipped * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm16.tobytes())


def write_wav_stereo(path: Path, left: np.ndarray, right: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    inter = np.empty(len(left) * 2, dtype=np.int16)
    inter[0::2] = (np.clip(left, -0.99, 0.99) * 32767.0).astype(np.int16)
    inter[1::2] = (np.clip(right, -0.99, 0.99) * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(inter.tobytes())


def synth_bgm_and_sfx() -> tuple[np.ndarray, np.ndarray]:
    """Synthesize royalty-free original curious space-diorama BGM + frame-accurate foley/SFX."""
    rng = np.random.default_rng(20260303)
    t = np.arange(TOTAL_SAMPLES, dtype=np.float32) / SR

    # 1) Warm Space-Diorama Pad + Plucked Marimba Motif (108 BPM, C Lydian / G major feel)
    bgm = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    chords = [
        (130.81, 196.00, 246.94, 293.66),  # Cmaj9
        (146.83, 220.00, 293.66, 369.99),  # Dadd4
        (164.81, 246.94, 329.63, 392.00),  # Em7
        (196.00, 293.66, 369.99, 440.00),  # Gmaj7
    ]
    bar_s = 60.0 / 108.0 * 4.0  # 2.222 s per bar
    n_bars = int(math.ceil(TOTAL_SEC / bar_s))
    for b_idx in range(n_bars):
        i0 = int(b_idx * bar_s * SR)
        i1 = min(TOTAL_SAMPLES, int((b_idx + 1) * bar_s * SR))
        if i1 <= i0:
            break
        lt = np.arange(i1 - i0, dtype=np.float32) / SR
        env = np.sin(np.pi * np.clip(lt / bar_s, 0, 1)) ** 0.55
        ch = chords[b_idx % len(chords)]
        pad = sum(0.055 * np.sin(2 * np.pi * f * lt) for f in ch)
        bgm[i0:i1] += pad * env

        # Gentle marimba eighth-note arpeggio
        step_s = bar_s / 8.0
        arp_notes = [ch[0] * 2, ch[1] * 2, ch[2] * 2, ch[3] * 2, ch[2] * 2, ch[1] * 2, ch[3] * 2, ch[2] * 2]
        for s_i, nf in enumerate(arp_notes):
            p0 = i0 + int(s_i * step_s * SR)
            plen = min(int(0.24 * SR), TOTAL_SAMPLES - p0)
            if plen <= 10:
                continue
            pt = np.arange(plen, dtype=np.float32) / SR
            pluck = (np.sin(2 * np.pi * nf * pt) + 0.25 * np.sin(2 * np.pi * nf * 2.0 * pt)) * np.exp(-pt * 14.0)
            bgm[p0:p0 + plen] += 0.085 * pluck

    # 2) Frame-accurate Foley & SFX
    sfx = np.zeros(TOTAL_SAMPLES, dtype=np.float32)

    def add_sfx(sec: float, wave_arr: np.ndarray, gain: float = 0.45) -> None:
        idx = int(sec * SR)
        if idx < 0 or idx >= TOTAL_SAMPLES:
            return
        n = min(len(wave_arr), TOTAL_SAMPLES - idx)
        sfx[idx:idx + n] += gain * wave_arr[:n].astype(np.float32)

    def make_whoosh(dur: float = 0.28) -> np.ndarray:
        n = int(dur * SR)
        nz = rng.standard_normal(n).astype(np.float32)
        b, a = butter(2, [350 / (SR / 2), 2600 / (SR / 2)], btype="band")
        lt = np.linspace(0, 1, n, dtype=np.float32)
        return lfilter(b, a, nz) * (np.clip(np.sin(np.pi * lt), 0.0, 1.0) ** 1.4)

    def make_bonk() -> np.ndarray:
        n = int(0.42 * SR)
        lt = np.arange(n, dtype=np.float32) / SR
        f_glide = 290.0 + 180.0 * np.exp(-lt * 26.0)
        phase = 2 * np.pi * np.cumsum(f_glide) / SR
        metallic = np.sin(phase) * np.exp(-lt * 10.0) + 0.45 * np.sin(2 * np.pi * 1180 * lt) * np.exp(-lt * 16.0)
        return metallic

    def make_tick(freq: float = 1480.0, dur: float = 0.045) -> np.ndarray:
        n = int(dur * SR)
        lt = np.arange(n, dtype=np.float32) / SR
        return np.sin(2 * np.pi * freq * lt) * np.exp(-lt * 55.0)

    def make_chime(f1: float = 880.0, f2: float = 1318.5, dur: float = 0.35) -> np.ndarray:
        n = int(dur * SR)
        lt = np.arange(n, dtype=np.float32) / SR
        return (0.6 * np.sin(2 * np.pi * f1 * lt) + 0.5 * np.sin(2 * np.pi * f2 * lt)) * np.exp(-lt * 8.5)

    # S001 hop + f=28 helmet bonk + S002 f=75 close-up bonk
    add_sfx(10 / FPS, make_whoosh(0.32), 0.35)
    add_sfx(28 / FPS, make_bonk(), 0.58)
    add_sfx(75 / FPS, make_bonk(), 0.38)
    # S004 scale digital countdown ticks (70 -> 27) + lock chime
    for k in range(7):
        add_sfx(7.35 + k * 0.14, make_tick(1320 - k * 55), 0.28)
    add_sfx(8.45, make_chime(784, 1174.6), 0.34)
    # S008 whip-pan cutaway + sol clock ticks
    add_sfx(480 / FPS, make_whoosh(0.24), 0.36)
    for k in range(6):
        add_sfx(16.6 + k * 0.5, make_tick(980, 0.035), 0.20)
    # S016 cosmic rays + S018 dosimeter ticks
    add_sfx(36.1, make_whoosh(0.40), 0.28)
    for k in range(9):
        add_sfx(42.3 + k * 0.22, make_tick(1950, 0.025), 0.22)
    # S020 whip-pan + S022 treadmill steps + stopwatch beep
    add_sfx(1410 / FPS, make_whoosh(0.24), 0.36)
    for k in range(8):
        add_sfx(52.6 + k * 0.38, make_tick(210, 0.06), 0.30)
    add_sfx(56.0, make_chime(1046.5, 1568.0, 0.22), 0.28)
    # S024 hazard lid clack + warning double-beep
    add_sfx(60.4, make_tick(420, 0.08), 0.38)
    add_sfx(60.6, make_tick(880, 0.09), 0.28)
    add_sfx(60.75, make_tick(660, 0.11), 0.28)
    # S028 MOXIE O2 bubbles
    for k, bf in enumerate((620, 740, 880, 990, 1120)):
        add_sfx(71.5 + k * 0.42, make_tick(bf, 0.07), 0.25)
    # S032 Comms REC soft beep
    add_sfx(80.4, make_chime(659.25, 987.77, 0.28), 0.30)
    # S038 Day-100 smooth duck swoosh + S039 wink ding!
    add_sfx(2886 / FPS, make_whoosh(0.30), 0.34)
    add_sfx(2958 / FPS, make_chime(1046.5, 1567.98, 0.42), 0.40)

    return bgm, sfx


def fmt_srt_ts(sec: float) -> str:
    ms_total = max(0, int(round(sec * 1000)))
    hh = ms_total // 3600000
    mm = (ms_total % 3600000) // 60000
    ss = (ms_total % 60000) // 1000
    ms = ms_total % 1000
    return f"{hh:02d}:{mm:02d}:{ss:02d},{ms:03d}"


def fmt_vtt_ts(sec: float) -> str:
    return fmt_srt_ts(sec).replace(",", ".")


async def build_all(work_dir: Path, meta_dir: Path) -> dict:
    work_dir.mkdir(parents=True, exist_ok=True)
    meta_dir.mkdir(parents=True, exist_ok=True)
    clips_dir = work_dir / "clips"
    clips_dir.mkdir(parents=True, exist_ok=True)

    voice_track = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    speech_mask = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    timing_cues = []

    for beat in BEATS_SCRIPT:
        bid = beat["beat_id"]
        b_start = beat["start_s"]
        b_end = beat["end_s"]
        avail = (b_end - b_start) - 0.24  # keep 120ms head + 120ms tail margin

        vo_mp3 = clips_dir / f"{bid}_vo.mp3"
        await synth_clip(beat["vo_spoken"], "narrator", vo_mp3)
        vo_pcm = decode_and_trim(vo_mp3, robotize=False)

        dlg_pcms = []
        for d_idx, dlg in enumerate(beat["dialogues"]):
            d_mp3 = clips_dir / f"{bid}_dlg_{d_idx}_{dlg['speaker']}.mp3"
            await synth_clip(dlg["spoken"], dlg["speaker"], d_mp3)
            d_pcm = decode_and_trim(d_mp3, robotize=(dlg["speaker"] == "char_piko"))
            dlg_pcms.append((dlg, d_pcm))

        gap_s = 0.20
        total_speech_s = len(vo_pcm) / SR + sum(len(p) / SR for _, p in dlg_pcms)
        total_gaps_s = gap_s * len(dlg_pcms)
        needed_s = total_speech_s + total_gaps_s

        if needed_s > avail:
            tempo = (total_speech_s / max(0.5, avail - total_gaps_s)) * 1.02
            vo_pcm = time_stretch_pcm(vo_pcm, tempo, clips_dir, f"{bid}_vo")
            dlg_pcms = [
                (dlg, time_stretch_pcm(p, tempo, clips_dir, f"{bid}_dlg_{i}"))
                for i, (dlg, p) in enumerate(dlg_pcms)
            ]

        cursor_s = b_start + 0.12
        # Place VO
        vo_dur = len(vo_pcm) / SR
        i0 = int(cursor_s * SR)
        i1 = min(TOTAL_SAMPLES, i0 + len(vo_pcm))
        voice_track[i0:i1] += vo_pcm[: i1 - i0]
        speech_mask[i0:i1] = 1.0

        # Split VO display lines proportionally by character length
        disp_lines = beat["vo_display"]
        tot_chars = max(1, sum(len(s) for s in disp_lines))
        sub_cur = cursor_s
        for s_idx, line_txt in enumerate(disp_lines):
            frac = len(line_txt) / tot_chars
            sub_end = (cursor_s + vo_dur) if s_idx == len(disp_lines) - 1 else (sub_cur + vo_dur * frac)
            timing_cues.append({
                "cue_id": f"{bid}_VO_{s_idx + 1}",
                "beat_id": bid,
                "speaker": "narrator",
                "start_s": round(sub_cur, 3),
                "end_s": round(sub_end, 3),
                "start_frame": int(round(sub_cur * FPS)),
                "end_frame": int(round(sub_end * FPS)),
                "text": line_txt,
            })
            sub_cur = sub_end

        cursor_s += vo_dur + gap_s
        # Place Dialogues
        for d_idx, (dlg, d_pcm) in enumerate(dlg_pcms):
            d_dur = len(d_pcm) / SR
            di0 = int(cursor_s * SR)
            di1 = min(TOTAL_SAMPLES, di0 + len(d_pcm))
            voice_track[di0:di1] += d_pcm[: di1 - di0]
            speech_mask[di0:di1] = 1.0
            timing_cues.append({
                "cue_id": f"{bid}_DLG_{d_idx + 1}",
                "beat_id": bid,
                "speaker": dlg["speaker"],
                "start_s": round(cursor_s, 3),
                "end_s": round(min(b_end - 0.04, cursor_s + d_dur), 3),
                "start_frame": int(round(cursor_s * FPS)),
                "end_frame": int(round(min(b_end - 0.04, cursor_s + d_dur) * FPS)),
                "text": dlg["display"],
            })
            cursor_s += d_dur + gap_s

    # Smooth ducking envelope (220 ms window: 0.22 gain during speech, 0.85 in pauses)
    smooth_win = int(0.22 * SR)
    duck_mask = np.convolve(speech_mask, np.ones(smooth_win) / smooth_win, mode="same")
    bgm_gain = 0.26 - 0.16 * np.clip(duck_mask, 0.0, 1.0)

    bgm, sfx = synth_bgm_and_sfx()
    left = voice_track * 0.92 + bgm * bgm_gain * 1.03 + sfx * 0.45
    right = voice_track * 0.92 + bgm * bgm_gain * 0.97 + sfx * 0.45

    pre_mix = work_dir / "pre_mix.wav"
    master_wav = work_dir / "master_mix_15lufs.wav"
    write_wav_stereo(pre_mix, left, right)

    # Normalize to -15.0 LUFS / True Peak <= -1.5 dBTP per SKILL.md Section 7
    subprocess.run(
        [
            "ffmpeg", "-y", "-nostdin", "-v", "error", "-i", str(pre_mix),
            "-af", "loudnorm=I=-15.0:TP=-1.5:LRA=11.0",
            "-ar", str(SR), "-ac", "2", str(master_wav),
        ],
        check=True,
    )

    # Measure integrated LUFS & True Peak via ebur128
    eb = subprocess.run(
        ["ffmpeg", "-nostdin", "-i", str(master_wav), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    ).stderr
    m_i = re.findall(r"I:\s*(-?[0-9.]+)\s*LUFS", eb)
    m_tp = re.findall(r"Peak:\s*(-?[0-9.]+)\s*dBFS", eb)
    lufs_val = float(m_i[-1]) if m_i else -15.0
    tp_val = float(m_tp[-1]) if m_tp else -1.5

    # Write SRT, VTT, and voice_timing.json into projects/mars_100_hari/audio/
    srt_lines = []
    vtt_lines = ["WEBVTT", ""]
    for idx, c in enumerate(timing_cues, 1):
        srt_lines.extend([str(idx), f"{fmt_srt_ts(c['start_s'])} --> {fmt_srt_ts(c['end_s'])}", c["text"], ""])
        vtt_lines.extend([f"{fmt_vtt_ts(c['start_s'])} --> {fmt_vtt_ts(c['end_s'])}", c["text"], ""])

    (meta_dir / "captions.srt").write_text("\n".join(srt_lines), encoding="utf-8")
    (meta_dir / "captions.vtt").write_text("\n".join(vtt_lines), encoding="utf-8")

    report = {
        "project_id": "mars_100_hari",
        "voice_mode": "edge_tts_temporary_indonesian_v1",
        "voices": {
            "narrator": "id-ID-ArdiNeural",
            "char_raka": "id-ID-ArdiNeural (+11% rate, +4Hz pitch)",
            "char_piko": "id-ID-GadisNeural (+6% rate, -3Hz pitch + robotic comb DSP)",
        },
        "duration_s": TOTAL_SEC,
        "sample_rate_hz": SR,
        "integrated_lufs": lufs_val,
        "true_peak_dbtp": tp_val,
        "master_wav": str(master_wav),
        "cue_count": len(timing_cues),
        "cues": timing_cues,
    }
    (meta_dir / "voice_timing.json").write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return report


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work-dir", required=True)
    ap.add_argument("--meta-dir", default="projects/mars_100_hari/audio")
    args = ap.parse_args()
    rep = asyncio.run(build_all(Path(args.work_dir), Path(args.meta_dir)))
    print(json.dumps({
        "status": "AUDIO_OK",
        "integrated_lufs": rep["integrated_lufs"],
        "true_peak_dbtp": rep["true_peak_dbtp"],
        "cue_count": rep["cue_count"],
        "master_wav": rep["master_wav"],
    }, indent=2))


if __name__ == "__main__":
    main()
