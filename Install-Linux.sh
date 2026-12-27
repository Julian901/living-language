#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
command -v python3.12 >/dev/null 2>&1 || { echo 'Install Python 3.12 and python3.12-venv first.' >&2; exit 1; }
command -v node >/dev/null 2>&1 || { echo 'Install Node.js 24 LTS for Linux first.' >&2; exit 1; }
# Existing Windows environments are retained. A separate Linux environment is created.
python3.12 scripts/install_generator.py "$@"
echo 'Ready. Run bash Start-Generator.sh and, in another terminal, bash Start-Game.sh.'
