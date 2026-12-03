# XDX install notes for cartoon-3d-short

Upstream: https://github.com/mromidev/claude-animated-shorts (MIT, © 2026 Mr omi), commit `e3b817b6afc6cd413466d43f11ba31209e034bbf`.
Installed as a project skill so every session of this repo loads it.

## Layout in this repo
- Skill: `.claude/skills/cartoon-3d-short/` (SKILL.md, templates, reports).
- Reference frames/sheets: **not in git** (private style-study material, SKILL.md forbids publishing them).
  Fetch them with `scripts/install_cartoon_short_skill.sh` (also runs `npm ci` and installs numpy/scipy).
- Remotion project = repo root: `src/index.ts`, `src/Root.tsx` (composition `BridgeShort`), `src/videos/bridge/`
  (copy of `templates/bridge/`), `tsconfig.json`, `public/bridge/kenney/` (Kenney CC0 GLBs, gitignored).

## Dependencies (pinned in package.json)
remotion / @remotion/three / @remotion/bundler / @remotion/renderer / @remotion/cli 4.0.547, three 0.187.0,
@react-three/fiber 9.8.2, postprocessing 6.39.6, **@react-three/postprocessing 3.0.4**, typescript, ffmpeg, Python numpy + scipy.

## Patches vs upstream
1. `templates/scripts/bridge-stills.mjs`: upstream hard-codes Windows Chrome + ANGLE. Now uses `BRIDGE_CHROME` /
   `BRIDGE_GL` env vars, defaulting on Linux to `/opt/pw-browsers/chromium` + `swiftshader` (CPU WebGL).
2. Keep `@react-three/postprocessing` at **3.0.x**. In 3.2.x the EffectComposer is built over several async
   re-renders, after Remotion's single `advance()` per frame, so every still/frame came out blank (only the CSS
   background). 3.0.4 builds it synchronously and renders correctly.

## Kenney props
`world.ts` loads 26 GLBs from `public/bridge/kenney/` (Nature Kit + Fantasy Town Kit, CC0 from kenney.nl).
Missing files are skipped (no trees/stalls/windmill). Download the kits and copy the named `.glb` files there.

## Verified (cloud container, CPU)
`npx tsc --noEmit` clean; `node .claude/skills/cartoon-3d-short/templates/scripts/bridge-stills.mjs out/bridge/x_ 100,400 0.5`
renders the bridge short (~12 s per still at 0.5 scale on SwiftShader).

## Note for this studio
SKILL.md carries the upstream author's own rules (English only, no captions, Opus verifier, 2K export).
For Indonesian XDX videos, override "English only" in the request; the look pipeline is unchanged.
