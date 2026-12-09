#!/usr/bin/env python3
"""Validate scene timing, media paths and provenance/rights records."""
from pathlib import Path
import json, sys

def fail(message):
    print("[error] " + message, file=sys.stderr)
    raise SystemExit(1)

path = Path(sys.argv[1] if len(sys.argv) > 1 else "episode.json").resolve()
if not path.is_file():
    fail("episode file not found: " + str(path))
episode = json.loads(path.read_text(encoding="utf-8"))
project = path.parent
fps = episode.get("fps", 30)
width, height = episode.get("width", 1920), episode.get("height", 1080)
if not isinstance(fps, int) or fps <= 0:
    fail("fps must be a positive integer")
if not all(isinstance(v, int) and v > 0 for v in (width, height)):
    fail("width and height must be positive integers")

scenes = episode.get("scenes")
if not isinstance(scenes, list) or not scenes:
    fail("scenes must be a non-empty array")
valid_kinds = {"archival-image", "archival-video", "reconstruction", "reenactment", "artifact", "map", "graphic"}
valid_provenance = {"archival", "reconstruction", "reenactment", "illustration"}
seen_ids, end_frame, used_assets = set(), 0, set()

manifest_path = project / "public" / "asset-manifest.json"
manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.is_file() else {"assets": []}
asset_records = manifest.get("assets", [])
by_path = {}
for record in asset_records:
    asset_path = record.get("path")
    if not record.get("id") or not asset_path:
        fail("each asset manifest record requires id and path")
    if asset_path in by_path:
        fail("duplicate asset path in manifest: " + asset_path)
    by_path[asset_path] = record
    for field in ("creator", "title", "representedDate", "rights"):
        if not record.get(field):
            fail("asset " + record["id"] + " is missing " + field)
    if str(record.get("rights", "")).lower().startswith("replace"):
        fail("asset " + record["id"] + " still has placeholder rights")
    if record.get("provenance") == "archival" and not (record.get("sourceUrl") or record.get("archiveId")):
        fail("archival asset " + record["id"] + " needs sourceUrl or archiveId")

for index, scene in enumerate(scenes):
    sid = scene.get("id", "scene-" + str(index))
    if not scene.get("id") or sid in seen_ids:
        fail(sid + ": missing or duplicate scene id")
    seen_ids.add(sid)
    if scene.get("kind") not in valid_kinds:
        fail(sid + ": unsupported scene kind")
    if scene.get("provenance") not in valid_provenance:
        fail(sid + ": missing/invalid provenance")
    start, duration = scene.get("from"), scene.get("durationInFrames")
    if not isinstance(start, int) or start < 0 or not isinstance(duration, int) or duration <= 0:
        fail(sid + ": invalid frame range")
    if start < end_frame:
        fail(sid + ": overlaps previous scene")
    end_frame = start + duration

    asset = scene.get("asset")
    media_kinds = {"archival-image", "archival-video", "reconstruction", "reenactment", "artifact"}
    if scene.get("kind") in {"archival-image", "archival-video"} and not asset:
        fail(sid + ": archival media requires an asset path")
    if asset:
        public_dir = (project / "public").resolve()
        target = (public_dir / asset).resolve()
        if not target.is_relative_to(public_dir):
            fail(sid + ": asset path escapes public/")
        if not target.is_file():
            fail(sid + ": missing asset " + asset)
        if asset not in by_path:
            fail(sid + ": asset is missing from public/asset-manifest.json: " + asset)
        record = by_path[asset]
        if record.get("provenance") != scene.get("provenance"):
            fail(sid + ": scene provenance does not match asset manifest")
        used_assets.add(asset)
    if scene.get("kind") in {"reconstruction", "reenactment"} and scene.get("provenance") == "archival":
        fail(sid + ": reconstruction/reenactment cannot be labelled archival")
    if scene.get("provenance") == "reenactment" and "DRAMATIZED" not in scene.get("sourceLabel", "").upper():
        print("[warn] " + sid + ": add an explicit DRAMATIZED REENACTMENT sourceLabel")

expected_duration = episode.get("durationInFrames", end_frame)
if not isinstance(expected_duration, int) or expected_duration < end_frame:
    fail("durationInFrames is shorter than the final scene")

unused = set(by_path) - used_assets
for item in sorted(unused):
    print("[warn] manifest asset is not used by a scene: " + item)
print("[ok] " + str(len(scenes)) + " scenes, " + str(width) + "x" + str(height) + ", " + str(fps) + " fps, " + str(end_frame) + " frames")
