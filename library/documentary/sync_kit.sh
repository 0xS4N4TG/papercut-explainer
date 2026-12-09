#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
if [ "$#" -lt 1 ]; then echo "usage: sync_kit.sh <documentary-project-dir>" >&2; exit 2; fi
PROJECT="$1"
mkdir -p "$PROJECT/src/lib/documentary"
rsync -a "$HERE/kit/" "$PROJECT/src/lib/documentary/"
