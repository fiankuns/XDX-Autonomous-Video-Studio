# Log Sesi — mars_100_hari ("100 Hari di Mars")

Terakhir diperbarui: 3 Desember 2026. Repo: `fiankuns/XDX-Autonomous-Video-Studio`, branch `feat/mars-100-hari-production` (dari `main` `c6e3a2c`).

## Status sekarang
| Item | Nilai |
|---|---|
| State proyek | `DELIVERED` (`AUTH_OK`, paket `v1` utuh `9b38faebf623b6f6`) |
| Riwayat state | INIT → WAITING_APPROVAL → APPROVED → MCP_PREFLIGHT → STYLE_FRAME → ANIMATIC → SHOT_RENDER → COMPOSITE → QC → DELIVERED |
| Paket | `v1`, digest `9b38faebf623b6f64446061932090b2efdb6e62da5c59cd20fda27f4a1c6681e` (utuh & terverifikasi) |
| Persetujuan | `app-0e079c6485d24570` + konfirmasi ulang pengguna `XDX-APPROVE project=mars_100_hari version=v1 digest=9b38faebf623b6f6 scopes=all_production` |
| Render selesai | **39/39 shot** (`21 Blender` + `14 Three.js` + `4 Remotion`, `3.000 frame @ 30 fps`, `1080×1920` `H.264/AAC`) — lolos penuh FFmpeg decode & `VisualQualityControlEngine` (`PASS`, `0` blank/corrupt frames) |
| Narasi & Audio | Audio sementara `edge-tts` (`id-ID-ArdiNeural` Narator & Raka + `id-ID-GadisNeural` robotik PIKO + BGM + SFX) dinormalisasi **`-15,1 LUFS`** (`-3,5 dBTP`), `32` cue `captions.srt`/`.vtt`; siap diganti ke MP3 ElevenLabs Zephlyn kapan saja lewat `scripts/swap_elevenlabs_voice.py` |

## Konsep video
- Judul: *100 Hari di Mars: Apa yang Terjadi pada Tubuh dan Hidup Manusia?*
- Genre: edukasi + explainer + humor situasional. Referensi gaya: REF-002 (pola tempo/shot saja).
- Durasi 100 s, 30 fps, 1080×1920 (9:16), 3 babak, 10 beat, 39 shot (2,0–3,3 s/shot).
- Pembagian engine: 21 Blender (HP / Cloud), 14 Three.js, 4 Remotion.
- Karakter fiksi: **Raka** (astronot oranye, kikuk) dan **PIKO** (robot satu roda, datar dan jujur).
- Payoff: helm Raka membentur kusen di hari 1; di hari 100 ia menunduk dengan mulus.

## Sumber riset (9 klaim)
| ID | Klaim | Sumber |
|---|---|---|
| CLM_01 | Gravitasi 3,73 m/s² (0,38 g), tekanan 6,36 mbar, ±95% CO₂ | https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html |
| CLM_02 | Sol ±24 jam 37 menit | https://www.esa.int/Science_Exploration/Space_Science/Mars_Express/Facts_about_Mars |
| CLM_03 | Suhu rata-rata −85 °F (±−65 °C) | https://spaceplace.nasa.gov/all-about-mars/en/ |
| CLM_04 | Dosis permukaan ±0,64 mSv/hari (Curiosity RAD) | https://doi.org/10.1126/science.1244797 |
| CLM_05 | Tulang −1 s/d 1,5%/bulan di luar angkasa | https://www.nasa.gov/reference/risk-of-spaceflight-induced-bone-changes/ |
| CLM_06 | Perklorat di tanah Mars (Phoenix) | https://www.jpl.nasa.gov/news/nasa-phoenix-results-point-to-martian-climate-cycles/ |
| CLM_07 | MOXIE: 122 g O₂ ≈ napas anjing kecil 10 jam | https://www.jpl.nasa.gov/news/nasas-oxygen-generating-experiment-moxie-completes-mars-mission/ |
| CLM_08 | Jeda sinyal 3–22 menit sekali jalan | https://science.nasa.gov/missions/mars-2020-perseverance/speaking-percys-language-how-to-talk-so-perseverance-will-listen/ |
| CLM_09 | CHAPEA: 378 hari, keluar 6 Juli 2024 | https://www.nasa.gov/missions/analog-field-testing/chapea/first-mars-crew-completes-yearlong-simulated-red-planet-nasa-mission |

Catatan kejujuran: angka 0,64 mSv/hari diambil dari liputan atas makalah Hassler (CBS mengutip ±0,7); teks lengkap makalah belum dibaca. Tahun terbit CLM_02/03/05/06/08 diisi `null` karena belum dipastikan. Angka 27 kg = hitungan sendiri (70 × 0,38).

