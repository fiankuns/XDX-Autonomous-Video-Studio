# Rencana Eksekusi Hybrid v3.4 — `mars_100_hari`

> **GERBANG PERSETUJUAN WAJIB (`WAITING_APPROVAL`)**: Dilarang menjalankan mutasi scene Blender, sintesis TTS, atau render sebelum pengguna memberikan perintah persetujuan terstruktur yang sah.

- **Total Durasi**: `100.0s` (`3000 frame @ 30 fps`)
- **Jumlah Hierarchy**: `4 Sequence` · `9 Scene` · `10 Beat` · `39 Shot`

## Tabel Routing Shot & Handle Transisi
| Shot | Beat | Frame `[start, end)` | Durasi | Engine Utama | Transisi Masuk | Render Frames (termasuk Handle) |
|---|---|---|---:|---|---|---:|
| S001 | B01 | `[0, 63)` | 2.10s | `blender` | `trans_hard_cut_zero` | 63 |
| S002 | B01 | `[63, 126)` | 2.10s | `blender` | `trans_hard_cut_zero` | 63 |
| S003 | B01 | `[126, 210)` | 2.80s | `blender` | `trans_hard_cut_zero` | 84 |
| S004 | B02 | `[210, 278)` | 2.27s | `blender` | `trans_hard_cut_zero` | 68 |
| S005 | B02 | `[278, 345)` | 2.23s | `blender` | `trans_hard_cut_zero` | 67 |
| S006 | B02 | `[345, 413)` | 2.27s | `blender` | `trans_hard_cut_zero` | 68 |
| S007 | B02 | `[413, 480)` | 2.23s | `blender` | `trans_hard_cut_zero` | 73 |
| S008 | B03 | `[480, 548)` | 2.27s | `threejs` | `trans_whip_pan_cutaway_6f` | 74 |
| S009 | B03 | `[548, 615)` | 2.23s | `threejs` | `trans_hard_cut_zero` | 67 |
| S010 | B03 | `[615, 683)` | 2.27s | `blender` | `trans_hard_cut_zero` | 68 |
| S011 | B03 | `[683, 750)` | 2.23s | `blender` | `trans_hard_cut_zero` | 67 |
| S012 | B04 | `[750, 848)` | 3.27s | `threejs` | `trans_hard_cut_zero` | 98 |
| S013 | B04 | `[848, 945)` | 3.23s | `threejs` | `trans_hard_cut_zero` | 97 |
| S014 | B04 | `[945, 1013)` | 2.27s | `blender` | `trans_hard_cut_zero` | 68 |
| S015 | B04 | `[1013, 1080)` | 2.23s | `blender` | `trans_hard_cut_zero` | 67 |
| S016 | B05 | `[1080, 1174)` | 3.13s | `threejs` | `trans_hard_cut_zero` | 94 |
| S017 | B05 | `[1174, 1267)` | 3.10s | `threejs` | `trans_hard_cut_zero` | 93 |
| S018 | B05 | `[1267, 1339)` | 2.40s | `remotion` | `trans_hard_cut_zero` | 72 |
| S019 | B05 | `[1339, 1410)` | 2.37s | `remotion` | `trans_hard_cut_zero` | 77 |
| S020 | B06 | `[1410, 1492)` | 2.73s | `threejs` | `trans_whip_pan_cutaway_6f` | 88 |
| S021 | B06 | `[1492, 1574)` | 2.73s | `threejs` | `trans_hard_cut_zero` | 82 |
| S022 | B06 | `[1574, 1672)` | 3.27s | `blender` | `trans_hard_cut_zero` | 98 |
| S023 | B06 | `[1672, 1770)` | 3.27s | `blender` | `trans_hard_cut_zero` | 98 |
| S024 | B07 | `[1770, 1857)` | 2.90s | `blender` | `trans_hard_cut_zero` | 87 |
| S025 | B07 | `[1857, 1944)` | 2.90s | `blender` | `trans_hard_cut_zero` | 87 |
| S026 | B07 | `[1944, 2022)` | 2.60s | `threejs` | `trans_hard_cut_zero` | 78 |
| S027 | B07 | `[2022, 2100)` | 2.60s | `threejs` | `trans_hard_cut_zero` | 78 |
| S028 | B08 | `[2100, 2183)` | 2.77s | `threejs` | `trans_hard_cut_zero` | 83 |
| S029 | B08 | `[2183, 2265)` | 2.73s | `threejs` | `trans_hard_cut_zero` | 82 |
| S030 | B08 | `[2265, 2333)` | 2.27s | `blender` | `trans_hard_cut_zero` | 68 |
| S031 | B08 | `[2333, 2400)` | 2.23s | `blender` | `trans_hard_cut_zero` | 79 |
| S032 | B09 | `[2400, 2479)` | 2.63s | `blender` | `trans_cross_dissolve_12f` | 91 |
| S033 | B09 | `[2479, 2557)` | 2.60s | `blender` | `trans_hard_cut_zero` | 78 |
| S034 | B09 | `[2557, 2644)` | 2.90s | `threejs` | `trans_hard_cut_zero` | 87 |
| S035 | B09 | `[2644, 2730)` | 2.87s | `threejs` | `trans_hard_cut_zero` | 86 |
| S036 | B10 | `[2730, 2791)` | 2.03s | `remotion` | `trans_hard_cut_zero` | 61 |
| S037 | B10 | `[2791, 2852)` | 2.03s | `remotion` | `trans_hard_cut_zero` | 61 |
| S038 | B10 | `[2852, 2926)` | 2.47s | `blender` | `trans_hard_cut_zero` | 74 |
| S039 | B10 | `[2926, 3000)` | 2.47s | `blender` | `trans_hard_cut_zero` | 74 |

