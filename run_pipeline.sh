#!/usr/bin/env bash
# Everything that can run without a render, for one project.   usage: bash run_pipeline.sh projects/<name> [--lang hi] [--model medium] [--tts]
#   --tts   make the narration from script.txt first (scripts/tts.py; edge-tts if online, espeak-ng offline)
# Then: align -> first-draft story.json (only if there is none) -> build -> storyboard files.
# Next steps (render the storyboard, review, sounds, mix, final render) are in SKILL.md.
set -euo pipefail
P="${1:?usage: bash run_pipeline.sh projects/<name> [--lang hi] [--model medium] [--tts]}"; shift || true
LANG_="en"; MODEL="small"; TTS=0
while [ $# -gt 0 ]; do case "$1" in --lang) LANG_="$2"; shift 2;; --model) MODEL="$2"; shift 2;; --tts) TTS=1; shift;; *) echo "unknown option $1"; exit 1;; esac; done
PY="${PY:-$( [ -x .venv/bin/python ] && echo .venv/bin/python || echo python3 )}"
mkdir -p "$P/audio"
[ "$TTS" = 1 ] && $PY scripts/tts.py "$P/script.txt" "$P/audio/narration.wav" --lang "$LANG_"
$PY scripts/align.py "$P/audio/narration.wav" "$P/script.txt" "$P/words.json" --lang "$LANG_" --model "$MODEL"
$PY scripts/voice_check.py "$P/audio/narration.wav" "$P/words.json" || true
[ -f "$P/story.json" ] || $PY scripts/make_story.py "$P"
npx tsx scripts/build-video.ts "$P"
npx tsx scripts/storyboard.ts "$P"
