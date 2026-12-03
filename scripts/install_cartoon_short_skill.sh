#!/usr/bin/env bash
# Fetch the private reference frames/sheets of the cartoon-3d-short skill (not committed: style study only)
# and install npm/pip dependencies. Upstream: https://github.com/mromidev/claude-animated-shorts (MIT).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SKILL="$ROOT/.claude/skills/cartoon-3d-short"
COMMIT="e3b817b6afc6cd413466d43f11ba31209e034bbf"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
git clone --quiet https://github.com/mromidev/claude-animated-shorts "$TMP/src"
git -C "$TMP/src" checkout --quiet "$COMMIT"
mkdir -p "$SKILL/references"
cp -r "$TMP/src/references/frames" "$TMP/src/references/sheets" "$SKILL/references/"
(cd "$ROOT" && npm ci)
python3 -m pip install --quiet numpy scipy
echo "cartoon-3d-short: frames, sheets and dependencies installed"
