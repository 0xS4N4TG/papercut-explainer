# Papercut on HyperFrames

The same papercut reel, built as an HTML video with [HyperFrames](https://github.com/heygen-com/hyperframes) (HTML + GSAP)
instead of Remotion. Strategy, hook, script, storyboard and voice work the same for either renderer: only the build
stage changes. The scenes reuse the library's backdrops, fonts, grain, sound effects and music beds.

Pick it when you want plain HTML you can edit in the HyperFrames Studio or desktop app, or a project that
[Kinetograph](https://github.com/0xS4N4TG/kinetograph) can render without a browser. Pick the Remotion library for its
camera moves, scene transitions and film-look layers, which this path doesn't have yet.

## What's here

| | |
|---|---|
| `new_episode.sh` | Scaffolds `<episode>/hyperframes/` from `template/` (never overwrites a file) |
| `template/` | `hf-episode.json`, an example scene, `package.json` with a pinned HyperFrames CLI, `hyperframes.json` |
| `kit/paper.css` | Paper classes for scene props: `.pp` (grain + rough cut edge + drop shadow), `.pill`, `.t-arch` / `.t-inter` / `.t-serif`, critter and certificate parts |
| `kit/helpers.js` | GSAP helpers: `at(word)`, `pop`, `drop`, `slide`, `bob`, `hop`, `shake`, `wiggle`, `stamp`, `alert`, `smile`, `sparkle`, `typeOn`, and the 12-principles set: `hopA`, `slam`, `dart`, `swing`, `trail`, `toss`, `punch`, `glide`, `blink`, `blinks`, `drift`, `look`, `cheer` |
| `tools/vo.py` | Joins the final VO lines into `assets/vo/vo.wav` and writes `timing.json` (word times by ASR, or spread by length for placeholder lines) |
| `tools/build.py` | Writes `index.html`, one sub-composition per scene, the taped banner, the torn-tag captions, the grain and `cues.json` |
| `tools/audio.sh` | Renders the music bed and SFX from `cues.json` with the library's Web Audio engine |

Worked example: [`examples/hello-reel-hf`](../../examples/hello-reel-hf), the hello reel rebuilt on this path.

## Steps

```bash
library/hyperframes/new_episode.sh <series>/episodes/01-slug "Title"
cd <series>/episodes/01-slug/hyperframes
# 1. fill hf-episode.json (scenes, backdrops, banners, cover title) and write scenes/<id>.html, one per storyboard scene
# 2. voice: final lines in ../narration/voice/final_narrator/ (papercut-voice, or library/tools/placeholder_vo.py)
python3 <lib>/hyperframes/tools/vo.py .            # assets/vo/vo.wav + timing.json
python3 <lib>/hyperframes/tools/build.py .         # index.html, compositions/, cues.json
<lib>/hyperframes/tools/audio.sh .                 # assets/audio/music.wav + fx.wav
python3 <lib>/hyperframes/tools/build.py .         # again, so the root picks up the audio
npx --yes hyperframes@0.10.15 check                # fix every error
npx --yes hyperframes@0.10.15 snapshot --at 0,3,6  # look at the frames
npx --yes hyperframes@0.10.15 render -q delivery -o out/reel.mp4
```

Re-voice: replace the lines, run `vo.py` and `build.py` again. Every animation and sound cue is keyed to a spoken word, so the
picture retimes itself.

Render with Kinetograph instead: `npx kinetograph render index.html` from the project folder (Kinetograph's docs:
[kinetograph.dev/docs](https://kinetograph.dev/docs/)).

## hf-episode.json

```json
{
 "title": "My reel",
 "bed": "marimba-G-116",
 "lead": 0.1, "gap": 0.14, "gaps": {"l1_hook": 0.3}, "tail": 1.0,
 "cover": {"lines": [["ZERO", "DOLLAR"], ["TOOLKIT"]], "hot": ["ZERO"], "top": 330, "size": 116},
 "scenes": [
  {"id": "s01", "line": "l1_hook", "backdrop": "bank-vault", "banner": null, "camera": {"to": 1.07, "origin": "50% 42%", "pushOut": 0.3}},
  {"id": "s02", "line": "l2_proof", "backdrop": "bedroom-day", "banner": "ONE HARD FACT", "camera": {"from": 1.12, "to": 1.0}}
 ]
}
```

- One scene per script line. A scene runs from just before its line's first sound to just before the next line's.
  `gaps` adds a beat after a line (a scene under 1.2 s reads as a flash; `build.py` warns).
- `backdrop` is a library backdrop name (`library/papercut/public/bg/backdrops/backdrops.json`) or a JPG you put in `assets/bg/`.
- `banner`: 3-7 words, caps, one hard fact the voiceover doesn't say. `null` for the hook scene while the cover title shows.
- `cover`: the frame-0 title as torn tags; `hot` words get the yellow tag. It holds through the first scene (or `hold` seconds).
- `camera`: a slow push `from` → `to` around `origin`; `pushOut` adds the accelerating push out of the hook;
  `slideIn` slides the set in from the right (the CTA).
- Optional: `colors` (override `tag`, `cream`, `tape`, `spark`…), `captionTop` (1118), `captionCenter` (450),
  `musicVolume` (0.5), `fxVolume` (0.9), `cutLead` (0.08), `outro` (true).

## A scene file

`scenes/<id>.html` holds the props, then one `<script>` with GSAP calls. Positions are static `left`/`top`; motion is
transforms only, written with `fromTo` so seeking backwards works. Prefix every id with the scene id.

```html
<div id="s01-tag" class="pp" style="left:270px; top:650px; width:560px; height:330px; border-radius:26px; background:#EFE6D6;">
  <div class="t-arch abs" style="left:0; width:560px; top:92px; text-align:center; font-size:150px;">$0</div>
</div>
<critter id="s01-crit" x="40" y="780"></critter>
<sparkles id="s01-sp" x="550" y="820" n="8"/>
<sfx at="free" type="sparkle"/>
<script>
pop("#s01-tag", .2, -8);
shake("#s01-tag", at("price"), 12);
sparkle("s01-sp", at("free"), 8, 200);
alert("s01-crit", at("free"));
bob("#s01-crit", 0, D, 4);
</script>
```

Macros, expanded by `build.py`:

| Macro | Gives you |
|---|---|
| `<critter id x y [color shade]>accessory</critter>` | the boxy orange hero; `#id-armL`, `#id-armR`, `#id-eyes`, `#id-mouth` to animate |
| `<cert id x y w h color label [rot] [sub]/>` | a certificate card with a coloured frame and seal |
| `<sparkles id x y [n]/>` | hidden stars for `sparkle(id, t, n, dist)` |
| `<typed id text/>` | one hidden span per letter for `typeOn(id, t, n)` |
| `<sfx at type [occ] [offset]/>` | a sound cue on a spoken word (or at seconds); names from `library/audio/CATALOG.md` |

## The 12 principles on this path

Paper is rigid, so a squash becomes an overshoot. Each scene should have one anticipation and one exaggerated beat.

| Principle | Helper |
|---|---|
| 1 Squash and stretch (as overshoot) | `pop`, `punch(sel, t, s)` |
| 2 Anticipation | `hopA` (dip, then hop), `slam` (lift, then land), `dart` (pull back, then go) |
| 3 Staging | one focal prop per beat, in the centre; set dressing at the side edges |
| 4 Pose to pose / straight ahead | poses on `at("word")`; `bob`, `blinks`, `drift` underneath |
| 5 Follow-through and overlap | `swing(sel, t, amp)` after a landing, `trail([sels], t, fn, lag)` |
| 6 Slow in and slow out | every helper eases; `glide` for a custom move |
| 7 Arcs | `toss(sel, t, dx, dy, h)`, `hopA` |
| 8 Secondary action | `blinks`, `drift`, `sparkle`, `bob` (quieter than the event) |
| 9 Timing | one event per stressed word, 0.4-0.8 s apart; pops 6-9 frames |
| 10 Exaggeration | `punch` on the number that matters, `slam`, the hook's `pushOut` |
| 11 Solid drawing | `.pp` pieces stacked with a darker underside strip; light from the top-left |
| 12 Appeal | `<critter>` with `look`, `alert`, `smile`, `cheer` |

In the script: `tl` (the scene timeline), `D` (scene seconds), `at(word, occ)` (that word's time in this scene) and the helpers
in `kit/helpers.js`.

## Layout rules (9:16)

- Words and products stay inside x 120-888 and y 288-1248: TikTok, Reels and Shorts draw their UI over the rest
  (`hyperframes check` warns with `outside_safe_zone`). Below y 840 the right edge narrows to x 780 for TikTok's button column.
- The banner sits at y 290-408. Captions sit at y 1118, centred at x 450, at most 600 px wide.
- Props live in y 420-1100. Let set dressing bleed off the side edges; keep the centre for the focal prop.
- Neighbouring scenes never share a backdrop.

## Known warnings

- `nested_structure_needs_subcomposition` on `#grain`: the film grain is one image under a timed wrapper. Harmless.
- `audio_clip_silent` on `#vo`: the voice is still the silent placeholder.
- HyperFrames renders in screenshot mode on machines without `chrome-headless-shell` (slower, same output).
