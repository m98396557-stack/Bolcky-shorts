#!/usr/bin/env bash
# Sounds -> mix -> final render -> checks, for one project. Needs narration + words.json + final.json (run_pipeline.sh).
# usage: bash render_final.sh projects/<name> [--music file.wav] [--offline]
#   --offline  synthesise missing story-world sounds (scripts/sfx_synth.py) instead of downloading them (sfx_fetch.py)
# On a machine with a GPU: set BUDGET=0 for one uninterrupted render. In a sandbox the render is resumable: run again until DONE.
set -euo pipefail
P="${1:?usage: bash render_final.sh projects/<name> [--music file.wav] [--offline]}"; shift || true
N="$(basename "$P")"; MUSIC=""; OFFLINE=0
while [ $# -gt 0 ]; do case "$1" in --music) MUSIC="--music $2"; shift 2;; --offline) OFFLINE=1; shift;; *) echo "unknown option $1"; exit 1;; esac; done
PY="${PY:-$( [ -x .venv/bin/python ] && echo .venv/bin/python || echo python3 )}"
if [ ! -f "public/audio/$N.wav" ]; then
  if [ -f "$P/sfx_wanted.json" ]; then
    if [ "$OFFLINE" = 1 ]; then $PY scripts/sfx_synth.py sfx; else $PY scripts/sfx_fetch.py "$P/sfx_wanted.json" sfx || $PY scripts/sfx_synth.py sfx; fi
  else $PY scripts/sfx_synth.py sfx; fi
  $PY scripts/mix_audio.py "$P/audio/narration.wav" "$P/words.json" "public/audio/$N.wav" --sounds "$P/sounds.json" --sfx-dir sfx $MUSIC
fi
$PY scripts/render.py "$P/final.json" "out/$N.mp4" --budget "${BUDGET:-240}" ${SCALE:+--scale $SCALE} | tee /tmp/final_render.log
grep -q "^DONE" /tmp/final_render.log || exit 0
$PY scripts/verify_final.py "out/$N.mp4" "$P" "out/${N}_verify.jpg"
$PY scripts/qa_score.py score "out/$N.mp4" lab/target/profile.json "out/${N}_qa"
