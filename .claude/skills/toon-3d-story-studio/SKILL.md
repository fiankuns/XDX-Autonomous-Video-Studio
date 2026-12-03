---
name: toon-3d-story-studio
description: Build consistent 9:16 vertical 3D Toon storytelling animations combining OXNEET-style 3D squircle character rigs (curved 2D pop-on faces + anime FX) with enclosed 3D worlds, Normal+Depth Sobel ink outlines, Catmull-Rom spline + creep camera motion, 3D cutaway flow arrows, word-by-word karaoke captions, and blind 7-row QA scoring. Use whenever the user asks to create a 3D toon explainer short, "gaya OXNEET", "animasi 3D toon", "toon 3D story studio", a new episode using the locked studio style, or a 9:16 Three.js/Remotion cartoon video.
---
# toon-3d-story-studio

Produces consistent **9:16 vertical 3D Toon storytelling videos** (`1080x1920` MP4 or interactive Three.js WebGL stages) fusing:
1. **OXNEET 3D Character & Look** (3D rounded-squircle head, curved 2D pop-on anime faces, textured outfits, Normal+Depth Sobel ink outlines, enclosed warm-lit 3D rooms)
2. **Ricks-Style Motion & Set Discipline** (`engine/motion.js` spline + continuous creep camera, actable clause-by-clause script, dense 6-10 part sets, `tools/qa_motion.py`)
3. **What-If Cutaway & Blind QA Rater** (3D cross-section cutaways with flow arrows, `tools/rate_prep.py` + `references/RATER_PROMPT.md` 7-row scoring)

## 1. Locked Character Standard (100% OXNEET — Never Replace)

Always use the **OXNEET 3D Character Rig** (`engine/oxneet_rig.js`), never flat 2D billboards or bean-heads:
- **3D Rounded-Squircle Head**: Superellipsoid sphere (`w=0.68, h=0.56, d=0.52`), 3D sculpted hair cap/bangs/bun, and 3D accessories (glasses, caps).
- **Curved 2D Pop-On Face Decal**: Curved plane hugging the front of the head (`depthWrite: false`), switching expressions instantaneously (*stepped snap*: `deadpan`, `big_grin`, `shock`, `happy_arcs`, `skeptic`, `angry`, `rage`) plus pop-on anime FX (`sweat`, `dread`, `vein`, `steam`).
- **Tapered 3D Body & Noodle Limbs**: UV-mapped patterned clothing (`512px` CanvasTexture stripes, batik/daster, lab coat), flexible cylindrical arms/legs with **sitting leg pose** and **chubby/inflate belly morph** (`setChubby(0..1)`).

## 2. Locked World, Lighting & Ink Pipeline

- **Strict 9:16 Framing (`FOV 52°`)**: Size the 9:16 stage explicitly above any UI bar so zero props are cropped horizontally.
- **Enclosed 3D Rooms Only**: Never shoot against an empty black void. Every interior uses `buildEnclosedRoom()` (floor, ceiling, back + side walls, baseboards, windows/doors, contact shadows) plus `RoomEnvironment` IBL.
- **Normal + Depth Sobel Ink Line Art**: Run 3-pass rendering (Color+Depth -> View-Space Normals -> Sobel composite). **CRITICAL**: Add all transparent 2D face decals, anime FX, and glass meshes to `SKIP_NORMAL_MESHES` and hide them during the Normal pass to prevent black-box face artifacts.
- **Set Density Bar**: See `references/SET_QUALITY_BAR.md` — every set must have textured surfaces, layered props, and contact shadows (`addContactShadow`) beneath every prop and character.

## 3. Script, Camera & Cutaway Rules

- **Actable Beat-by-Beat Sync**: Follow `references/RICKS_RULEBOOK.md` — every spoken clause must trigger a literal visual action on screen (e.g., X-ray belly lens, chubby inflation, flipping calendar, or diving inside a 3D stomach cavity).
- **Continuous Motion (`engine/motion.js`)**: Use `camFromKeys` with Catmull-Rom `spline()` and subtle `creep` push-in so no frame is static, while using **instant camera cut-snaps** when switching sets so the camera never clips through walls.
- **3D Cutaways**: For science/mechanism explanations, transition into a 3D interior or cross-section block with animated flow particles/arrows and a compact GSAP telemetry pill.

## 4. Audio, Captions & QA Gate

1. **Voice & Timing**: Trim dead silence (`tools/tighten_voice.py`) without clipping words, then extract word timestamps (`tools/timing.py`) or waveform phrase bounds.
2. **Karaoke Captions**: Bold uppercase (`Anton` / `LilitaOne`) at lower safe third with thick dark stroke and `#ffd426` active-word highlight (`tools/captions.py` for `.ass` or synced HTML overlay).
3. **Pre-Delivery QA**: Run `tools/qa_motion.py` and `tools/rate_prep.py` + `references/RATER_PROMPT.md` (require `>= 7/10` on every row and `>= 56/70` total) before final delivery.
