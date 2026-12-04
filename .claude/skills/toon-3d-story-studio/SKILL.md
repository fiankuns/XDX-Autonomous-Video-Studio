---
name: toon-3d-story-studio
description: Build 9:16 vertical 3D Toon story/explainer shorts (Indonesian narration, 55-75 s) on any topic with a locked OXNEET-style look (3D squircle heads with 2D pop-on faces, Sobel ink outlines, enclosed lit rooms, karaoke captions, HUD) using a reusable Three.js engine with auto-framing cameras and automatic framing/script/motion QA gates. Use whenever the user asks for a 3D toon explainer short, "gaya OXNEET", "animasi 3D toon", "toon 3D story studio", a new episode in the locked studio style, or a 9:16 Three.js cartoon video.
---
# toon-3d-story-studio v2 — any topic, no rework

Every fix from earlier productions is now built into the engine or checked by a gate, so a new topic only needs:
**`script.txt` (story) + `episode.js` (sets, props, acting, shots)**. Everything else comes from the engine or the tools.

```
engine/core.js      locked look: renderer, Sobel ink, OXNEET rig, rooms, labels      (do not edit per episode)
engine/kit.js       reusable: makeChar/act (OXNEET NPC rig + J-head hero rig), dress* room builders, props, arrows, AUTO framing, reg()
engine/runtime.js   director: SEG timing, captions, HUD/stamp, camera, cues, window.__qa
templates/head.html HUD + caption overlay (safe zones: HUD 0-150 px, captions 600-730 px of 960)
templates/new_episode/   copy this to start a new episode (script.txt + episode.js, all-AUTO cameras)
examples/kipas_angin/    full 69 s reference episode (3 sets, 17 shots)
setup.py            ENGINE INSTALLER: Node.js, ffmpeg, Python modules, three.js, Chromium (no admin)
setup.ps1 / setup.sh bootstrap that also installs Python if the machine has none
tools/              lint_script.py, assemble.py, render.js, qa_framing.js, render_parallel.py,
                    sfx_from_cues.py, mix.py, timing.py, seg_from_words.py, tighten_voice.py,
                    qa_motion.py (+motion.py), rate_prep.py, contact_sheet.py, doctor.py, toolenv.py
references/         LESSONS_PREFLIGHT.md (read first), RICKS_RULEBOOK.md, SET_QUALITY_BAR.md, RATER_PROMPT.md
```
`SKILL` below = this skill's folder. `EP` = the episode folder (e.g. `projects/<slug>/`). Run tools from anywhere with full paths (`node` = the one doctor reports; `python3` = `py -3` on Windows).

## Hard rules (never break)
1. Follow the stages in order. **A stage is done only when its gate prints PASS.** Do not render the full video before Gate 4 passes.
2. Do not edit `engine/*` or `templates/head.html` to make one episode work. Add per-topic code in `episode.js`; add reusable code to `kit.js` only when the user asks to improve the skill.
3. Cameras: use `AUTO([...subjects], {from, mode, pad, dist, lift})` keys. Hand-typed positions only for deliberate non-subject moves (a clock, a sign), and then the shot gets an explicit `focus`.
4. Register everything the viewer must see with `reg(name, obj)` (characters are registered by `makeChar`). Unregistered = unchecked.
5. Never ask the user to re-explain fixes from earlier episodes; they are in `references/LESSONS_PREFLIGHT.md`.
6. Paid voice (ElevenLabs etc.): state the credit cost and wait for the user's OK; generate one take only. Without a voice the video still ships (planned timing + SFX).
7. Do not commit renders, frames, audio or node_modules to git.

## Stage 0 — engines (automatic, once per machine)
1. `python3 SKILL/tools/doctor.py` (Windows: `py -3`). `DOCTOR: PASS` → go to Stage 1.
2. Otherwise run the installer yourself, do not ask the user to install things by hand: `python3 SKILL/setup.py` (add `--whisper` when a voiceover will be timed). It installs only what is missing, without admin rights: Python modules (numpy, soundfile, imageio-ffmpeg), a private ffmpeg in `SKILL/.runtime/bin`, a private Node.js 20 LTS in `SKILL/.runtime/node` (SHA-256 checked) when no Node 18+ exists, npm packages (three 0.164.1, Anton font, playwright) and Playwright Chromium. Then it re-runs doctor.
3. No Python at all → `powershell -ExecutionPolicy Bypass -File SKILL/setup.ps1` (Windows, uses winget) or `bash SKILL/setup.sh` (macOS/Linux).
4. All tools find the private engines themselves (`tools/toolenv.py`), so nothing has to be added to PATH. If a step still fails, show the user the exact error line from setup.py.

