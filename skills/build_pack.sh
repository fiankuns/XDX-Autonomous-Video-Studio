#!/usr/bin/env bash
# Build the downloadable XDX skill + project pack (Claude Code + Antigravity layouts).
# Usage (from repo root): bash skills/build_pack.sh [project_id]
set -euo pipefail
PROJ="${1:-mars_100_hari}"
ROOT="$(pwd)"
OUTDIR="$ROOT/exports"
STAGE="$(mktemp -d "${TMPDIR:-$ROOT/.pack_tmp}.XXXX" 2>/dev/null || mktemp -d)"
PACK="$STAGE/xdx-studio-pack"
SK=xdx-blender-mobile-video

mkdir -p "$PACK" "$OUTDIR"
cp skills/PACK_README.md "$PACK/README.md"
for d in .claude/skills .agents/skills .agent/skills; do
  mkdir -p "$PACK/$d"
  cp -r "skills/$SK" "$PACK/$d/$SK"
done
for d in .agents/workflows .agent/workflows; do
  mkdir -p "$PACK/$d"
  cp skills/workflows/*.md "$PACK/$d/"
done
mkdir -p "$PACK/projects"
cp -r "projects/$PROJ" "$PACK/projects/$PROJ"
find "$PACK" -name "__pycache__" -prune -exec rm -rf {} +

ZIP="$OUTDIR/xdx-studio-pack_${PROJ}.zip"
rm -f "$ZIP"
(cd "$STAGE" && zip -qr "$ZIP" xdx-studio-pack)
rm -rf "$STAGE"
echo "PACK $ZIP"
