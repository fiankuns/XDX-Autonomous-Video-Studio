# LESSONS_PREFLIGHT — every fix from production, and where it now lives

Read once before Stage 3. Each item was a real bug or audit finding (episode "Kipas Angin", v1→v3).
"Engine" = fixed for every topic automatically. "Gate" = a tool fails if you repeat it. "Rule" = you must do it in episode.js.

| # | Problem we had | Now handled by | Type |
|---|----------------|----------------|------|
| 1 | Faces too dark, ink lines thin/muddy | `kit.js` camera fill light; Sobel `px = 1.7/uRes` in core | Engine |
| 2 | Ceiling/walls cast shadows → key light blocked | room dressers call `recvAll` (receive only); props/chars `castAll` | Engine |
| 3 | Caption words merged ("ESKRIMNYA") / jumping scale | runtime joins word spans with real spaces, no scale on highlight | Engine |
| 4 | Captions out of sync after voice | shots/keys/cues anchored to `[segment, fraction]`; `seg.json` re-times all | Engine |
| 5 | Melting ice cream clipped through the bowl | `buildMeltBowl` melts inside, drips out, puddle grows | Engine |
| 6 | Airflow arrows passed through props | `buildArrows(..., {lanes})` offsets around props | Engine (use lanes) |
| 7 | Internal parts hidden inside a cutaway block | `dressCutaway` returns `face` z: put visible parts on the cut face | Rule |
| 8 | Steam/vapor rendered grey | effects use `MeshBasicMaterial({toneMapped:false})` + `markSkipNormal` | Rule |
| 9 | Character cropped at frame edge (Ibu in ending, Dodi in hook, Dokter in lab intro) | `AUTO()` framing in the safe zone + `qa_framing` CROPPED/OFF_FRAME | Engine + Gate |
| 10 | Props hiding subjects (tent card in front of ice cream, thermometer in front of motor) | `qa_framing` OCCLUDED with blocker name | Gate |
| 11 | Important prop under the HUD (chalkboard, meter) | `dressLab` board is low; AUTO keeps subjects below 150 px; `UNDER_HUD` warn | Engine + Gate |
| 12 | Sign always clashing with captions | AUTO keeps subjects above 595 px; `UNDER_CAPTION` warn; facts go in the HUD | Engine + Gate |
| 13 | 9:16 is narrow (horizontal half-FOV ≈ 15°): two characters far apart never fit | AUTO computes distance; staging rule: keep interacting characters < 1.5 m apart | Engine + Rule |
| 14 | Camera inside a wall | `BOUNDS` per set; AUTO clamps; `CAM_OUTSIDE_SET` fail | Engine + Gate |
| 15 | Leftover poses from the previous beat (arm stuck up) | runtime calls `rest()` on every character each frame | Engine |
| 16 | Dead faces (no blink, no lip flap); rage tint lost while talking | `act()` adds blink + talk flaps, keeps rage tint | Engine |
| 17 | `dread` FX overlaps the kid's bangs | `act()` drops `dread` for role `anak` | Engine |
| 18 | Weak hook (greeting / no character) | `lint_script` hook rules | Gate |
| 19 | Ending was a summary, not a payoff | `lint_script` callback rule (character line with "!") | Gate |
| 20 | Lab test unclear | `lint_script` requires an on-screen TEST line; rule: show both states side by side + HUD value + stamp | Gate + Rule |
| 21 | Too short (30 s) for the story | `lint_script` 55-75 s window from planned timing | Gate |
| 22 | Static stretches | per-shot keys must differ (AUTO start ≠ end), fov creep + handheld in runtime, `LIFE` tickers, `qa_motion` | Engine + Gate |
| 23 | Local HTTP server died between renders (ERR_CONNECTION_REFUSED) | `lib_page.js` serves the build itself on a free port | Engine |
| 24 | CDN (jsdelivr) blocked → blank page | three + font from local `node_modules` via importmap | Engine |
| 25 | Contact sheets out of order | `contact_sheet.py` sorts numerically | Engine |
| 26 | `qa_motion.py` needed a missing OpenCV helper | `tools/motion.py` (numpy only) | Engine |
| 27 | Paid voice credits too low mid-project | Rule 6: check credits + cost first, ship without voice if needed, re-time later with `seg.json` | Rule |
| 28 | Engines missing on a new PC (Node, ffmpeg, Chromium, Python modules) | `setup.py` installs them (private Node/ffmpeg, no admin); `doctor.py` checks | Engine |

## Staging rules that make AUTO framing succeed first time
- Put interacting subjects within ~1.5 m of each other and at similar depth; a far-apart pair forces a wide, tiny shot.
- Keep foreground clutter (tent cards, signs, cables) off the line between the usual camera side (+z) and the subject.
- Signs/labels: on walls or behind subjects, max 3-6 per video; numbers go in the HUD.
- Each AUTO move: change `from` by ≥0.2 or `mode` between start and end key so the frame keeps moving.
