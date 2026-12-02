# Tes pilihan 2 — render final di HP (640 px) lalu upscale

| | v1 | v2 (dipakai) |
|---|---|---|
| Perangkat | Vivo X200 Pro, Blender 5.3, EEVEE, 32 sampel | sama |
| Resolusi render | 356×633 (33% dari 1080×1920; sisi terpanjang ≤ 640 sesuai mobile_guard) | sama |
| Waktu render 1 frame | 1,68 s | 1,77 s |
| Warna | AgX tanpa look → kusam, percikan jadi putih | AgX "Punchy" +0,15 EV, emisi 3,0 → warna hidup, percikan kuning |
| Upscale | ffmpeg Lanczos → 1080×1920 + unsharp ringan | sama |

File: `S001_f0030_vivo_356x633*.jpg` (asli dari HP), `S001_f0030_upscaled_1080x1920*.jpg`, `compare_v1_vs_v2.jpg`.

Frame ditarik dari HP sebagai JPEG base64 lewat `execute_blender_code` (≈20 KB per frame).
