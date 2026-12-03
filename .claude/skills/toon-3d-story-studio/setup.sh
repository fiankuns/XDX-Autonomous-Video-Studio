#!/usr/bin/env bash
# macOS / Linux bootstrap: installs Python 3 if missing (brew / apt / dnf / pacman), then runs setup.py (engines).
# Usage: bash setup.sh [extra setup.py flags]
set -e; cd "$(dirname "$0")"
ok() { command -v python3 >/dev/null && python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3,9) else 1)'; }
if ! ok; then
  echo "== Python 3.9+ not found -> installing"
  SUDO=""; [ "$(id -u)" -ne 0 ] && command -v sudo >/dev/null && SUDO=sudo
  if   command -v brew    >/dev/null; then brew install python
  elif command -v apt-get >/dev/null; then $SUDO apt-get update && $SUDO apt-get install -y python3 python3-pip python3-venv
  elif command -v dnf     >/dev/null; then $SUDO dnf install -y python3 python3-pip
  elif command -v pacman  >/dev/null; then $SUDO pacman -Sy --noconfirm python python-pip
  else echo "Install Python 3.9+ from https://www.python.org/downloads/ and re-run."; exit 1; fi
fi
exec python3 setup.py "$@"
