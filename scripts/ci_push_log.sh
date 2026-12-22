#!/usr/bin/env bash
# CI helper: on failure, publish ci.log to the orphan branch `ci-logs` so the author can read it without opening GitHub (raw.githubusercontent.com).
# usage: bash scripts/ci_push_log.sh <job name>
set -u
[ -f ci.log ] || { echo "no ci.log"; exit 0; }
J="${1:-job}"; D="$(mktemp -d)"; cp ci.log "$D/$J.log"; tail -c 200000 ci.log > "$D/$J.tail.log"
cd "$D" && git init -q && git checkout -q -b ci-logs && git config user.email ci@example.com && git config user.name ci && git add . && git commit -qm "log $J run $GITHUB_RUN_ID" \
  && git push -q -f "https://x-access-token:${GITHUB_TOKEN}@github.com/${GITHUB_REPOSITORY}.git" ci-logs || echo "could not push log"
