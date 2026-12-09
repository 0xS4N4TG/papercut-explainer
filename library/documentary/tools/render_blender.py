#!/usr/bin/env python3
"""Render a prepared Blender scene and optionally keyframe a simple 3D camera move."""
import argparse
import bpy
import sys
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--output", required=True)
parser.add_argument("--width", type=int, default=1920)
parser.add_argument("--height", type=int, default=1080)
parser.add_argument("--fps", type=int, default=30)
parser.add_argument("--samples", type=int, default=64)
parser.add_argument("--start", type=int)
parser.add_argument("--end", type=int)
parser.add_argument(
    "--move",
    choices=("static", "push-in", "pull-back", "pan-left", "pan-right"),
    default="static",
)
parser.add_argument(
    "--move-distance",
    type=float,
    default=0.6,
    help="Camera travel in Blender scene units for a 3D move.",
)
args = parser.parse_args()

if min(args.width, args.height, args.fps, args.samples) <= 0:
    parser.error("width, height, fps and samples must be positive")
if args.move_distance <= 0:
    parser.error("--move-distance must be positive")

scene = bpy.context.scene
if args.start is not None:
    scene.frame_start = args.start
if args.end is not None:
    scene.frame_end = args.end
if scene.frame_end <= scene.frame_start:
    parser.error("end frame must be greater than start frame")

scene.render.engine = "CYCLES"
scene.cycles.samples = args.samples
scene.render.resolution_x = args.width
scene.render.resolution_y = args.height
scene.render.resolution_percentage = 100
scene.render.fps = args.fps
scene.render.image_settings.color_mode = "RGB"
scene.render.image_settings.file_format = "FFMPEG"
scene.render.ffmpeg.format = "MPEG4"
scene.render.ffmpeg.codec = "H264"
scene.render.ffmpeg.constant_rate_factor = "MEDIUM"
scene.render.ffmpeg.ffmpeg_preset = "GOOD"
scene.render.filepath = args.output
scene.render.film_transparent = False
scene.view_settings.view_transform = "AgX"

camera = scene.camera
if args.move != "static":
    if camera is None:
        parser.error("the prepared Blender scene needs an active camera for a camera move")
    if camera.parent is not None:
        parser.error("the camera rig expects an unparented active camera")

    scene.frame_set(scene.frame_start)
    base = camera.location.copy()
    orientation = camera.matrix_world.to_quaternion()
    right = orientation @ Vector((1.0, 0.0, 0.0))
    forward = orientation @ Vector((0.0, 0.0, -1.0))

    if args.move == "push-in":
        start_location, end_location = base - forward * args.move_distance, base
    elif args.move == "pull-back":
        start_location, end_location = base, base - forward * args.move_distance
    elif args.move == "pan-left":
        start_location, end_location = base - right * args.move_distance, base
    else:
        start_location, end_location = base, base + right * args.move_distance

    camera.location = start_location
    camera.keyframe_insert(data_path="location", frame=scene.frame_start)
    camera.location = end_location
    camera.keyframe_insert(data_path="location", frame=scene.frame_end)

    action = camera.animation_data.action if camera.animation_data else None
    if action:
        for curve in action.fcurves:
            for key in curve.keyframe_points:
                key.interpolation = "BEZIER"
                key.handle_left_type = "AUTO"
                key.handle_right_type = "AUTO"
    scene.frame_set(scene.frame_start)
    print(
        "Camera move", args.move, "travels", args.move_distance,
        "scene units across frames", scene.frame_start, "-", scene.frame_end
    )

print(
    "Rendering", scene.frame_start, "to", scene.frame_end,
    "at", args.fps, "fps with", args.samples, "Cycles samples"
)
bpy.ops.render.render(animation=True)
