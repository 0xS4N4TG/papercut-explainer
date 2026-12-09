# Documentary Remotion kit

A scene-based Remotion library for historical and real-world documentaries. Default composition: 1920×1080 at 30 fps. Episodes can set another width, height and frame rate, including vertical 1080×1920.

Remotion owns the editorial timeline, captions, narration/music, scene scheduling, lower thirds, source labels, transitions, grading and post-camera motion over media plates. Complex environments and physically realistic characters should be authored in Blender or another 3D application, then imported as media under public/assets. Remotion is not a full 3D authoring package.

## Quick start

    ./library/documentary/new_episode.sh ~/documentaries 01-example ExampleDoc example
    cd ~/documentaries/episodes/01-example/documentary
    npm install
    npx remotion studio

Place licensed media under public/assets. Update episode.json and public/asset-manifest.json. Validate with:

    python3 "$PAPERCUT_LIB/documentary/tools/validate_episode.py" episode.json

Scene kinds: archival-image, archival-video, reconstruction, reenactment, artifact, map and graphic. For every asset record provenance, source URL/catalogue ID, represented date, rights statement and licence/permission reference.

## Blender

The helper tools/render_blender.py configures a prepared Blender project for a documentary render:

    blender -b prepared_scene.blend --python "$PAPERCUT_LIB/documentary/tools/render_blender.py" -- --output public/assets/scene.mp4 --width 1920 --height 1080 --fps 30 --samples 64

The helper configures output; it does not create historically accurate models. Geometry, materials, lighting, clothing, architecture and camera placement must be based on research and checked for anachronisms.

Use restrained pushes, pull-backs, pans and static evidence holds. Film grain, vignette and colour treatment must not hide inscriptions, source details or captions. Avoid paper edges, cut-out props, collage, taped banners and stop-motion paper boil.

All animation must be deterministic and frame-driven. Use OffthreadVideo for video and Img for stills. Preserve media aspect ratio and avoid remote URLs at render time.