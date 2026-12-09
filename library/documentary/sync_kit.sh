#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
PROJECT="$1"
if [ -z "$PROJECT" ]; then echo "usage: sync_kit.sh <documentary-project-dir>" >&2; exit 2; fi
mkdir -p "$PROJECT/src/lib/documentary"
rsync -a "$HERE/kit/" "$PROJECT/src/lib/documentary/"
