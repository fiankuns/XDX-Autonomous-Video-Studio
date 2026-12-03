"""Synthetic SFX bed from window.__CUES (no sample library needed, no licences).
Usage: python3 sfx_from_cues.py cues.json sfx.wav
Point cues (list of seconds): whoosh click pop stamp squelch door thump yank meow boing ding splash zap tick
Range cues (list of [start,end]): ticks meter hum bubble
Unknown names fall back to 'pop' (a warning is printed) — add a recipe here instead of skipping sound."""
import os as _o, sys as _s; _s.path.insert(0, _o.path.dirname(_o.path.abspath(__file__))); import toolenv  # private engines on PATH
import json, sys, numpy as np, soundfile as sf
C = json.load(open(sys.argv[1])); SR = 48000; D = float(C['duration']); N = int(SR * D); out = np.zeros(N); rng = np.random.default_rng(7)
def add(sig, t, g=1.0):
    i = int(max(0, t) * SR); j = min(N, i + len(sig))
    if j > i: out[i:j] += g * sig[:j - i]
def env(n, a=0.01, r=0.3): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / r)
def lp(x, k):
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)): acc += k * (x[i] - acc); y[i] = acc
    return y
def tone(f0, f1, dur, a=0.002, r=None):
    m = int(SR * dur); f = np.linspace(f0, f1, m); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(m, a, r or dur / 3)
def noise(dur, k=0.08):
    m = int(SR * dur); x = lp(rng.standard_normal(m), k) * np.sin(np.linspace(0, np.pi, m)) ** 2; return x / (np.abs(x).max() + 1e-9)
P = {
  'whoosh': lambda t: add(noise(0.45), t - 0.2, 0.3),
  'click': lambda t: add(tone(1800, 1200, 0.05, 0.001, 0.01), t, 0.5),
  'tick': lambda t: add(tone(2400, 2400, 0.03, 0.001, 0.008), t, 0.3),
  'pop': lambda t: add(tone(500, 900, 0.14, 0.002, 0.05), t, 0.35),
  'stamp': lambda t: (add(tone(110, 55, 0.5, 0.002, 0.15), t, 0.8), add(tone(900, 700, 0.12), t, 0.25)),
  'squelch': lambda t: add(tone(320, 90, 1.1, 0.05, 0.45), t, 0.22),
  'door': lambda t: add(tone(180, 260, 0.9, 0.05, 0.4) * np.sin(np.linspace(0, 40, int(SR * 0.9))) ** 2, t, 0.3),
  'thump': lambda t: [add(tone(90, 60, 0.25, 0.002, 0.08), t + k * 0.22, 0.6) for k in range(3)],
  'yank': lambda t: add(tone(300, 1400, 0.18, 0.001, 0.06), t, 0.45),
  'meow': lambda t: add(tone(700, 1300, 0.35, 0.01, 0.12) * (1 + 0.3 * np.sin(np.linspace(0, 60, int(SR * 0.35)))), t, 0.3),
  'boing': lambda t: add(tone(200, 600, 0.4, 0.002, 0.15) * (1 + 0.5 * np.sin(np.linspace(0, 80, int(SR * 0.4)))), t, 0.35),
  'ding': lambda t: (add(tone(1320, 1320, 0.6, 0.002, 0.2), t, 0.25), add(tone(1760, 1760, 0.6, 0.002, 0.2), t + 0.08, 0.2)),
  'splash': lambda t: add(noise(0.6, 0.3), t, 0.35),
  'zap': lambda t: add(np.sign(tone(80, 40, 0.3, 0.001, 0.1)) * env(int(SR * 0.3), 0.001, 0.08), t, 0.15),
}
P['catjump'] = P['meow']
R = {
  'ticks': lambda a, b: [P['tick'](a + k * 0.07) for k in range(int((b - a) / 0.07))],
  'meter': lambda a, b: ([add(tone(1500, 1500, 0.04, 0.001, 0.01), a + k * 0.18, 0.25) for k in range(int((b - a) / 0.18))], P['ding'](a)),
  'bubble': lambda a, b: [add(tone(300 + 400 * rng.random(), 900, 0.08, 0.002, 0.03), a + k * 0.13 + 0.05 * rng.random(), 0.2) for k in range(int((b - a) / 0.13))],
}
tt = np.arange(N) / SR
for name, v in C.items():
    if name in ('duration', 'fanOn'): continue
    if name == 'hum':  # [[a,b],...] motor/fan/engine hum with spin-up/down
        br = np.cumsum(rng.standard_normal(N)); br -= np.convolve(br, np.ones(4800) / 4800, 'same'); br /= np.abs(br).max() + 1e-9
        for a, b in v: out += (0.6 * br + 0.2 * np.sin(2 * np.pi * 100 * tt)) * np.clip((tt - a) / 0.3, 0, 1) * np.clip(1 - (tt - b) / 1.2, 0, 1) * 0.07
        continue
    if name in R:
        for a, b in v: R[name](a, b)
        continue
    f = P.get(name)
    if f is None: print(f'WARN unknown cue "{name}" -> pop'); f = P['pop']
    for t in v: f(t)
out /= max(np.abs(out).max() / 0.8, 1e-9); sf.write(sys.argv[2], out.astype(np.float32), SR); print(f'ok {D:.2f}s -> {sys.argv[2]}')
