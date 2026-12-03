# Instalasi toon-3d-story-studio v2

Semua mesin yang dibutuhkan dipasang otomatis oleh skill: **Node.js, ffmpeg, modul Python (numpy, soundfile),
three.js + font Anton, Playwright + Chromium** (opsional: faster-whisper). Tidak perlu hak admin; Node dan ffmpeg
dipasang privat di dalam folder skill (`.runtime/`) bila belum ada di komputer.

## A. Google Antigravity (disarankan)
1. Ekstrak zip, buka terminal di folder `toon-3d-story-studio/`.
2. Pasang ke workspace (sekaligus memasang semua mesin):
   ```bash
   python3 install.py "C:/path/ke/workspace"        # Windows: py install.py "C:\path\ke\workspace"
   ```
   - skill  → `<workspace>/.agent/skills/toon-3d-story-studio/`
   - workflow → `<workspace>/.agent/workflows/toon-episode.md` (panggil dengan **`/toon-episode`**)
   - mesin → `setup.py` jalan otomatis, diakhiri `DOCTOR: PASS`
   - Untuk semua workspace: `python3 install.py --global` (`~/.gemini/antigravity/skills/` + `global_workflows/`).
3. Komputer belum punya Python? Jalankan dulu bootstrap di folder hasil ekstrak:
   - Windows (PowerShell): `powershell -ExecutionPolicy Bypass -File setup.ps1` → pasang Python 3.12 via winget + semua mesin
   - macOS/Linux: `bash setup.sh` → pasang Python via brew/apt/dnf/pacman + semua mesin
   lalu lanjut langkah 2.
4. Di Antigravity: **`/toon-episode Kenapa langit berwarna biru?`**. Jika mesin hilang/rusak, agen menjalankan `setup.py` sendiri (Stage 0).

> Lokasi folder skill/workflow Antigravity bisa berbeda antar versi. Jika `/toon-episode` tidak muncul, cek
> *Customizations → Workflows*; workflow tetap jalan karena menunjuk langsung ke `.agent/skills/toon-3d-story-studio/`.

## B. Claude Code
`python3 install.py /path/ke/repo --claude` (juga menyalin ke `<repo>/.claude/skills/toon-3d-story-studio`).

## Perintah mesin
| Perintah (di folder skill) | Fungsi |
|---|---|
| `python3 setup.py` | pasang semua yang belum ada, lalu cek |
| `python3 setup.py --check` | hanya cek (`tools/doctor.py`) |
| `python3 setup.py --whisper` | + faster-whisper (sinkron kata dari rekaman suara) |
| `python3 setup.py --no-browser` | lewati unduhan Chromium |
| `python3 setup.py --portable-node` | paksa Node privat walau Node sistem ada |
Uninstall mesin: hapus folder `.runtime/` dan `node_modules/` di folder skill.

## Uji cepat (±2 menit)
```bash
S=.agent/skills/toon-3d-story-studio
python3 $S/tools/assemble.py $S/templates/new_episode toon_test
python3 $S/tools/node.py $S/tools/qa_framing.js toon_test                  # => PASS
```
