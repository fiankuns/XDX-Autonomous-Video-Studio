#!/usr/bin/env python3
"""Assemble all 39 rendered shots of mars_100_hari onto the exact 3000-frame (100.0s @ 30fps)
1080x1920 master timeline with whip-pan/cross-dissolve handle transitions, vertical-safe wrapped
Indonesian captions (Narrator / RAKA / PIKO), -15 LUFS 48kHz audio mux, and full Visual QC.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
import textwrap
from pathlib import Path

import cv2 as cv
import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path.cwd()))
from engines.ffmpeg_engine import FFmpegEngine  # noqa: E402
from intelligence.visual_qc_engine import VisualQualityControlEngine  # noqa: E402

W, H, FPS, TOTAL_FRAMES = 1080, 1920, 30, 3000

FONT_BOLD_PATH = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_MAIN = ImageFont.truetype(FONT_BOLD_PATH, 36)
FONT_BADGE = ImageFont.truetype(FONT_BOLD_PATH, 24)


def read_all_frames(mp4_path: Path) -> list[np.ndarray]:
    cap = cv.VideoCapture(str(mp4_path))
    frames: list[np.ndarray] = []
    while True:
        ok, fr = cap.read()
        if not ok or fr is None:
            break
        if fr.shape[1] != W or fr.shape[0] != H:
            fr = cv.resize(fr, (W, H), interpolation=cv.INTER_LANCZOS4)
        frames.append(fr)
    cap.release()
    if not frames:
        raise RuntimeError(f"Zero frames decoded from {mp4_path}")
    return frames


def whip_pan_blend(fr_a: np.ndarray, fr_b: np.ndarray, alpha: float) -> np.ndarray:
    """Horizontal directional whip-pan transition between frame A and frame B."""
    shift = int(round(alpha * W))
    canvas = np.empty_like(fr_a)
    if shift == 0:
        return fr_a.copy()
    if shift >= W:
        return fr_b.copy()
    canvas[:, : W - shift] = fr_a[:, shift:]
    canvas[:, W - shift :] = fr_b[:, :shift]
    # Directional motion blur proportional to mid-transition velocity
    blur_k = int(round(36 * np.sin(np.pi * alpha)))
    if blur_k >= 3:
        if blur_k % 2 == 0:
            blur_k += 1
        kernel = np.zeros((1, blur_k), dtype=np.float32)
        kernel[0, :] = 1.0 / blur_k
        canvas = cv.filter2D(canvas, -1, kernel)
    return canvas


def render_caption_overlay(cue: dict, local_f: int, cue_len: int) -> tuple[np.ndarray, np.ndarray, int, int]:
    """Pre-render RGBA caption card in safe vertical zone y=[1490..1760] with clean wrapping."""
    speaker = cue["speaker"]
    raw_text = cue["text"]
    # Strip RAKA: / PIKO: prefix if present since we render a crisp speaker badge pill!
    for pref in ('RAKA: "', 'PIKO: "'):
        if raw_text.startswith(pref) and raw_text.endswith('"'):
            raw_text = raw_text[len(pref) : -1]

    wrapped = textwrap.wrap(raw_text, width=31) or [raw_text]
    wrapped = wrapped[:3]

    if speaker == "char_raka":
        border_col = (242, 140, 56, 255)
        badge_bg = (242, 140, 56, 255)
        badge_fg = (20, 24, 30, 255)
        badge_txt = "RAKA"
        text_col = (255, 247, 237, 255)
    elif speaker == "char_piko":
        border_col = (43, 179, 163, 255)
        badge_bg = (43, 179, 163, 255)
        badge_fg = (12, 20, 24, 255)
        badge_txt = "PIKO-01"
        text_col = (224, 255, 250, 255)
    else:
        border_col = (255, 209, 102, 235)
        badge_bg = None
        badge_fg = None
        badge_txt = None
        text_col = (248, 250, 252, 255)

    card_w, card_h = 948, 56 + 48 * len(wrapped) + (26 if badge_txt else 0)
    img = Image.new("RGBA", (card_w, card_h + 24), (0, 0, 0, 0))
    drw = ImageDraw.Draw(img)

    box_y = 20 if badge_txt else 4
    drw.rounded_rectangle(
        [4, box_y, card_w - 4, box_y + card_h - 8],
        radius=24,
        fill=(12, 19, 28, 226),
        outline=border_col,
        width=3,
    )
    if badge_txt:
        bw = 148 if badge_txt == "PIKO-01" else 116
        bx0 = (card_w - bw) // 2
        drw.rounded_rectangle([bx0, 2, bx0 + bw, 38], radius=14, fill=badge_bg)
        drw.text((card_w // 2, 20), badge_txt, font=FONT_BADGE, fill=badge_fg, anchor="mm")

    ty0 = box_y + (46 if badge_txt else 34)
    for idx, ln in enumerate(wrapped):
        drw.text((card_w // 2, ty0 + idx * 48), ln, font=FONT_MAIN, fill=text_col, anchor="mm")

    # Gentle fade in/out over 3 frames
    fade = 1.0
    if local_f < 3:
        fade = (local_f + 1) / 4.0
    elif cue_len - 1 - local_f < 3:
        fade = (cue_len - local_f) / 4.0

    arr = np.array(img, dtype=np.uint8)
    bgr = arr[:, :, [2, 1, 0]]
    alpha = (arr[:, :, 3].astype(np.float32) / 255.0) * fade
    x0 = (W - card_w) // 2
    y0 = 1500
    return bgr, alpha, x0, y0


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work-dir", required=True)
    ap.add_argument("--out-mp4", required=True)
    ap.add_argument("--sheet-out", required=True)
    args = ap.parse_args()

    repo_dir = Path.cwd()
    work_dir = Path(args.work_dir)
    shots_dir = work_dir / "shots"
    audio_wav = work_dir / "audio/master_mix_15lufs.wav"
    srt_path = repo_dir / "projects/mars_100_hari/audio/captions.srt"
    timing_json = json.loads((repo_dir / "projects/mars_100_hari/audio/voice_timing.json").read_text(encoding="utf-8"))
    sb = json.loads((repo_dir / "projects/mars_100_hari/package/storyboard.json").read_text(encoding="utf-8"))

    shots = sb["shots"]
    for s in shots:
        mp4 = shots_dir / f"{s['shot_id']}.mp4"
        if not mp4.is_file():
            raise FileNotFoundError(f"Missing rendered shot clip: {mp4}")

    # Index caption cues by frame
    frame_to_cue: dict[int, tuple[dict, int, int]] = {}
    for c in timing_json["cues"]:
        f0 = max(0, int(c["start_frame"]))
        f1 = min(TOTAL_FRAMES, int(c["end_frame"]))
        clen = max(1, f1 - f0)
        for fr in range(f0, f1):
            frame_to_cue[fr] = (c, fr - f0, clen)

    out_mp4 = Path(args.out_mp4)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    ff = subprocess.Popen(
        [
            "ffmpeg", "-y", "-nostdin", "-v", "error",
            "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
            "-i", str(audio_wav),
            "-i", str(srt_path),
            "-map", "0:v:0", "-map", "1:a:0", "-map", "2:s:0",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
            "-profile:v", "high", "-level", "4.1", "-pix_fmt", "yuv420p",
            "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
            "-af", "apad=whole_dur=100.0",
            "-c:s", "mov_text", "-metadata:s:s:0", "language=ind",
            "-movflags", "+faststart",
            "-frames:v", str(TOTAL_FRAMES),
            str(out_mp4),
        ],
        stdin=subprocess.PIPE,
    )
    assert ff.stdin is not None

    cap_cache: dict[tuple[str, int], tuple[np.ndarray, np.ndarray, int, int]] = {}
    beat_samples: list[tuple[str, np.ndarray]] = []
    sample_frames_map = {
        30: "B01 · Hari 1 Lompat Mars",
        255: "B02 · Timbangan 27 kg",
        510: "B03 · Sol 24j 37m",
        800: "B04 · 95% CO₂ & -65°C",
        1360: "B05 · Radiasi 64 mSv",
        1610: "B06 · Olahraga Tulang",
        1815: "B07 · Tanah Perklorat",
        2140: "B08 · MOXIE 122g O₂",
        2440: "B09 · Pesan 3-22 Menit",
        2886: "B10 · Hari 100 Menunduk!",
    }

    def emit_frame(fr_idx: int, raw_bgr: np.ndarray) -> None:
        out_fr = raw_bgr
        if fr_idx in frame_to_cue:
            out_fr = raw_bgr.copy()
            cue, lf, clen = frame_to_cue[fr_idx]
            fb = lf if lf < 3 else (10 + (clen - 1 - lf) if (clen - 1 - lf) < 3 else 5)
            ckey = (cue["cue_id"], fb)
            if ckey not in cap_cache:
                cap_cache[ckey] = render_caption_overlay(cue, lf, clen)
            cbgr, calpha, cx0, cy0 = cap_cache[ckey]
            ch, cw = cbgr.shape[:2]
            roi = out_fr[cy0 : cy0 + ch, cx0 : cx0 + cw].astype(np.float32)
            a3 = calpha[:, :, None]
            out_fr[cy0 : cy0 + ch, cx0 : cx0 + cw] = np.clip(
                roi * (1.0 - a3) + cbgr.astype(np.float32) * a3, 0, 255
            ).astype(np.uint8)
        if fr_idx in sample_frames_map:
            beat_samples.append((sample_frames_map[fr_idx], out_fr.copy()))
        assert ff.stdin is not None
        ff.stdin.write(out_fr.tobytes())

    global_f = 0
    prev_tail: list[np.ndarray] = []
    cached_next: tuple[str, list[np.ndarray]] | None = None

    for idx, s in enumerate(shots):
        sid = s["shot_id"]
        dur = s["duration_frames"]
        head_h = s["transition_spec"]["render_handle_frames_head"]
        if cached_next is not None and cached_next[0] == sid:
            clips = cached_next[1]
            cached_next = None
        else:
            clips = read_all_frames(shots_dir / f"{sid}.mp4")

        body = [clips[min(len(clips) - 1, head_h + k)] for k in range(dur)]

        # Incoming transition from previous shot's tail handle
        t_in = s["transition_in"]
        if idx > 0 and t_in == "trans_whip_pan_cutaway_6f" and len(prev_tail) >= 3:
            for b in range(3):
                alpha = (b + 4) / 7.0
                body[b] = whip_pan_blend(prev_tail[b], body[b], alpha)
        elif idx > 0 and t_in == "trans_cross_dissolve_12f" and len(prev_tail) >= 6:
            for b in range(6):
                alpha = (b + 7) / 13.0
                body[b] = np.clip((1 - alpha) * prev_tail[b].astype(np.float32) + alpha * body[b].astype(np.float32), 0, 255).astype(np.uint8)

        # Outgoing transition into next shot's head handle
        if idx + 1 < len(shots):
            next_s = shots[idx + 1]
            nt_in = next_s["transition_in"]
            if nt_in in ("trans_whip_pan_cutaway_6f", "trans_cross_dissolve_12f"):
                n_clips = read_all_frames(shots_dir / f"{next_s['shot_id']}.mp4")
                cached_next = (next_s["shot_id"], n_clips)
                if nt_in == "trans_whip_pan_cutaway_6f":
                    for b in range(3):
                        alpha = (b + 1) / 7.0
                        body[-3 + b] = whip_pan_blend(body[-3 + b], n_clips[min(len(n_clips) - 1, b)], alpha)
                    prev_tail = [clips[min(len(clips) - 1, head_h + dur + b)] for b in range(3)]
                else:
                    for b in range(6):
                        alpha = (b + 1) / 13.0
                        fa = body[-6 + b].astype(np.float32)
                        fb = n_clips[min(len(n_clips) - 1, b)].astype(np.float32)
                        body[-6 + b] = np.clip((1 - alpha) * fa + alpha * fb, 0, 255).astype(np.uint8)
                    prev_tail = [clips[min(len(clips) - 1, head_h + dur + b)] for b in range(6)]
            else:
                prev_tail = []

        for fr_bgr in body:
            emit_frame(global_f, fr_bgr)
            global_f += 1
        del clips, body

    assert global_f == TOTAL_FRAMES, f"Expected {TOTAL_FRAMES} frames, emitted {global_f}"

    ff.stdin.close()
    rc = ff.wait()
    if rc != 0:
        raise RuntimeError(f"Master FFmpeg encode failed with code {rc}")

    # Build 10-beat (5x2) contact sheet from actual encoded timeline frames
    pw, ph, pad, hdr = 324, 576, 14, 32
    cols, rows = 5, 2
    sheet = Image.new("RGB", (cols * pw + (cols + 1) * pad, rows * (ph + hdr) + (rows + 1) * pad), (16, 22, 30))
    sdrw = ImageDraw.Draw(sheet)
    for idx, (lbl, bgr_im) in enumerate(beat_samples):
        c, r = idx % cols, idx // cols
        x = pad + c * (pw + pad)
        y = pad + r * (ph + hdr + pad)
        rgb = cv.cvtColor(bgr_im, cv.COLOR_BGR2RGB)
        pil_im = Image.fromarray(rgb).resize((pw, ph), Image.Resampling.LANCZOS)
        sheet.paste(pil_im, (x, y + hdr))
        sdrw.text((x + 6, y + 7), lbl, fill=(235, 242, 250))
    sheet.save(args.sheet_out, quality=95)

    # Run full FFmpeg decode + OpenCV VisualQualityControlEngine check!
    qc_engine = VisualQualityControlEngine(FFmpegEngine())
    qc_report = qc_engine.evaluate_video(out_mp4, require_audio=True)
    qc_out = work_dir / "qc_report_master.json"
    qc_out.write_text(json.dumps(qc_report, indent=2) + "\n", encoding="utf-8")

    print(json.dumps({
        "status": qc_report["overall_status"],
        "technical_qc": qc_report["technical_qc"],
        "visual_qc": qc_report["visual_qc"],
        "defects": qc_report["defects"],
    }, indent=2))
    if qc_report["overall_status"] == "HARD_FAIL":
        sys.exit(2)


if __name__ == "__main__":
    main()
