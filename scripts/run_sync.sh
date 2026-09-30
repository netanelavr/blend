#!/usr/bin/env bash
# Nightly sync + regenerate live PageBundles for Vite (IL, US, GB by default).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
export PYTHONPATH="${ROOT}/src${PYTHONPATH:+:$PYTHONPATH}"
COUNTRIES="${IMC_COUNTRIES:-IL,US,GB}"
python3 -m israel_music_charts sync --countries "$COUNTRIES" "$@"
python3 -m israel_music_charts export-page --countries "$COUNTRIES"
