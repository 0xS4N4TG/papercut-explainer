#!/usr/bin/env bash
# End-to-end smoke test for the active Documentary + Remotion pipeline.
# Checks scaffolding, provenance validation, narration/audio, TypeScript/ESLint,
# Remotion browser setup and an actual rendered still.
# Usage: library/tools/selftest.sh [WORK_DIR]
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
. "$HERE/../env.sh"

KEEP=1
if [ "$#" -gt 0 ]; then
  W="$1"
else
  W="$(mktemp -d)"
  KEEP=0
  trap 'rm -rf "$W"' EXIT
fi

say() { printf '  documentary self-test: %s\n' "$*"; }
SERIES="$W/series"
EP="$SERIES/episodes/01-selftest"
PROJECT="$EP/documentary"

say "scaffold a fresh documentary episode"
bash "$DOCUMENTARY_LIB/documentary/new_episode.sh" "$SERIES" 01-selftest DocumentarySelfTest selftest >/dev/null

say "create a representative narration line"
cat > "$EP/narration/script.json" <<'JSON'
[
  {
    "id": "l01_pipeline_check",
    "text": "This test episode checks the documentary audio and rendering pipeline."
  }
]
JSON

say "generate placeholder voice timing and assemble the documentary soundtrack"
(
  cd "$EP/narration"
  python3 "$DOCUMENTARY_LIB/tools/placeholder_vo.py" --wps 3.0 >/dev/null
)
(
  cd "$PROJECT"
  python3 "$DOCUMENTARY_LIB/documentary/tools/build_audio.py" --narration ../narration --lead-in 0.1 --gap 0.1
)

say "validate the episode manifest, media provenance and generated audio"
python3 "$DOCUMENTARY_LIB/documentary/tools/validate_episode.py" "$PROJECT/episode.json"

say "install pinned Remotion dependencies"
(
  cd "$PROJECT"
  npm install --no-audit --no-fund
)

say "run lint and TypeScript checks"
(
  cd "$PROJECT"
  npm run lint
)

say "ensure the Remotion-managed headless browser is installed"
(
  cd "$PROJECT"
  npx remotion browser ensure --log=error
)

say "render a real Remotion still"
(
  cd "$PROJECT"
  mkdir -p out
  npx remotion still src/index.ts DocumentarySelfTest out/selftest.png --frame=40 --log=error
)
if [ ! -s "$PROJECT/out/selftest.png" ]; then
  echo "documentary self-test failed: rendered still is missing or empty" >&2
  exit 1
fi

say "render the complete H.264 documentary episode with audio"
(
  cd "$PROJECT"
  npx remotion render src/index.ts DocumentarySelfTest out/selftest.mp4 --codec=h264 --log=error
  video_info="$(ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height -of csv=p=0 out/selftest.mp4)"
  case "$video_info" in
    h264,1920,1080*) ;;
    *) echo "unexpected video stream metadata: $video_info" >&2; exit 1 ;;
  esac
  audio_info="$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 out/selftest.mp4)"
  if [ -z "$audio_info" ]; then
    echo "documentary self-test failed: MP4 has no audio stream" >&2
    exit 1
  fi
)
if [ ! -s "$PROJECT/out/selftest.mp4" ]; then
  echo "documentary self-test failed: rendered MP4 is missing or empty" >&2
  exit 1
fi

if [ "$KEEP" = 1 ]; then
  say "ok; rendered still: $PROJECT/out/selftest.png"
  say "ok; rendered video: $PROJECT/out/selftest.mp4"
else
  say "ok"
fi
