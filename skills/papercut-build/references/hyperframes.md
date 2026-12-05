# Building on HyperFrames

Use this path when the user asks for HyperFrames, wants plain HTML they can edit in the HyperFrames Studio or desktop app,
or wants to render with Kinetograph. Stages 1-4 and the voice are the same; this replaces steps 1-6 of `SKILL.md`.
The library side is `library/hyperframes/` (read its `README.md` once: macros, helpers, `hf-episode.json` fields, layout rules).

## Preflight

- node 22+, ffmpeg, Python 3. The HyperFrames CLI runs through `npx --yes hyperframes@0.10.15` (pinned in the project's
  `package.json`) and brings its own Chrome. The audio render needs Chrome or Chromium and `puppeteer-core` (in the library
  template's `node_modules` after `npm ci`, or on `NODE_PATH`).
- If the HeyGen `hyperframes` skills are installed (`npx hyperframes skills update`), load `/hyperframes` for the render
  contract. The rules that matter here are repeated below.
- Word times from real audio need a Python with `faster-whisper`, `soundfile` and `librosa` (the voice venv). Without it,
  `vo.py` spreads words by length, which is fine for placeholder lines.

## Steps

1. `library/hyperframes/new_episode.sh <episode dir> "Title"` makes `<episode>/hyperframes/`.
2. Fill `hf-episode.json` from the storyboard: one scene per script line (`id`, `line`, `backdrop`, `banner`, `camera`),
   the cover title from the HOOK block's WRITE line, `gaps` from the storyboard, `bed` from the SFX plan.
3. Voice: `papercut-voice` up to `finalize.sh` (final lines in `narration/voice/final_narrator/`), or
   `library/tools/placeholder_vo.py` from `narration/`. Then `python3 <lib>/hyperframes/tools/vo.py .`
4. Scenes: write `scenes/<id>.html` per storyboard scene. Build the hook scene yourself first; it is the reference. Scene agents
   can write the others in parallel, one file each, with the same brief as the Remotion path, reading
   `library/hyperframes/README.md` instead of the kit catalog. Time every event with `at("word")`, never with fixed seconds,
   so a re-voice retimes it.
   Apply the 12 principles with the kit's helpers (table in `library/hyperframes/README.md`): each scene gets one
   anticipation (`hopA`, `slam`, `dart`), follow-through on what lands (`swing`, `trail`), one exaggerated beat (`punch`)
   and quiet secondary action (`blinks`, `drift`, `bob`).
5. `python3 <lib>/hyperframes/tools/build.py .`, then `<lib>/hyperframes/tools/audio.sh .`, then `build.py` once more.
6. `npx --yes hyperframes@0.10.15 check --json`: fix every error, weigh every warning (`outside_safe_zone` means a word sits
   under a platform's UI). Then `snapshot --at <seconds>` at each scene's key moments and look at the frames
   (`papercut-qa` applies to them as to Remotion stills).
7. Render only when asked: `npx --yes hyperframes@0.10.15 render -q delivery -o out/<name>.mp4`, or with Kinetograph,
   `npx kinetograph render index.html`.

## HyperFrames rules that bite

- Never edit `index.html` or `compositions/` by hand: `build.py` rewrites them. Edit `hf-episode.json` and `scenes/`.
- Motion is GSAP on transforms (`x`, `y`, `scale`, `rotation`) and `opacity`, written with `fromTo` or the kit helpers.
  No CSS animations, no `Math.random()` or `Date.now()`, no `repeat: -1` (use the finite `bob` and `wiggle` helpers).
- Static position goes in `left`/`top`; don't put a CSS `transform` on an element you also tween (put the static rotation
  on a wrapper, or tween from that rotation).
- Prefix every id with the scene id: all scenes end up in one page.
- An end state that lands exactly on a scene's last frame never shows: land it at least a few frames before.
- Text that changes faster than about 0.4 s gets a `line_unread` warning: hold labels longer.

## Kinetograph

[Kinetograph](https://github.com/0xS4N4TG/kinetograph) is a programmatic video engine for agents from the same author:
Node runs the project and a Rust GPU compositor draws the frames, with no browser. It renders Remotion projects and
HyperFrames pages as they are, so either papercut build can be rendered with it. Install and use per its own docs
(`npm install kinetograph`, `npx kinetograph doctor`, `npx kinetograph render <entry>`).
