"""Frame-motion measurements for qa_motion.py (numpy only, no OpenCV).
Usage: python3 motion.py video.mp4 out.npz      -> npz with data[N, cols] and cols
cols: diff (mean abs frame diff), glob_mag (global shift px @ 180x320), scale (zoom ratio), rot (approx roll rad),
moving_frac (fraction of pixels still changing after removing the global shift/zoom = local motion)."""
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import toolenv  # private engines on PATH
import sys, subprocess, numpy as np
W, H = 180, 320
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
win = np.outer(np.hanning(H), np.hanning(W)).astype(np.float32)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); cy, cx = (H - 1) / 2, (W - 1) / 2
def shift(a, b):
    A = np.fft.fft2((a - a.mean()) * win); B = np.fft.fft2((b - b.mean()) * win); R = A * np.conj(B); R /= np.abs(R) + 1e-6
    r = np.fft.ifft2(R).real; i = np.unravel_index(np.argmax(r), r.shape); dy, dx = i
    if dy > H // 2: dy -= H
    if dx > W // 2: dx -= W
    return -dx, -dy
def warp(img, s, th, dx, dy):
    c, si = np.cos(th), np.sin(th); X = xx - cx - dx; Y = yy - cy - dy
    sx = (c * X + si * Y) / s + cx; sy = (-si * X + c * Y) / s + cy
    return img[np.clip(np.round(sy).astype(int), 0, H - 1), np.clip(np.round(sx).astype(int), 0, W - 1)]
rows = [[0, 0, 1, 0, 0]]
for k in range(1, len(F)):
    a, b = F[k - 1], F[k]; d = np.abs(b - a).mean(); dx, dy = shift(b, a)
    best = (1e9, 1, 0)
    for s in (0.994, 0.997, 1.0, 1.003, 1.006):
        for th in (-0.004, 0.0, 0.004):
            e = np.abs(warp(a, s, th, dx, dy)[16:-16, 16:-16] - b[16:-16, 16:-16]).mean()
            if e < best[0]: best = (e, s, th)
    res = np.abs(warp(a, best[1], best[2], dx, dy) - b)[16:-16, 16:-16]
    rows.append([d, float(np.hypot(dx, dy)), best[1], best[2], float((res > 8).mean())])
np.savez(sys.argv[2], data=np.array(rows, np.float32), cols=np.array(['diff', 'glob_mag', 'scale', 'rot', 'moving_frac']))
print(f'{len(rows)} frames -> {sys.argv[2]}')
