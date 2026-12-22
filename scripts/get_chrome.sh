#!/usr/bin/env bash
# Only for machines where Remotion cannot download its own browser (a locked-down sandbox, a CI box). On a normal
# computer skip this: `npx remotion render` fetches Chrome itself on first use.
# Installs a Chromium that ships inside an npm package (registry.npmjs.org is usually reachable), unpacks it and prints
# the two settings render.py needs. Usage:  bash scripts/get_chrome.sh
set -euo pipefail
cd "$(dirname "$0")/.."
npm install --no-save --no-audit --no-fund --loglevel=error @sparticuz/chromium
CHROME=$(node --input-type=module -e 'import c from "@sparticuz/chromium"; console.log(await c.executablePath())')
echo "browser: $CHROME"
echo "render.py finds it by itself via /tmp/chromium (LD_LIBRARY_PATH=/tmp/al2023/lib is set for you), or pass --chrome $CHROME"
