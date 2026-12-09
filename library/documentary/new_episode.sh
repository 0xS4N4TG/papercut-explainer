#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
if [ "$#" -lt 3 ]; then echo "usage: new_episode.sh <series-dir> <NN-slug> <CompositionId> [output-name]" >&2; exit 2; fi
SERIES="$(mkdir -p "$1" && cd "$1" && pwd)"
SLUG="$2"; COMP="$3"; OUT="$4"
if [ -z "$OUT" ]; then OUT="documentary"; fi
EP="$SERIES/episodes/$SLUG"; PROJECT="$EP/documentary"
mkdir -p "$EP/research" "$EP/narration" "$PROJECT"
rsync -a --ignore-existing "$HERE/template/" "$PROJECT/"
mkdir -p "$PROJECT/public/assets" "$PROJECT/public/vo" "$PROJECT/public/audio" "$PROJECT/src/scenes"
python3 - "$PROJECT/episode.json" "$COMP" "$OUT" <<'PY'
import json, sys
p, comp, out = sys.argv[1:]
data = json.load(open(p, encoding="utf-8"))
data["comp"] = comp
data["outputName"] = out
json.dump(data, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
PY
"$HERE/sync_kit.sh" "$PROJECT"
echo "Created $PROJECT. Add research, narration, rights-cleared assets and source metadata before rendering."
