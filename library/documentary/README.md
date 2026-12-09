# Documentary Remotion kit

A scene-based Remotion library for historical and real-world documentaries. Default composition: 1920×1080 at 30 fps. Episodes can set another width, height and frame rate, including vertical 1080×1920.

Remotion owns the editorial timeline, captions, narration/music, scene scheduling, lower thirds, source labels, transitions, grading and post-camera motion over media plates. Complex environments and physically realistic characters should be authored in Blender or another 3D application, then imported as media under public/assets. Remotion is not a full 3D authoring package.

## Quick start

    ./library/documentary/new_episode.sh ~/documentaries 01-example ExampleDoc example
    cd ~/documentaries/episodes/01-example/documentary
    npm install
    npx remotion studio

Place licensed media under public/assets. Update episode.json and public/asset-manifest.json. Validate with:

    python3 "$DOCUMENTARY_LIB/documentary/tools/validate_episode.py" episode.json

Scene kinds: archival-image, archival-video, reconstruction, reenactment, artifact, map, parallax and graphic. For every asset record provenance, source URL/catalogue ID, represented date, rights statement and licence/permission reference.

## Blender

The helper tools/render_blender.py configures a prepared Blender project for a documentary render:

    blender -b prepared_scene.blend --python "$DOCUMENTARY_LIB/documentary/tools/render_blender.py" -- --output public/assets/scene.mp4 --width 1920 --height 1080 --fps 30 --samples 64

The helper configures output and can keyframe a real Blender camera move with --move push-in, pull-back, pan-left or pan-right plus --move-distance. It does not create historically accurate models. Geometry, materials, lighting, clothing, architecture and camera placement must be based on research and checked for anachronisms.

Use restrained pushes, pull-backs, pans and static evidence holds. For a 2.5D plate, prepare three transparent PNG layers (background, midground and foreground) on an identical canvas, then add them to scene.parallax and register each file separately in asset-manifest.json. ParallaxPlate moves each layer at a different rate. It does not infer depth or fill missing content. If inpainting or generated fill is used behind extracted archival subjects, label the composite as a reconstruction or illustration, not as untouched archival footage. Film grain, vignette and colour treatment must not hide inscriptions, source details or captions. Avoid paper edges, cut-out props, collage, taped banners and stop-motion paper boil.

All animation must be deterministic and frame-driven. Use OffthreadVideo for video and Img for stills. Preserve media aspect ratio and avoid remote URLs at render time.

## Narration and captions

The scene engine expects a voiceover path and word-level captions in the episode manifest. Generate line WAV files and timing_narrator.js in the sibling narration folder, then run from the documentary project:

    python3 "$DOCUMENTARY_LIB/documentary/tools/build_audio.py" --narration ../narration

The builder joins the line WAVs, places each word caption on the episode timeline, checks that the soundtrack fits durationInFrames, writes public/vo/voiceover.wav and public/vo/captions.json, and links the audio file in episode.json. Music and effects may be set as audio.music and audio.effects; both are optional.
