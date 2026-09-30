#!/usr/bin/env bash
# Nightly sync + regenerate live IL PageBundle for the Vite app.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
export PYTHONPATH="${ROOT}/src${PYTHONPATH:+:$PYTHONPATH}"
python3 -m israel_music_charts sync "$@"
python3 -m israel_music_charts export-page --country IL
