---
name: documentary-setup
description: Install, diagnose or upgrade documentary Agent Skills, Remotion environment and optional voice/Blender utilities.
---
# Documentary setup

Find the repository root and run ./install.sh --doctor first. Required for standard rendering: Node 20+, npm, ffmpeg/ffprobe, Python 3.10+ and rsync. Blender is optional and installed separately. TTS/ASR is optional; ask before downloading model weights.

Modes: Minimal (skills and scene subagent), Standard (Remotion dependencies, Python QA tools and self-test), Full (Standard plus local TTS/ASR and multi-gigabyte models), Custom (chosen components).

Commands:
    ./install.sh --doctor
    ./install.sh --mode minimal --yes
    ./install.sh --mode standard --yes
    ./install.sh --mode full --yes

Do not report a render as working until typecheck and render smoke tests pass. Use WSL for shell scripts on Windows. Use DOCUMENTARY_LIB for the active library path. PAPERCUT_LIB is exported only as a backwards-compatible alias for shared legacy voice/audio utilities.