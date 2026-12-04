# EP AYAM · Kenapa ayam jago berkokok sebelum subuh?

Cerita sehari-hari di desa fiktif Sukamundur + humor absurd + edukasi berbasis riset (explainer), ±69 dtk, 9:16, tanpa HUD.

| File | Isi |
|------|-----|
| `script.txt` | 14 baris narasi, lint PASS (69,3 dtk) |
| `sources.md` | sumber tiap klaim (Shimmura & Yoshimura 2013; Shimmura dkk. 2015; Claes dkk. 2018) |
| `episode.js` | 3 set (KAMAR, KANDANG desa malam/subuh, LAB DESA), 28 shot AUTO, ayam jago prosedural (paruh, jengger, telinga) |

Pemeran: **Kuntod** (tokoh utama, `jhead`), **Banglil** (tokoh jahat, `banglil`), Pak Darto (`petani`), Dr. Nina (`ilmuwan`).

## Gerbang
- `lint_script.py`: PASS · `qa_framing.js`: 0 FAIL · `qa_motion.py`: lihat commit/percakapan
- Audio: SFX dari cue, tanpa narasi suara.

## Build ulang
```bash
SK=.claude/skills/toon-3d-story-studio
python3 $SK/tools/assemble.py projects/ep_ayam_toon build_ayam
python3 $SK/tools/node.py $SK/tools/qa_framing.js build_ayam build_ayam/qa.json
python3 $SK/tools/node.py $SK/tools/render.js build_ayam cues build_ayam/cues.json
python3 $SK/tools/sfx_from_cues.py build_ayam/cues.json build_ayam/sfx.wav
python3 $SK/tools/mix.py build_ayam/sfx.wav build_ayam/mix.wav
python3 $SK/tools/render_parallel.py build_ayam projects/ep_ayam_toon/renders/ep_ayam_kuntod.mp4 build_ayam/mix.wav --workers 4
```
Render (`renders/`) tidak di-commit.
