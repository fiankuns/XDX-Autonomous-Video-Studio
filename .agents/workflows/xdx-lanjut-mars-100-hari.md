---
description: Lanjutkan produksi video "100 Hari di Mars" (mars_100_hari) dari status terakhir dengan Blender di HP Vivo X200 Pro.
---

# /xdx-lanjut-mars-100-hari

Ikuti skill `xdx-blender-mobile-video` (lihat `SKILL.md`). Langkah khusus proyek ini:

1. Baca `projects/mars_100_hari/SESSION_LOG.md` untuk status, keputusan, dan langkah berikutnya.
2. Cek state dan otorisasi:
   `python3 <SKILL_DIR>/scripts/record_approval.py projects/mars_100_hari/package --check`
   - Kalau persetujuan sudah kedaluwarsa (TTL 24 jam), minta pengguna mengirim ulang
     `XDX-APPROVE project=mars_100_hari version=v1 digest=9b38faebf623b6f6 scopes=all_production`
     (persetujuan lama perlu dicabut/diulang sesuai `ProjectStateManager`). Jangan menyetujui sendiri.
3. Pastikan HP tersambung: `get_mobile_device_profile`, `get_scene_info`.
4. Kalau scene di HP kosong, bangun ulang: kirim `XDX_lib.py`, lalu `01_env.py`, `02_raka.py`, `03_piko.py`, `04_cam_light_S001.py` (lihat `blender/README.md`).
5. Lanjutkan dari bagian "Langkah berikutnya" di `SESSION_LOG.md`.
6. Setelah setiap tahap: perbarui `SESSION_LOG.md`, commit, dan push.
