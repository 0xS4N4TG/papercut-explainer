# Changelog

## Unreleased: HyperFrames build path, eight more backdrops

- Eight more code-drawn backdrops, 32 in all: `podcast-studio`, `post-office`, `beach-day`, `factory-floor`, `newsroom`, `trading-floor`,
  `gym`, `campsite-night`. Sources are in `papercut/backdrops-src/`. `tools/backdrop_sheet.py` redraws the contact sheet from
  `backdrops.json`. `render_backdrops.sh` with no arguments now renders every set (it rendered only the first).
- `hyperframes/`: build a papercut reel as a HyperFrames (HTML + GSAP) video. `new_episode.sh` scaffolds `<episode>/hyperframes/`;
  `tools/vo.py` joins the VO lines and word-times them (ASR, or spread by length for placeholder lines); `tools/build.py` writes
  the scenes, taped banner with boil, torn-tag captions, frame-0 cover title, grain and `cues.json` from `hf-episode.json` and
  `scenes/*.html`; `tools/audio.sh` renders the bed and SFX with the existing Web Audio engine. Scene files get the paper kit
  (`kit/paper.css`, `kit/helpers.js`) and macros for the critter, certificates, sparkles, typing and sound cues.
- `hyperframes/kit/helpers.js`: 12-principles helpers (`hopA`, `slam`, `dart`, `swing`, `trail`, `toss`, `punch`, `glide`, `blink`, `blinks`,
  `drift`, `look`, `cheer`), mapped to the principles in `hyperframes/README.md`.
- `hyperframes/tools/build.py`: loads the latin-ext font subsets too (the rupee sign and accented capitals no longer fall back to a
  system font); a scene with `slideIn` now slides over the previous set's backdrop, where it used to show two dark frames.
- `hyperframes/tools/vo.py`: words the ASR splits or respells ("my-tool", "9:16", a spelled-out keyword) share the span it
  heard, so events keyed to them land on the sound.
- `voice/narrate.py`: a retake round (`TAKE0=n`) now uses new seeds; it reused the first round's seeds, so retakes of an unchanged
  line came out as the same audio.
- `examples/hello-reel-hf`: the hello reel on that path. Passes `hyperframes check` (two expected warnings) and renders.
- `papercut-build` picks a renderer: Remotion (default), HyperFrames, or Kinetograph for either project.

## 0.1.0: first public release

What ships.

- Kit (`papercut/kit/`): paper primitives, set builders, a UI kit, a default critter, props sets, `tokens.ts`, local fonts and the `CtaPhoneDM` scene template. `papercut/CATALOG.md` lists every export with its props.
- 24 backdrops (`papercut/public/bg/backdrops/`, `<Backdrop name="..." />`), each with a floor line and a calm band for the banner and captions. The sources of the eight code-drawn ones are in `papercut/backdrops-src/`.
- Camera moves (`paper/camera.tsx`): orbit with depth layers, foreground pass, rack focus, snap zoom, pull-back, freeze frame, dolly zoom, crab track, crane, POV masks, time ramp, dutch tilt, tilt shift, focus pulse, focus hunt and handheld.
- Scene transitions (`paper/transitions.tsx`, `<CutSeries>`): whip, zoom-through, page turn, tear-away, tape pull, stamp cut, infinite zoom, pop-up book, keyhole and burn-away.
- Film-look layers (`paper/look.tsx`): gate weave and flicker, moving felt fibre, lens dirt, lamp flicker, halftone and graph paper.
- Audio: 79 sound effects (one file each), 8 music beds (marimba and kalimba presets plus a rain-and-piano night bed), a Web Audio engine and an offline renderer.
- Tools: scaffold (`new_episode.sh`), kit sync, scene stubs, voiceover and frame-plan builder, SFX cue builder, cached per-scene render, audio mix, QA contact sheets, page capture, catalog generator, harvest report, placeholder narration and a self-test.
- Optional voice pipeline (`voice/`): Qwen3-TTS narration, take picking, pace and loudness pass, word timing, with a setup script.
