---
description: Buat video 3D Toon 9:16 (55-75 dtk, narasi Indonesia) untuk topik apa pun dengan skill toon-3d-story-studio — bergerbang QA, tanpa revisi berulang.
---
# /toon-episode <topik>

Skill folder (SKILL): `.agent/skills/toon-3d-story-studio` (workspace) atau `~/.gemini/antigravity/skills/toon-3d-story-studio` (global). Baca `SKILL/SKILL.md` dan `SKILL/references/LESSONS_PREFLIGHT.md` dulu. Episode folder (EP): `projects/<slug>/`.
Satu tahap selesai HANYA jika gerbangnya mencetak PASS. Jangan render penuh sebelum Gate 2 PASS.

// turbo
1. Mesin: jalankan `python3 SKILL/tools/doctor.py`. Jika belum PASS, jalankan sendiri `python3 SKILL/setup.py` (memasang Node.js, ffmpeg, modul Python, three.js, Chromium tanpa admin; tambah `--whisper` bila narasi akan disinkronkan). Belum ada Python sama sekali: `powershell -ExecutionPolicy Bypass -File SKILL/setup.ps1` (Windows) / `bash SKILL/setup.sh` (Mac/Linux). Ulangi doctor sampai PASS.
2. Brief: tentukan topik, miskonsepsi, pemeran (1 anak + 1 penjelas + 1 karakter payoff), 2-3 set (`dressLivingRoom`/`dressLab`/`dressCutaway`), durasi 55-75 dtk, pakai suara atau tidak. Tanya pengguna maksimal sekali, hanya yang belum jelas.
3. Riset: tulis `EP/sources.md` (setiap klaim faktual + link https). Tanpa sumber = jangan dipakai.
4. Naskah: salin `SKILL/templates/new_episode` ke `EP`, tulis ulang `EP/script.txt` (hook bertokoh → "kok bisa?" → "ternyata" → UJI di layar sebelum/sesudah → mekanisme → akibat → callback karakter dengan "!").
5. Gate 1: `python3 SKILL/tools/lint_script.py EP/script.txt` → perbaiki naskah sampai PASS.
6. Bangun `EP/episode.js` mengikuti pola template: `makeSet` + `dress*`, props + `reg()`, `makeChar` + `act()` tiap frame, satu cabang per segmen di `update(t)` dengan `setHud`/`setStamp`, `EP.shots` ≤6 dtk per shot dengan kunci `AUTO([...], {from, mode, pad})` yang berbeda awal/akhir, `EP.cues` untuk SFX.
7. Rakit + storyboard: `python3 SKILL/tools/assemble.py EP` lalu `python3 SKILL/tools/node.py SKILL/tools/render.js EP/build shots EP/build/shots` dan `python3 SKILL/tools/contact_sheet.py EP/build/shots EP/build/storyboard.png`. Buka gambarnya dan periksa: wajah terlihat, satu ide per shot, aksi sesuai kalimat.
8. Gate 2: `python3 SKILL/tools/node.py SKILL/tools/qa_framing.js EP/build EP/build/qa.json` → ulangi perbaikan (`pad`/`mode`/`from`/`dist` di kunci AUTO, atau pindahkan props penghalang) sampai 0 FAIL.
9. Audio: jika pakai suara berbayar, sebutkan biaya kredit dan tunggu OK pengguna (1 take saja) → `tighten_voice.py` → `timing.py` → `seg_from_words.py` → `EP/seg.json` → ulangi langkah 7-8. Lalu `render.js EP/build cues EP/build/cues.json` → `sfx_from_cues.py` → `mix.py` (Gate 3: tidak ada `WARN unknown cue`).
10. Render: `python3 SKILL/tools/render_parallel.py EP/build EP/renders/<slug>.mp4 EP/build/mix.wav --workers 3` (tambahkan `TOON_GPU=1` di PC dengan GPU).
11. Gate 4: `python3 SKILL/tools/qa_motion.py EP/renders/<slug>.mp4` + `python3 SKILL/tools/rate_prep.py EP/renders/<slug>.mp4` dan nilai dengan `SKILL/references/RATER_PROMPT.md` (tiap baris ≥7, total ≥56). Gagal → perbaiki `episode.js`, ulangi dari langkah 7, jangan menambal videonya.
12. Serahkan MP4 + thumbnail. Jangan commit render/frame/audio/node_modules ke git.
