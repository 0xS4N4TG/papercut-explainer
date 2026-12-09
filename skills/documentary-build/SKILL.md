---
name: documentary-build
description: Assemble and render a sourced documentary in Remotion using verified media, scene manifest and documentary kit.
---
# Documentary build

Read STORYBOARD.md, episode.json, asset-manifest.json and library/documentary/README.md. Verify referenced assets exist and have provenance/rights metadata.

Use the synced src/lib/documentary kit: CinematicCamera, FilmGrade, ArchiveFrame, SourceLabel, LowerThird, CaptionOverlay, MapRoute and SceneFade.

Compose with Remotion Sequence and frame-driven animation. Use OffthreadVideo for video and Img for stills. Preserve media aspect ratio. Use Blender/another 3D tool for complex scenes and import rendered media; the helper only configures Blender output. Keep provenance labels legible. Use restrained camera/grade; avoid paper, collage and stop-motion. Keep narration clear above ambience/music.

Commands:
    python3 "$DOCUMENTARY_LIB/documentary/tools/validate_episode.py" episode.json
    npm install
    npm run lint
    npx remotion studio
    npx remotion render src/index.ts HistoricalDocumentary output/documentary.mp4

Report render path, tests, missing media, unverified rights and limitations. Never claim completion when only a preview or still exists.
For timed narration, produce line WAVs and timing_narrator.js in the sibling narration directory, then run python3 "$DOCUMENTARY_LIB/documentary/tools/build_audio.py" --narration ../narration from the documentary project. The builder creates the voiceover and word captions consumed by the Remotion composition.
