#!/usr/bin/env bash
# Build a ready-to-install skill zip: one folder (SKILL.md at its top) with the project data bundled in assets/.
# Usage (from repo root): bash skills/build_pack.sh [project_id]
set -euo pipefail
PROJ="${1:-mars_100_hari}"
SK=xdx-blender-mobile-video
ROOT="$(pwd)"
STAGE="$(mktemp -d)"
cp -r "skills/$SK" "$STAGE/$SK"
mkdir -p "$STAGE/$SK/assets"
cp -r "projects/$PROJ" "$STAGE/$SK/assets/$PROJ"
cp skills/workflows/*.md "$STAGE/$SK/assets/"
find "$STAGE" -name "__pycache__" -prune -exec rm -rf {} +
mkdir -p exports
rm -f "exports/$SK.zip"
(cd "$STAGE" && zip -qr "$ROOT/exports/$SK.zip" "$SK")
rm -rf "$STAGE"
echo "SKILL ZIP exports/$SK.zip"
