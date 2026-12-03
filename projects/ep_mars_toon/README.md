# EP MARS · 100 Hari di Mars (toon-3d-story-studio v2 test)

Episode kedua yang dibangun dengan skill `toon-3d-story-studio` v2 (alur bergerbang, kamera AUTO), untuk menguji bahwa workflow bekerja pada topik baru tanpa revisi manual.

| File | Isi |
|------|-----|
| `script.txt` | 14 baris narasi (satu baris = satu segmen), lint PASS, ±74 dtk |
| `sources.md` | sumber setiap klaim (NASA NSSDC, Space Place, Hassler 2014, NASA HRP, JPL MOXIE, NASA comm delay) |
| `episode.js` | 3 set (PERMUKAAN MARS, HABITAT HAB-1, LAB MARS), Kuntod (astronot fiktif) + PIKO (robot), 22 shot AUTO |

Tokoh utama: **Kuntod** (rig J-head studio, `rig: 'jhead'`); kru NPC memakai rig OXNEET; PIKO dari `projects/mars_100_hari/package/character_bible.md` (paket itu tidak diubah).

## Gerbang
- Gate 1 `lint_script.py`: PASS
- Gate 2 `qa_framing.js`: 0 FAIL (171 sampel, 22 shot). Sisa WARN adalah Kuntod berdiri di atas timbangan (memang disengaja).
- Gate 3: mix SFX dari cue, tanpa narasi suara (kredit ElevenLabs menunggu reset)
- Gate 4 `qa_motion.py`: lihat hasil di commit / percakapan

## Build ulang
```bash
SK=.claude/skills/toon-3d-story-studio
python3 $SK/tools/assemble.py projects/ep_mars_toon build_mars
python3 $SK/tools/node.py $SK/tools/qa_framing.js build_mars build_mars/qa.json
python3 $SK/tools/node.py $SK/tools/render.js build_mars cues build_mars/cues.json
python3 $SK/tools/sfx_from_cues.py build_mars/cues.json build_mars/sfx.wav
python3 $SK/tools/mix.py build_mars/sfx.wav build_mars/mix.wav
python3 $SK/tools/render_parallel.py build_mars projects/ep_mars_toon/renders/ep_mars_toon.mp4 build_mars/mix.wav --workers 4
```
Render (`renders/`) tidak di-commit.