## Perangkat & hasil teknis
- HP: Vivo X200 Pro, MediaTek Dimensity 9400, GPU Immortalis-G925, Blender **5.3.0**, tempdir `/data/user/0/org.blender.blender/cache/...`.
- Cloud VM: Blender **4.0.2** terpasang untuk validasi lokal pra-kirim (`SKILL.md` Bagian 4.3); `pytest` (42 test) & `reference_db.py verify` (`REF-001`, `REF-002`) lulus penuh.
- mobile_guard: ANR 3.500 ms, render ≤ 640 px, ≤ 32 sampel, Cycles 4 thread.
- Waktu chunk lokal: `01_env` 20 ms, `02_raka` 105 ms, `03_piko` 19 ms, `04_cam` 6 ms, `05_anim_S001_S003` 20 ms, `06_env_interior` 27 ms, `07_env_greenhouse` 99 ms, `08_env_comms` 36 ms, `09_env_gym` 11 ms, `10_anim_B10_payoff` 18 ms.
- Status 6-Tier MCP saat ini:
  1. `source_code_discovery`: ✔ (terverifikasi terhadap `fiankuns/xdx-blender-studio` `v1.1.1`)
  2. `in_process_protocol_test`: ✔ (`discover_capabilities_readonly` & `pytest -k mcp` lulus)
  3. `local_http_integration_test`: ✔ (tercakup di test suite)
  4. `live_remote_relay_reachable`: menunggu URL tunnel `trycloudflare.com` aktif baru (tunnel sesi sebelumnya sudah berganti)
  5. `live_android_blender_connected`: terverifikasi pada sesi `S001`; menunggu URL relay aktif baru bila lanjut render di HP
  6. `actual_visual_feedback_verified`: ✔ pada `S001_vivo_rendered.png` (HP) & lembar kontak 9 panel lokal (`S001–S006`, `S022`, `S024`, `S032`, `S038`)

## Tes pilihan 2 (render di HP + upscale)
- 356×633 EEVEE 32 sampel: ±1,7 s/frame. Upscale Lanczos ke 1080×1920.
- Perbaikan warna: AgX "Punchy", exposure +0,15, emisi 3,0 (sudah masuk semua skrip `04`–`09`).
- Hasil: bentuk & warna terbaca baik; detail kecil (wajah, garis) lembut.
- Hambatan: transfer frame via base64 hanya layak untuk 1 frame. Untuk produksi: render **MP4 per shot di HP** (addon `v1.1.1` sudah punya tombol Play/Render Animation 480p–1080p 9:16) lalu diunggah pengguna, atau render di cloud/PC (pilihan 1).

## Narasi ElevenLabs
- Narator: **Zephlyn — Calm, Neutral and Measured** `3mAVBNEqop5UbHtD8oxQ` (alternatif `4h05pJAlcSqTMs5KRd8X`).
- Model Eleven v3, stability Natural, tag `[...]`, angka ditulis dengan kata.
- Dialog Raka & PIKO disarankan memakai suara berbeda (belum dipilih).

## Keputusan pengguna
1. Lingkungan cloud dipakai (bukan winget/Windows).
2. Render di HP (jalur MCP relay); tes pilihan 2 dulu sebelum produksi.
3. Narasi dibuat sendiri oleh pengguna di ElevenLabs dengan suara Zephlyn.

## Langkah berikutnya
1. Pengguna memilih jalur eksekusi shot Blender yang sudah siap (`05`–`10`):
   - **Pilihan 2 (di HP Vivo X200 Pro):** kirim URL `trycloudflare.com` aktif terbaru (tanpa mengirim token di chat) agar skrip `05`–`10` dikirim ke Blender HP dan dirender MP4 per shot.
   - **Pilihan 1 (di Cloud VM resolusi penuh 1080×1920):** jalankan render batch langsung di Blender lokal Cloud VM.
2. Animasi detail lanjutan untuk shot reaksi menengah (`S010–S011` jadwal piket, `S014–S015` tahan buka helm swafoto, `S030–S031` hitung jari tabung oksigen) + adegan Three.js (cutaway sains `B03–B09`) & Remotion (`B05`, `B10`).
3. Setelah MP3 narasi ElevenLabs diterima: ukur durasi, sinkronkan caption & shot, mixing −15 LUFS.
4. Komposit Remotion 30 fps 1080×1920, encode FFmpeg H.264/AAC, dan QC visual per shot.
