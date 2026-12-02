# Paket XDX Studio — Skill Workflow + Data "100 Hari di Mars"

Paket ini berisi skill workflow untuk **Claude Code** dan **Google Antigravity**, plus semua data proyek `mars_100_hari` sampai tahap style frame dan tes render di HP.

## Isi paket
```
xdx-studio-pack/
├── README.md                     ← file ini
├── .claude/skills/xdx-blender-mobile-video/   ← skill untuk Claude Code
├── .agents/skills/xdx-blender-mobile-video/   ← skill untuk Antigravity (versi baru)
├── .agent/skills/xdx-blender-mobile-video/    ← skill untuk Antigravity versi lama
├── .agents/workflows/xdx-lanjut-mars-100-hari.md   ← workflow /xdx-lanjut-mars-100-hari
├── .agent/workflows/xdx-lanjut-mars-100-hari.md    ← sama, untuk Antigravity versi lama
└── projects/mars_100_hari/
    ├── SESSION_LOG.md            ← status, keputusan, sumber, langkah berikutnya
    ├── payload_v1.json           ← riset + naskah + storyboard (input kompiler)
    ├── package/                  ← paket pra-produksi 13 item + approval_record + project_state
    ├── blender/                  ← skrip bpy (env, Raka, PIKO, kamera S001)
    ├── audio/narasi_elevenlabs.md   ← naskah narasi Zephlyn + tag Eleven v3
    ├── style_frames/             ← gambar dari Blender HP (512 px)
    └── tests/option2/            ← tes render di HP 356×633 + upscale 1080×1920
```

Setiap folder skill berisi `SKILL.md`, `scripts/` (catat persetujuan, uji Blender lokal, decode frame base64, upscale) dan `blender/` (skrip bpy + panduan kirim ke HP).

## Cara pasang
1. Ekstrak zip **di root repo** `XDX-Autonomous-Video-Studio` (folder yang berisi `AGENTS.md`). Folder `projects/mars_100_hari` akan menimpa versi yang sama.
2. **Claude Code:** skill terbaca otomatis dari `.claude/skills/`. Panggil dengan meminta "lanjutkan proyek mars_100_hari".
3. **Antigravity:** skill terbaca dari `.agents/skills/` (atau `.agent/skills/` di versi lama). Panggil `/xdx-blender-mobile-video` atau workflow `/xdx-lanjut-mars-100-hari`. Untuk skill global, salin folder skill ke folder skill global Antigravity di `~/.gemini/` (lokasinya berbeda per versi; cek dokumentasi Antigravity).
4. Hubungkan server MCP XDX Blender di pengaturan MCP agen Anda (Claude Code atau Antigravity). Token jangan disimpan di repo atau ditempel di chat.
5. Di HP: Blender → Sidebar (N) → MCP for Blender → Connect Outbound Relay.

## Catatan
- Persetujuan `app-0e079c6485d24570` berlaku 24 jam (sampai 2026-12-03 19:49 UTC). Setelah itu kirim ulang perintah `XDX-APPROVE ...` sebelum lanjut produksi.
- `<SKILL_DIR>` di `SKILL.md` = lokasi folder skill yang Anda pakai.
- Semua perintah dijalankan dari root repo.
