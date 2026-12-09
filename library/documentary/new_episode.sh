#!/usr/bin/env bash
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
if [ "$#" -lt 3 ]; then
  echo "usage: new_episode.sh <series-dir> <NN-slug> <CompositionId> [output-name]" >&2
  exit 2
fi
command -v rsync >/dev/null 2>&1 || { echo "new_episode.sh requires rsync" >&2; exit 127; }
command -v python3 >/dev/null 2>&1 || { echo "new_episode.sh requires python3" >&2; exit 127; }

SERIES="$(mkdir -p "$1" && cd "$1" && pwd)"
SLUG="$2"
COMP="$3"
OUT="documentary"
if [ "$#" -ge 4 ]; then OUT="$4"; fi

case "$SLUG" in
  ""|.*|*/*|*..*) echo "episode slug must be a simple folder name" >&2; exit 2 ;;
esac
case "$COMP" in
  ""|*[!A-Za-z0-9_-]*) echo "CompositionId may contain only letters, numbers, _ and -" >&2; exit 2 ;;
esac

EP="$SERIES/episodes/$SLUG"
PROJECT="$EP/documentary"
mkdir -p "$EP/research" "$EP/narration" "$PROJECT"
rsync -a --ignore-existing "$HERE/template/" "$PROJECT/"
mkdir -p "$PROJECT/public/assets" "$PROJECT/public/vo" "$PROJECT/public/audio" "$PROJECT/src/scenes"

if [ ! -f "$EP/narration/script.json" ]; then
  printf '[]\n' > "$EP/narration/script.json"
fi
if [ ! -f "$EP/research/facts.md" ]; then
  cat > "$EP/research/facts.md" <<'FACTS'
# Research dossier

Question:
Thesis:
Period / geography:
Audience:

## Claims and source register
Add claim IDs, source IDs, publication dates, event dates and unresolved uncertainty before scripting.
FACTS
fi

python3 - "$PROJECT/episode.json" "$COMP" "$OUT" <<'PY'
import json, sys
p, comp, out = sys.argv[1:]
with open(p, encoding="utf-8") as f:
    data = json.load(f)
data["comp"] = comp
data["outputName"] = out
with open(p, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
    f.write("\n")
PY

bash "$HERE/sync_kit.sh" "$PROJECT"
echo "Created $PROJECT. Add sourced narration and rights-cleared media before rendering."
echo "Narration script: $EP/narration/script.json"
