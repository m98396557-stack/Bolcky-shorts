#!/usr/bin/env bash
# Renders one frame per shot (resumable; run it again until it prints DONE) and lays them out as a labelled sheet.
# usage: bash render_storyboard.sh projects/<name> [--scale 0.5]
set -euo pipefail
P="${1:?usage: bash render_storyboard.sh projects/<name> [--scale 0.5]}"; shift || true
N="$(basename "$P")"
PY="${PY:-$( [ -x .venv/bin/python ] && echo .venv/bin/python || echo python3 )}"
$PY scripts/render.py "$P/storyboard.json" "out/${N}_board.mp4" "$@" | tee /tmp/board_render.log
grep -q "^DONE" /tmp/board_render.log || exit 0
$PY scripts/board_sheet.py "$P" "out/${N}_board_frames" "out/${N}_storyboard.jpg"
$PY scripts/qa_score.py frames "out/${N}_board_frames" lab/target/profile.json
