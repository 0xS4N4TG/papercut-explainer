#!/usr/bin/env bash
# Scaffold a papercut HyperFrames project inside an episode folder.
#   usage: library/hyperframes/new_episode.sh <episode dir> ["Title"]
#   makes <episode>/hyperframes/ with hf-episode.json, scenes/ (one example scene), package.json (pinned CLI) and
#   hyperframes.json. Never overwrites a file that is there. The episode's narration/ and papercut/STORYBOARD.md stay
#   where the earlier stages wrote them.
set -euo pipefail
H=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
E=${1:?usage: new_episode.sh <episode dir> [title]}; T=${2:-$(basename "$E")}
mkdir -p "$E/hyperframes/scenes"
for f in package.json hyperframes.json hf-episode.json scenes/s01.html; do
  [ -e "$E/hyperframes/$f" ] || cp "$H/template/$f" "$E/hyperframes/$f"
done
python3 - "$E/hyperframes/hf-episode.json" "$T" <<'PY'
import json, sys
p, t = sys.argv[1], sys.argv[2]; d = json.load(open(p))
if d.get("title") in (None, "", "TITLE"): d["title"] = t
json.dump(d, open(p, "w"), indent=1)
PY
printf '%s\n' "hyperframes/.vo_tmp/" "hyperframes/.hyperframes/" "hyperframes/out/" "hyperframes/renders/" >> "$E/.gitignore"
echo "-> $E/hyperframes  (next: fill hf-episode.json and scenes/, then tools/vo.py, tools/build.py)"
