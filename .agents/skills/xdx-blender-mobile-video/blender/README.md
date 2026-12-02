# Skrip bpy (diuji di Blender 4.0 lokal dan Blender 5.3 Android)

| File | Isi |
|---|---|
| `00_lib.py` | Helper tanpa `bpy.ops`: `mat`, `box`, `sphere`, `cyl`, `capsule`, `empty`, `col`, `srgb`, `_finish` |
| `01_env.py` | Reset scene, world langit Mars, tanah berdune, batu, habitat + airlock (kusen 1,78 m) |
| `02_raka.py` | `char_raka`: astronot oranye, helm kaca, ekspresi meringis, pose lompat |
| `03_piko.py` | `char_piko`: robot satu roda, layar wajah datar, lengan teleskopik |
| `04_cam_light_S001.py` | Kamera S001 9:16, 3 lampu, blocking lompat + percikan, render & warna (AgX Punchy) |

## Kirim ke HP lewat MCP
1. Chunk pertama — simpan library sebagai text datablock:
```python
import bpy
SRC = r'''<isi 00_lib.py>'''
t = bpy.data.texts.get("XDX_lib.py") or bpy.data.texts.new("XDX_lib.py")
t.clear(); t.write(SRC)
```
2. Setiap chunk berikutnya (`01`…`04`) diawali:
```python
import bpy
exec(bpy.data.texts["XDX_lib.py"].as_string(), globals())
```
3. Waktu di HP (Vivo X200 Pro): library 30 ms, env 93 ms, Raka 120 ms, PIKO 122 ms, kamera 39 ms.
