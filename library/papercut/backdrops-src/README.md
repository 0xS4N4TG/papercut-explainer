# Code-drawn backdrop sources

16 of the library's 32 backdrops are drawn in code (courtroom, bank-vault, warehouse, mission-control, airport-gate, subway-platform, diner,
bedroom-day, podcast-studio, post-office, beach-day, factory-floor, newsroom, trading-floor, gym, campsite-night). These are their sources, kept so they can be redrawn or tweaked.
To use: copy this folder into a synced papercut project as `src/backdrops/` (plus `render_backdrops.sh` to the project root; `Root.tsx`
lists the compositions), then `./render_backdrops.sh <name>` writes `out/backdrops/<name>.jpg`. Copy the JPG to `library/papercut/public/bg/backdrops/`.
Draw the SVG larger than the frame (`viewBox="-80 -60 1240 2060"`, offset by the same amount), as the newer files do: the rough-edge
filter moves pixels, and a shape that stops at the frame edge leaves dark ticks there.
The other 16 sets are plain images; their sources are not kept.
