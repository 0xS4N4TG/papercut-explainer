# Shared environment for the documentary library scripts. Source it; do not execute it.
# Canonical variables are DOCUMENTARY_*; PAPERCUT_* names remain compatibility aliases
# for older shared voice/audio tools and existing user config files.

_doc_cfg="${DOCUMENTARY_CONFIG:-${PAPERCUT_CONFIG:-${XDG_CONFIG_HOME:-$HOME/.config}/documentary-explainer/config.env}}"

if [ -f "$_doc_cfg" ]; then
  while IFS='=' read -r _k _v || [ -n "$_k" ]; do
    case "$_k" in ''|'#'*|*[!A-Za-z0-9_]*) continue ;; esac
    eval "_cur=\"${$_k:-}\""
    [ -n "$_cur" ] || export "$_k=$_v"
  done < "$_doc_cfg"
fi

# Prefer the current name. Migrate a valid legacy path only when no canonical path is set.
if [ -n "${DOCUMENTARY_LIB:-}" ] && [ ! -d "$DOCUMENTARY_LIB" ]; then unset DOCUMENTARY_LIB; fi
if [ -z "${DOCUMENTARY_LIB:-}" ] && [ -n "${PAPERCUT_LIB:-}" ] && [ -d "$PAPERCUT_LIB" ]; then
  DOCUMENTARY_LIB="$PAPERCUT_LIB"
fi
if [ -z "${DOCUMENTARY_LIB:-}" ] && [ -n "${BASH_SOURCE[0]:-}" ]; then
  DOCUMENTARY_LIB="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
fi
: "${DOCUMENTARY_PY:=${PAPERCUT_PY:-python3}}"
: "${QWEN_TTS_PY:=python3}"
: "${ASR_PY:=python3}"

# Compatibility aliases: shared voice/audio scripts from the upstream project still read these.
PAPERCUT_LIB="$DOCUMENTARY_LIB"
PAPERCUT_PY="$DOCUMENTARY_PY"
DOCUMENTARY_CONFIG="$_doc_cfg"
PAPERCUT_CONFIG="$_doc_cfg"
export DOCUMENTARY_LIB DOCUMENTARY_PY DOCUMENTARY_CONFIG
export PAPERCUT_LIB PAPERCUT_PY PAPERCUT_CONFIG QWEN_TTS_PY ASR_PY

documentary_config_set() {
  mkdir -p "$(dirname "$_doc_cfg")"; touch "$_doc_cfg"
  { grep -v "^$1=" "$_doc_cfg" || true; printf '%s=%s\n' "$1" "$2"; } > "$_doc_cfg.tmp"
  mv "$_doc_cfg.tmp" "$_doc_cfg"
}

# Legacy function alias for voice/audio scripts and older installer copies.
papercut_config_set() { documentary_config_set "$@"; }

documentary_find_chrome() {
  local p
  for p in "${CHROME_PATH:-}" "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
           /Applications/Chromium.app/Contents/MacOS/Chromium /usr/bin/google-chrome \
           /usr/bin/google-chrome-stable /usr/bin/chromium /usr/bin/chromium-browser; do
    if [ -n "$p" ] && [ -e "$p" ]; then printf '%s\\n' "$p"; return 0; fi
  done
  return 1
}

# Legacy function alias.
papercut_find_chrome() { documentary_find_chrome "$@"; }
