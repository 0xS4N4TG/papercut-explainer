#!/usr/bin/env python3
"""Configure a prepared Blender scene for documentary delivery; does not create historical models."""
import argparse, bpy, sys
argv=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
p=argparse.ArgumentParser()
p.add_argument("--output",required=True); p.add_argument("--width",type=int,default=1920)
p.add_argument("--height",type=int,default=1080); p.add_argument("--fps",type=int,default=30)
p.add_argument("--samples",type=int,default=64); p.add_argument("--start",type=int); p.add_argument("--end",type=int)
a=p.parse_args(argv); s=bpy.context.scene
s.render.engine="CYCLES"; s.cycles.samples=a.samples
s.render.resolution_x=a.width; s.render.resolution_y=a.height; s.render.resolution_percentage=100; s.render.fps=a.fps
if a.start is not None: s.frame_start=a.start
if a.end is not None: s.frame_end=a.end
s.render.image_settings.color_mode="RGB"; s.render.image_settings.file_format="FFMPEG"
s.render.ffmpeg.format="MPEG4"; s.render.ffmpeg.codec="H264"; s.render.ffmpeg.constant_rate_factor="MEDIUM"; s.render.ffmpeg.ffmpeg_preset="GOOD"
s.render.filepath=a.output; s.render.film_transparent=False; s.view_settings.view_transform="AgX"
print("Rendering frames",s.frame_start,"to",s.frame_end,"at",a.fps,"fps")
bpy.ops.render.render(animation=True)
