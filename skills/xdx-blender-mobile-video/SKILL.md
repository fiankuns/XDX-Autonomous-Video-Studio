---
name: xdx-blender-mobile-video
description: Produksi video edukasi/explainer 3D vertikal (9:16) berbahasa Indonesia dengan XDX Autonomous Video Studio dan Blender di HP Android (Vivo X200 Pro) lewat MCP relay. Pakai skill ini saat pengguna minta membuat video dari sebuah topik, melanjutkan proyek XDX (mis. mars_100_hari), membangun scene/karakter di Blender HP, menyiapkan narasi ElevenLabs, atau merender lalu mengunggah hasil shot.
---

# XDX Blender Mobile Video — Workflow Skill

Bahasa kerja: **Bahasa Indonesia**. Skill ini berlaku untuk Claude Code (`.claude/skills/`) dan Google Antigravity (`.agents/skills/`, versi lama `.agent/skills/`). Isinya sama; hanya lokasi foldernya yang berbeda.

`<SKILL_DIR>` = folder skill ini (mis. `.claude/skills/xdx-blender-mobile-video` atau `.agents/skills/xdx-blender-mobile-video`). Semua perintah dijalankan dari root repo `XDX-Autonomous-Video-Studio`.

## Data proyek yang ikut di skill ini
Folder `assets/mars_100_hari/` berisi seluruh data proyek "100 Hari di Mars" (payload, paket pra-produksi + persetujuan, skrip Blender, naskah narasi Zephlyn, style frame, tes render, `SESSION_LOG.md`).
Saat melanjutkan proyek: salin `assets/mars_100_hari/` ke `projects/mars_100_hari/` di repo `XDX-Autonomous-Video-Studio` (kalau belum ada), lalu baca `SESSION_LOG.md` bagian "Langkah berikutnya".

## 0. Aturan yang tidak boleh dilanggar
1. Baca `AGENTS.md` dan `MASTER_PROMPT.md` di repo `fiankuns/XDX-Autonomous-Video-Studio` sebelum mulai.
2. **Tidak ada mutasi scene Blender, TTS berbayar, atau render** sebelum status `APPROVED` dari pesan manusia berformat persis:
   `XDX-APPROVE project=<id> version=<vX> digest=<12+ hex> scopes=<all_production|...>`
   Agen tidak boleh menyetujui sendiri. Kalimat bersyarat/negasi/kutipan ditolak.
3. Sebelum `APPROVED` hanya boleh: `get_mobile_device_profile`, `get_scene_info`, `look` (non-rendered), `configure_mobile_guard` tanpa argumen.
4. Jangan pernah menulis ke `/tmp` di skrip `bpy` Android; pakai `bpy.app.tempdir`. Jangan menyebut string itu walau di komentar.
5. Jangan mengubah repo `fiankuns/xdx-blender-studio`. Jangan minta token di chat. Jangan simpan aset besar/rahasia di Git.
6. Klaim faktual wajib bersumber `https://` resmi/peer-review. Kalau tahun terbit tidak bisa dipastikan, isi `null`, jangan menebak.
7. Laporkan jujur: bedakan "skema valid", "jalan di HP", "sudah dirender", dan "lolos QC visual".

## 1. Siapkan lingkungan
```bash
git lfs pull                                        # video referensi REF-001/REF-002 (bukan pointer)
pip install -r requirements.lock && npm ci
python3 reference_database/scripts/reference_db.py verify   # harus VERIFIED
python3 -m pytest -q                                 # 2 test MCP discovery butuh repo xdx-blender-studio; boleh gagal
```
Blender lokal (cloud/PC) untuk uji skrip: Linux `apt-get install -y blender`, Windows `winget install BlenderFoundation.Blender`.

## 2. Riset → payload → paket (berhenti di WAITING_APPROVAL)
1. Riset dengan web search; setiap klaim = `CLM_xx` + sumber `https://` + status epistemik.
2. Tulis payload sesuai `schemas/creative_intelligence.schema.json` (lihat contoh `project/mars_100_hari/payload_v1.json`).
   - Tempo narasi ±145 kata/menit (VO + dialog). Hitung dulu; pangkas bila lebih.
   - Genre `explainer`/`edukasi` → otomatis referensi `REF-002` (pola tempo/shot saja, jangan meniru karakter/naskah/musik).
3. Kompilasi dan verifikasi:
```bash
python3 scripts/xdx_studio.py plan --project-id <ID> --genres edukasi explainer \
  --duration <detik> --payload-json projects/<ID>/payload_v1.json --out projects/<ID>/package
python3 scripts/approval_gate.py projects/<ID>/package --strict-schema
```
4. Tampilkan ringkasan + sumber + perintah `XDX-APPROVE ...` lalu **berhenti**.

