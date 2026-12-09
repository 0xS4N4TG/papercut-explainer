# Instructions for coding agents

This repository creates research-first documentary videos. Read the matching Agent Skill in skills/ before acting.

| Skill | Use |
|---|---|
| documentary-explainer | End-to-end production or routing |
| documentary-strategy | Research question, thesis, audience and scope |
| documentary-hook | Evidence-grounded opening |
| documentary-script | Sourced narration and claim map |
| documentary-storyboard | Scene plan, media, provenance, camera and timing |
| documentary-voice | Narration and captions |
| documentary-build | Remotion composition and rendering |
| documentary-qa | Historical, rights, visual and technical audit |
| documentary-setup | Installation and diagnostics |

The active visual system lives in library/documentary. Shared audio, voice and render utilities remain under library/audio, library/voice and library/tools. Use DOCUMENTARY_LIB as the canonical path to library/. PAPERCUT_LIB is exported only as a backwards-compatible alias for shared legacy utilities.

The scene subagent is agents/documentary-scene.md. It may edit only files assigned by the lead agent.

Every factual claim requires source IDs. Every media asset requires provenance and rights metadata. Never present AI images, reconstructions or reenactments as archival evidence. Preserve uncertainty rather than guessing.