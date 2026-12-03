# EP TES · Kipas Angin Tidak Mendinginkan Udara (30 s, 9:16)

Tes skill `toon-3d-story-studio` (Three.js + rig OXNEET + ink Sobel). Di luar pipeline XDX/Blender:
tidak ada mutasi scene Blender; render dilakukan atas permintaan langsung pengguna.

- Narasi: **tanpa suara** (pilihan pengguna), caption karaoke dengan timing terencana + SFX sintetis (`src/sfx.py`, tanpa musik eksternal).
- Fakta: kipas tidak menurunkan suhu udara; ia mempercepat penguapan keringat di kulit, dan motornya menambah sedikit panas
  ("fans cool people, not rooms") — https://www.energy.gov/energysaver/fans-cooling
- Render: `renders/` (di-gitignore). Rakit ulang: `cat src/head.html <template 186-314> <template 340-885> src/episode.js > episode.html`,
  sajikan via HTTP bersama `node_modules/three@0.164.1` + `@fontsource/anton` + `motion.js` skill, lalu `node src/render.js frames frames 0 900 30`.