## 3. Catat persetujuan (hanya setelah pesan manusia)
```bash
python3 <SKILL_DIR>/scripts/record_approval.py projects/<ID>/package "XDX-APPROVE project=... version=... digest=... scopes=all_production"
python3 scripts/approval_gate.py projects/<ID>/package --check
```
Lalu transisi state: `APPROVED → MCP_PREFLIGHT → STYLE_FRAME → ...` (`python3 <SKILL_DIR>/scripts/record_approval.py projects/<ID>/package --transition MCP_PREFLIGHT`).
Cek ulang otorisasi live (`build_authorization_context`) sebelum setiap batch mutasi.

## 4. Blender di HP lewat MCP XDX
1. Di HP: buka Blender → Sidebar (N) → **MCP for Blender** → **Connect Outbound Relay**. Kunci Blender di Recent Apps, izinkan pemakaian daya latar tinggi.
2. Preflight: `get_mobile_device_profile`, `get_scene_info`. Batas default mobile_guard: ANR 3.500 ms, render ≤ 640 px, ≤ 32 sampel, Cycles 4 thread.
3. **Uji setiap skrip di Blender lokal dulu** (`blender -b --factory-startup --python <SKILL_DIR>/scripts/run_local_test.py -- <SKILL_DIR>/blender preview.png`), baru kirim ke HP.
4. Kirim library sekali sebagai text datablock, lalu setiap chunk diawali:
   ```python
   import bpy
   exec(bpy.data.texts["XDX_lib.py"].as_string(), globals())
   ```
   (Isi library: `blender/00_lib.py`. Chunk pertama membuat datablock `XDX_lib.py`; lihat `blender/README.md`.)
5. Bangun dengan **bmesh + data API**, jangan `bpy.ops` (konteks UI di relay tidak bisa diandalkan). Satu chunk ≤ ±150 ms.
6. Lihat hasil: set viewport ke kamera (`view_perspective = "CAMERA"`, overlay off) lalu `look(mode="camera", shading="material")`. `shading="rendered"` hanya untuk cek akhir (±4 detik).

### Pelajaran Blender 5.3 Android
- Sebelum memilih PNG/JPEG: `scene.render.image_settings.media_type = "IMAGE"` (kalau tidak, hanya `FFMPEG` yang tersedia).
- Nama engine: `BLENDER_EEVEE` (5.x) atau `BLENDER_EEVEE_NEXT` (4.2–4.4); pilih dinamis.
- Warna: AgX tanpa look membuat render kusam dan emisi jadi putih. Pakai **AgX "AgX - Punchy"**, exposure +0,15, kekuatan emisi ±3.
- Mode `material` di `look` memakai HDRI pratinjau (langit gelap), bukan world; itu normal.
- `look` selalu persegi; untuk frame 9:16 render dengan `bpy.ops.render.render(write_still=True)`.

## 5. Render
- **Pilihan 1 (cloud/PC, resolusi penuh):** jalankan skrip yang sama di Blender lokal, `resolution_percentage=100`.
- **Pilihan 2 (di HP, diuji):** `resolution_percentage=33` → 356×633, ±1,7 s/frame EEVEE, lalu upscale:
  `bash <SKILL_DIR>/scripts/upscale_1080x1920.sh in.jpg out.jpg`
- Transfer frame tunggal dari HP: cetak JPEG base64 di antara `B64BEGIN`/`B64END`, simpan output ke file teks, lalu `python3 <SKILL_DIR>/scripts/decode_b64_frames.py output.txt outdir/`. Untuk banyak frame, render **MP4 per shot** di HP (`media_type="VIDEO"`, FFMPEG H.264) ke folder yang bisa diakses pengguna, lalu unggah.

## 6. Narasi (pengguna membuat sendiri di ElevenLabs)
- Suara narator: **Zephlyn — Calm, Neutral and Measured** `3mAVBNEqop5UbHtD8oxQ` (alternatif `4h05pJAlcSqTMs5KRd8X`). Cari dengan `creative_list_voices(search="Zephlyn")`; jangan menebak ID.
- Model **Eleven v3**, stability **Natural**. Tag `[playful]`, `[serious]`, `[sighs]`, `[short pause]` hanya jalan di v3.
- Tulis angka dengan kata ("nol koma enam puluh empat"). Sediakan versi satu blok (paling konsisten) dan per beat; dialog tokoh pakai suara lain.
- Jangan generate TTS dengan kredit pengguna tanpa izin eksplisit.

## 7. Komposit & QC
Remotion (master timeline 30 fps, 1080×1920), audio −15 LUFS / ≤ −1 dBTP, encode H.264 yuv420p + AAC 48 kHz, lalu `ffmpeg -v error -i final.mp4 -f null -` dan QC visual per shot (maks. 3 kali koreksi per shot).

## 8. Simpan kemajuan
Commit kecil per tahap (payload, paket, skrip blender, style frame, tes) dan push ke branch kerja. Catat keputusan di `SESSION_LOG.md`.