## Stage 1 — brief (ask at most once, then decide)
Settle: topic + the misconception/curiosity, the cast (1 kid protagonist + 1 explainer + optional payoff character), 2-3 sets (home/lab/cutaway via `dressLivingRoom`, `dressLab`, `dressCutaway`), length 55-75 s, voice yes/no. If the user already said it, don't ask.

## Stage 2 — research + script  → Gate 1
- Factual topics: put each claim with an `https://` source in `EP/sources.md`. No unverified facts.
- Write `EP/script.txt`: one spoken line per segment, natural Indonesian, no labels/placeholders. Story spine (enforced by lint):
  **HOOK** (named character + visible problem in frame 0, ≤16 words) → **question** ("Lho, kok bisa?") → **twist** ("Ternyata…") → **on-screen TEST** (ukur/uji/bandingkan, sebelum→sesudah) → mechanism (cutaway) → consequence → **callback ending** (character payoff line with "!", never a summary).
- **Gate 1:** `python3 SKILL/tools/lint_script.py EP/script.txt` → `PASS`.

## Stage 3 — build the episode
- `cp -r SKILL/templates/new_episode EP` (if starting fresh), keep `script.txt`, rewrite `episode.js`:
  - Sets: `makeSet(NAME)` + a `dress*()` builder (meets `SET_QUALITY_BAR.md` automatically), then topic props. Use kit props (`buildFan`, `buildGauge`, `buildMeltBowl`, `buildArrows`, `sign`, `buildTable`, `buildStool`, `buildCat`, `buildPlant`) or build from primitives with `named()` + `castAll()` + `addContactShadow()`.
  - Characters: `makeChar(set, name, opts, pos)`; every frame call `act(ch, t, mood, fx, {talk})` while on screen. Poses reset automatically each frame.
  - **Cast rule:** the MAIN character is always **Kuntod**, the J-head hero: `makeChar(set, name, { rig: 'jhead', outfit: 'singlet' | 'suit', suitTex }, pos)` (design sheet: `references/characters/hero_jhead_sheet.jpg`; big oval eyes, one buck tooth, middle-parted hair, white singlet + briefs). The OXNEET rig (default `rig`) is for NPCs only (parents, teachers, crew, scientists). Same API for both: `act()` moods, `place`, arms, fx, rage tint. The hero is ~1.86 m tall (`ch.headTop`) with a head wider than the body on the viewer's left (chin lobe): give doorways/ducts `ch.headTop + 0.2` clearance and keep him ≥0.4 m from walls; helmets need a sphere r ≈ 0.64 centred at headPivot (−0.05, 0.56, 0).
  - **Recurring VILLAIN Banglil** (owner's design; the antagonist who blocks/tricks Kuntod): `makeChar(set, 'banglil', { rig: 'banglil' }, pos)`: tall rounded-slab head, black crew cut, big eyes, TWO buck teeth (resting face = toothy smile), one huge muscled arm (`armL`, heart "MAMA" tattoo on its outer side) + one skinny arm, grey-blue tank top + pink bra, white tutu, fishnet legs, pink heels. ~1.79 m (`ch.headTop`). Same API as the other rigs. Keep the design free of real party logos/slogans.
  - **Supporting cast (20, `engine/cast.js`)**: appear only when the topic calls for them; Kuntod (hero) and Banglil (villain) stay the recurring pair. `makeChar(set, name, { rig: KEY }, pos)` with KEY = `dokter` (kesehatan), `guru` (sekolah), `polisi` (hukum/lalu lintas), `petani` (pangan/desa), `nelayan` (laut), `koki` (makanan), `ilmuwan` (sains), `bos` (kantor/gaji), `satpam` (keamanan), `ojol` (kota/transportasi), `pedagang` (pasar/ekonomi), `tukang` (bangunan), `pemadam` (bencana), `pilot` (perjalanan), `atlet` (olahraga), `raja` (sejarah/dongeng), `nenek` (keluarga), `bocah` (anak-anak), `pocong` (horor; no visible arms/legs), `alien` (luar angkasa). Each has a unique head silhouette, face (eyes/brows/teeth/moustache) and outfit + props; same API/moods as the hero. `castList()` lists them; `ch.headTop` includes hats. New cast members = a new entry in `CAST_SPECS` (head outline right-half points, hair cap, eyes/mouth style, outfit canvas, `extra(c)` props).
  - Per-set `update(t, sh)`: one `if/else` branch per narration segment: action + expression + `setHud(...)` (+ `setStamp` on the punch). Return camera shake (0..1) for impacts.
  - `EP.shots`: one shot per line or per ≤6 s (split long lines at `[seg, 0.5]`), anchored `at: [seg, u]`, AUTO keys with different `from`/`mode` at start and end so the camera always moves. Cut to another set for every new idea.
  - `EP.cues`: SFX names at `S(seg,u)` times (whoosh on every cut is automatic). Names: `sfx_from_cues.py` header.
- Living environment: room dressers add dust, curtains, clock, pet idle automatically; add at least one moving prop per shot (arrows, spinning, bobbing).

## Stage 4 — preview + framing → Gate 2
- `python3 SKILL/tools/assemble.py EP` → `EP/build/episode.html` (planned timing from script.txt, or `EP/seg.json` if a voice exists).
- `python3 SKILL/tools/node.py SKILL/tools/render.js EP/build shots EP/build/shots` + `python3 SKILL/tools/contact_sheet.py EP/build/shots EP/build/storyboard.png` → **look at the image**: story readable per shot? faces visible? one idea per shot?
- **Gate 2:** `python3 SKILL/tools/node.py SKILL/tools/qa_framing.js EP/build EP/build/qa.json` → `PASS` (0 FAIL). Fix loop for each FAIL:
  `CROPPED`/`OFF_FRAME` → raise `pad`, use `mode:'wide'`, or change `from`; `OCCLUDED by X` → change `from` so X is not between camera and subject, or move X; `TOO_CLOSE` → `dist` up; `CAM_OUTSIDE_SET` → lower `dist`/`pad`; `UNDER_CAPTION`/`UNDER_HUD` → only with hand keys: use AUTO. Re-run until PASS. Then fix WARNs that the storyboard shows are real.

## Stage 5 — audio → Gate 3
- Voice (optional, after user OK): generate → `tighten_voice.py` → `timing.py voice script.txt` → `seg_from_words.py script.txt words.json EP/seg.json` → re-run Stage 4 assemble + Gate 2 (shots re-time themselves).
- `python3 SKILL/tools/node.py SKILL/tools/render.js EP/build cues EP/build/cues.json` → `python3 SKILL/tools/sfx_from_cues.py EP/build/cues.json EP/build/sfx.wav` → `python3 SKILL/tools/mix.py EP/build/sfx.wav EP/build/mix.wav [voice.wav]`.
- **Gate 3:** mix exists, no `WARN unknown cue`, loudness printed by `rate_prep.py` later is -14..-20 LUFS.

## Stage 6 — render
`python3 SKILL/tools/render_parallel.py EP/build EP/renders/<slug>.mp4 EP/build/mix.wav --workers 3` (set `TOON_GPU=1` on a PC with a GPU for speed).

## Stage 7 — final QA → Gate 4, deliver
- `python3 SKILL/tools/qa_motion.py EP/renders/<slug>.mp4` (motion/dead-frame targets) and `python3 SKILL/tools/rate_prep.py EP/renders/<slug>.mp4` then score with `references/RATER_PROMPT.md` (every row ≥7/10, total ≥56/70).
- **Gate 4:** both pass → deliver the MP4 + a thumbnail (`ffmpeg -ss <punch time> -i video -frames:v 1 thumb.jpg`). If a row fails, fix in `episode.js` and re-run from Stage 4 — never patch the video.
