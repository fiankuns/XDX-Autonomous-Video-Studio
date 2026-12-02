# Skrip `bpy` Proyek `mars_100_hari` (Diuji di Blender 4.0 Lokal & Siap Kirim ke Blender 5.3 Android)

Seluruh chunk bebas `bpy.ops` (murni `bmesh` + data API + `keyframe_insert`), bebas path sementara terlarang, dan dieksekusi dalam **3,6 – 115 ms** per chunk (jauh di bawah batas ANR `mobile_guard` 3.500 ms pada Vivo X200 Pro).

| File | Lingkungan / Beat | Shot | Waktu Lokal | Isi |
|---|---|---|---:|---|
| `00_lib.py` | Library bersama | Semua | — | Helper `mat`, `box`, `sphere`, `cyl`, `capsule`, `empty`, `col`, `srgb`, `_finish` |
| `01_env.py` | `env_mars_habitat_airlock` | `S001–S003`, `S038–S039` | 20 ms | Langit & tanah Mars, batu, modul habitat, airlock berkusen 1,78 m |
| `02_raka.py` | Karakter utama | Semua | 105 ms | `char_raka`: astronot oranye proporsi 1:5,5, helm transparan, wajah ekspresif |
| `03_piko.py` | Karakter pendukung | Semua | 19 ms | `char_piko`: robot satu roda, layar mata datar, lengan teleskopik |
| `04_cam_light_S001.py` | Setup kamera & AgX | `S001` | 6 ms | Kamera 9:16, 3 lampu, warna AgX Punchy +0,15 EV, percikan benturan |
| `05_anim_S001_S003.py` | Beat `B01` (`[0, 210)`) | `S001–S003` | 20 ms | Animasi lompat 0,38g, helm membentur kusen (`f=28`), elus helm (`CAM_S002`), lirik curiga ke kusen (`CAM_S003`) |
| `06_env_interior_S004.py` + `06b_pose_S004.py` | `env_mars_habitat_interior` (`B02`) | `S004–S007` | 27 + 4 ms | Interior habitat + jendela Mars + timbangan digital menyala `27` kg (`CAM_S004` insert & `CAM_S006` medium) + stiker PIKO |
| `07_env_greenhouse_S024.py` + `07b_pose_S024.py` | `env_mars_habitat_greenhouse` (`B07`) | `S024–S025` | 99 + 4 ms | Rak hidroponik, meja tanam, pot tanah Mars + tutup bahaya perklorat + karung bibit kentang + alis PIKO naik |
| `08_env_comms_S032.py` + `08b_pose_S032.py` | `env_mars_habitat_comms` (`B09`) | `S032–S033` | 36 + 4 ms | Konsol komunikasi senja, tombol REC merah, bingkai foto keluarga, Raka melambai pelan |
| `09_env_gym_S022.py` + `09b_pose_S022.py` | `env_mars_habitat_gym` (`B06`) | `S022–S023` | 11 + 4 ms | Treadmill habitat + tali bungee penahan gravitasi + PIKO memegang stopwatch |
| `10_anim_B10_S038_S039_payoff.py` | Beat `B10` Payoff (`SCN_09`) | `S038–S039` | 18 ms | Hari ke-100: Raka menunduk mulus di bawah kusen 1,78 m tanpa terbentur + kedip mata ke PIKO |
