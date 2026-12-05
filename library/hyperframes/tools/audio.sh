#!/usr/bin/env bash
# Render the music bed and SFX for a papercut HyperFrames project from its cues.json (written by build.py).
#   usage: library/hyperframes/tools/audio.sh <hyperframes project> [bed]
#   bed: a preset in library/audio/beds (default: hf-episode.json "bed", else marimba-G-116)
#   needs node, a Chrome or Chromium (CHROME_PATH to override) and puppeteer-core: in the project, in the library
#   template (npm ci there), or on NODE_PATH. Writes <project>/assets/audio/music.wav and fx.wav; run build.py again after.
set -euo pipefail
H=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd); LIB=$(dirname "$H")
P=$(cd "${1:?usage: audio.sh <hyperframes project> [bed]}" && pwd)
BED=${2:-$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1])).get("bed","marimba-G-116"))' "$P/hf-episode.json")}
if [ -f "$LIB/env.sh" ]; then . "$LIB/env.sh"; fi
if [ -z "${CHROME_PATH:-}" ] && C=$(papercut_find_chrome 2>/dev/null); then export CHROME_PATH=$C; fi
cd "$P" && node "$LIB/audio/render.mjs" --cues cues.json --bed "$BED" --out assets/audio
