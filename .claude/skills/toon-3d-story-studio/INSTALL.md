# Instalasi toon-3d-story-studio v2

## Syarat (sekali per komputer)
- **Node.js 18+**, **Python 3.9+**, **ffmpeg** di PATH.
- Python: `pip install numpy soundfile` (opsional untuk transkrip suara: `pip install faster-whisper`).

## A. Google Antigravity (disarankan)
1. Ekstrak zip ini di mana saja, lalu buka terminal di folder hasil ekstrak (`toon-3d-story-studio/`).
2. Pasang ke workspace/proyek kamu:
   ```bash
   python3 install.py "C:/path/ke/workspace"      # Windows: py install.py "C:\path\ke\workspace"
   ```
   Hasilnya:
   - `<workspace>/.agent/skills/toon-3d-story-studio/` (skill + mesin + tools)
   - `<workspace>/.agent/workflows/toon-episode.md` (workflow, dipanggil dengan **`/toon-episode`**)
   - `npm install` + Chromium Playwright terpasang, lalu `doctor.py` harus mencetak `DOCTOR: PASS`.
3. Mau dipakai di semua workspace? `python3 install.py --global` → `~/.gemini/antigravity/skills/` + `global_workflows/`.
4. Di Antigravity, ketik di agent: **`/toon-episode Kenapa langit berwarna biru?`** (atau minta "buat video toon 3D tentang …"; skill terdeteksi dari deskripsinya).

> Catatan: lokasi folder skill/workflow Antigravity bisa berbeda antar versi. Jika `/toon-episode` tidak muncul, buka
> *Customizations → Workflows* di Antigravity dan pastikan folder `.agent/workflows` terbaca; jika skill tidak terdeteksi,
> workflow tetap berjalan karena menunjuk langsung ke `.agent/skills/toon-3d-story-studio/SKILL.md`.

## B. Claude Code
```bash
python3 install.py /path/ke/repo --claude     # juga menyalin ke <repo>/.claude/skills/toon-3d-story-studio
```

## Uji cepat setelah instal (±2 menit)
```bash
S=.agent/skills/toon-3d-story-studio
python3 $S/tools/assemble.py $S/templates/new_episode /tmp/toon_test
node $S/tools/qa_framing.js /tmp/toon_test          # harus: => PASS
node $S/tools/render.js /tmp/toon_test shots /tmp/toon_test/shots
```

## Isi paket
- `SKILL.md` — workflow bergerbang (Gate 1 naskah → Gate 2 framing → Gate 3 audio → Gate 4 kualitas akhir).
- `references/LESSONS_PREFLIGHT.md` — 27 perbaikan dari episode Kipas Angin dan di mana masing-masing kini otomatis.
- `engine/` — `core.js` (tampilan terkunci), `kit.js` (blok siap pakai + AUTO framing), `runtime.js` (sutradara + QA).
- `templates/new_episode/` — titik awal episode baru (semua kamera AUTO). `examples/kipas_angin/` — episode referensi 69 dtk.
- `tools/` — lint naskah, rakit, render, QA framing, SFX, mix, render paralel, QA gerak, persiapan rating.
