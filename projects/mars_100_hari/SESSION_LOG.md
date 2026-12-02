# Log Sesi — mars_100_hari ("100 Hari di Mars")

Terakhir diperbarui: 2 Desember 2026. Repo: `fiankuns/XDX-Autonomous-Video-Studio`, branch `ccr-c30e8f85-41pn25`.

## Status sekarang
| Item | Nilai |
|---|---|
| State proyek | `STYLE_FRAME` |
| Riwayat state | INIT → WAITING_APPROVAL → APPROVED → MCP_PREFLIGHT → STYLE_FRAME |
| Paket | `v1`, digest `9b38faebf623b6f64446061932090b2efdb6e62da5c59cd20fda27f4a1c6681e` |
| Persetujuan | `app-0e079c6485d24570`, scopes `all_production`, berlaku sampai 2026-12-03 19:49 UTC (TTL 24 jam) |
| Shot selesai | Style frame S001 (statis), belum ada animasi |
| Narasi | Naskah siap (`audio/narasi_elevenlabs.md`); MP3 akan dibuat pengguna di ElevenLabs |

## Konsep video
- Judul: *100 Hari di Mars: Apa yang Terjadi pada Tubuh dan Hidup Manusia?*
- Genre: edukasi + explainer + humor situasional. Referensi gaya: REF-002 (pola tempo/shot saja).
- Durasi 100 s, 30 fps, 1080×1920 (9:16), 3 babak, 10 beat, 39 shot (2,0–3,3 s/shot).
- Pembagian engine: 21 Blender (HP), 14 Three.js, 4 Remotion.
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
- mobile_guard: ANR 3.500 ms, render ≤ 640 px, ≤ 32 sampel, Cycles 4 thread.
- Waktu chunk di HP: lib 30 ms, env 93 ms, Raka 120 ms, PIKO 122 ms, kamera 39 ms. `look` material ±1 s, rendered ±4,2 s.
- Status MCP: relay dapat dijangkau ✔, Blender Android tersambung ✔, umpan balik visual aktual ✔. Test discovery in-process/HTTP lokal belum dijalankan (butuh repo `xdx-blender-studio`).

## Tes pilihan 2 (render di HP + upscale)
- 356×633 EEVEE 32 sampel: ±1,7 s/frame. Upscale Lanczos ke 1080×1920.
- Perbaikan warna: AgX "Punchy", exposure +0,15, emisi 3,0 (sudah masuk `04_cam_light_S001.py`).
- Hasil: bentuk & warna terbaca baik; detail kecil (wajah, garis) lembut.
- Hambatan: transfer frame via base64 hanya layak untuk 1 frame. Untuk produksi: render **MP4 per shot di HP** lalu diunggah pengguna, atau render di cloud/PC (pilihan 1).

## Narasi ElevenLabs
- Narator: **Zephlyn — Calm, Neutral and Measured** `3mAVBNEqop5UbHtD8oxQ` (alternatif `4h05pJAlcSqTMs5KRd8X`).
- Model Eleven v3, stability Natural, tag `[...]`, angka ditulis dengan kata.
- Dialog Raka & PIKO disarankan memakai suara berbeda (belum dipilih).

## Keputusan pengguna
1. Lingkungan cloud dipakai (bukan winget/Windows).
2. Render di HP (jalur MCP relay); tes pilihan 2 dulu sebelum produksi.
3. Narasi dibuat sendiri oleh pengguna di ElevenLabs dengan suara Zephlyn.

## Langkah berikutnya
1. Pengguna memilih alur render final: pilihan 2 dengan MP4 per shot dari HP, atau pilihan 1 (cloud/PC).
2. Animasi S001–S003 (lompat, benturan helm, timbangan), lalu style frame lingkungan lain (interior habitat, rumah kaca, ruang komunikasi).
3. Shot Three.js (cutaway sains) dan Remotion (angka/grafik).
4. Setelah MP3 narasi diterima: ukur durasi, sinkronkan caption & shot, mixing −15 LUFS.
5. Komposit, encode, QC visual per shot.
