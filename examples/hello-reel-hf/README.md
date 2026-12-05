# hello-reel-hf

The [hello reel](../hello-reel) rebuilt on the HyperFrames path (`library/hyperframes/`): same script, same cover title,
two scenes written as HTML in `hyperframes/scenes/`. The voice is the silent placeholder, so the words are timed by length.

```bash
cd examples/hello-reel-hf
(cd narration && python3 ../../../library/tools/placeholder_vo.py)    # silent lines + timing
python3 ../../library/hyperframes/tools/vo.py hyperframes              # assets/vo/vo.wav, timing.json
python3 ../../library/hyperframes/tools/build.py hyperframes           # copies backdrops and fonts, writes the compositions
../../library/hyperframes/tools/audio.sh hyperframes && python3 ../../library/hyperframes/tools/build.py hyperframes   # optional sound
cd hyperframes && npx --yes hyperframes@0.10.15 preview                # or: render -q draft -o out/hello.mp4
```

Render it with Kinetograph instead: `npx kinetograph render index.html` from `hyperframes/`.
