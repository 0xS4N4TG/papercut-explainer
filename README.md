# realistic-documentary-explainer

A research-first production system for historical and real-world documentaries. Nine Agent Skills guide research, strategy, hook, script, storyboard, voice, Remotion build and QA. Its visual language combines archival material, photorealistic historical reconstruction, labelled reenactment, geographic maps, artefact studies and documentary graphics.

Derived from 0xS4N4TG/papercut-explainer. The upstream MIT license and copyright notice are retained. The paper-cut visual kit is retired; generic voice, audio, render and agent-harness utilities are reused where appropriate.

## Core principles
- Evidence before spectacle. Every meaningful factual claim maps to a source.
- Keep event dates distinct from publication/update dates.
- Label every visual as archival, reconstruction, reenactment or illustration.
- Remotion is the editorial/compositing hub. Complex 3D environments are authored in Blender or another 3D package and imported as rendered media.
- Default output is landscape 1920×1080 at 30 fps; vertical output is configurable.
- Disputed dates, estimates and interpretations remain qualified.

## Included
- Nine portable Agent Skills.
- Remotion kit for camera motion, cinematic grading, archival framing, lower thirds, source labels, captions, map routes and transitions.
- Episode template, asset provenance manifest and validator.
- Blender render configuration helper.
- Shared procedural audio, voiceover, timing, rendering and QA utilities retained from upstream.

## Workflow
1. Research question, chronology, source register and disputed claims.
2. Documentary thesis, audience and narrative arc.
3. Evidence-grounded opening hook.
4. Sourced narration and claim map.
5. Scene-by-scene storyboard and provenance.
6. Rights-cleared media and evidence-based reconstructions.
7. Narration, pronunciation review and captions.
8. Remotion compositing, sound and render.
9. Historical, rights, visual and technical QA.

## Install
Requirements: Node.js 20+, npm, ffmpeg/ffprobe, Python 3.10+, rsync and a supported coding agent. Blender is optional.

    git clone https://github.com/yazidalfin01-collab/realistic-documentary-explainer.git
    cd realistic-documentary-explainer
    ./install.sh --mode minimal --yes

For rendering and self-test run ./install.sh --mode standard --yes. For optional local TTS/ASR run ./install.sh --mode full --yes; approve large model downloads separately. Check setup with ./install.sh --doctor.

## Create an episode

    export DOCUMENTARY_LIB="$PWD/library"
    ./library/documentary/new_episode.sh ~/documentaries 01-example ExampleDoc example
    cd ~/documentaries/episodes/01-example/documentary
    npm install
    npx remotion studio

Add licensed media under public/assets, update public/asset-manifest.json and scene records in episode.json, then validate with:

    python3 "$DOCUMENTARY_LIB/documentary/tools/validate_episode.py" episode.json

See library/documentary/README.md and library/documentary/AGENT_BRIEF.md.

## Visual modes
| Mode | Purpose |
|---|---|
| Archival still/footage | Original photographs, film, records and testimony |
| Historical reconstruction | 3D environment/object informed by evidence |
| Cinematic reenactment | Staged interpretation, explicitly labelled |
| Geographic map | Routes, borders, locations and territory changes |
| Artefact study | Close presentation of identified historical objects |
| Documentary graphics | Timelines, statistics, quotations and comparisons |
| 2.5D archival parallax | Subtle depth treatment for still images |

## Provenance labels
- ARCHIVAL MATERIAL: original media with documented source.
- HISTORICAL RECONSTRUCTION: visual reconstruction informed by evidence.
- DRAMATIZED REENACTMENT: staged action or performance.
- ILLUSTRATIVE VISUALIZATION: conceptual visual, not a literal record.

Do not label generated/staged material as archival. A public URL does not grant reuse rights; verify every asset's license or permission.

## Limitations
The repository supplies workflow, compositing components and production scaffolding. It does not include a complete historical 3D asset library, guarantee historical accuracy, clear media rights or automatically turn text into accurate 3D models. High-quality 3D requires models, textures, lighting, camera work and review. AI imagery must be identified as reconstruction or illustration.

## Upstream and license
Derived from https://github.com/0xS4N4TG/papercut-explainer. Preserve the upstream copyright and MIT terms in LICENSE.

## Narration and soundtrack

Write narration lines to the sibling narration folder's script.json as objects with unique id and text fields. Generate line WAVs and timing_narrator.js using the shared voice pipeline, or create a silent test voice with python3 "$DOCUMENTARY_LIB/tools/placeholder_vo.py" from the narration directory. From the documentary project, assemble the narration WAV and word-level captions:

    python3 "$DOCUMENTARY_LIB/documentary/tools/build_audio.py" --narration ../narration

The audio builder checks that the narration fits the episode duration, writes public/vo/voiceover.wav and public/vo/captions.json, and updates episode.json. Music and effects tracks can be rendered separately and referenced through audio.music and audio.effects.
