# Remotion recipes

- Use Sequence to place scenes at frame ranges.
- Use useCurrentFrame and interpolate for deterministic camera motion.
- Use Img for still media and OffthreadVideo for video plates.
- Use staticFile for files inside the episode public directory.
- Do not use CSS keyframes, setTimeout, Date.now or nondeterministic random values.
- Build map routes as SVG paths and animate strokeDashoffset.
- Keep provenance labels in a separate overlay above media.
- Convert frame position to milliseconds with episode fps for captions.