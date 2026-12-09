#!/usr/bin/env python3
"""Validate documentary timing, media paths, provenance, rights and audio references."""
from __future__ import annotations

import json
import math
import re
import sys
from pathlib import Path, PurePosixPath
from typing import Any


VALID_KINDS = {
    "archival-image", "archival-video", "reconstruction",
    "reenactment", "artifact", "map", "parallax", "graphic",
}
VALID_PROVENANCE = {"archival", "reconstruction", "reenactment", "illustration"}
PLACEHOLDER_RIGHTS = {"todo", "tbd", "replace", "replace me", "unknown rights"}


def fail(message: str) -> None:
    print("[error] " + message, file=sys.stderr)
    raise SystemExit(1)


def load_json(path: Path, label: str) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        fail(label + " not found: " + str(path))
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        fail("could not read " + label + ": " + str(exc))


def is_int(value: Any) -> bool:
    return isinstance(value, int) and not isinstance(value, bool)


def relative_media_path(value: Any, label: str) -> str:
    if not isinstance(value, str) or not value.strip():
        fail(label + " must be a non-empty relative path")
    normalized = value.replace("\\", "/")
    path = PurePosixPath(normalized)
    if path.is_absolute() or any(part in {"", ".", ".."} for part in path.parts):
        fail(label + " must stay inside public/: " + value)
    if re.match(r"^[A-Za-z][A-Za-z0-9+.-]*:", normalized):
        fail(label + " must be a local public/ path, not a URL: " + value)
    return normalized


def check_public_file(project: Path, value: Any, label: str) -> str:
    relative = relative_media_path(value, label)
    public_dir = (project / "public").resolve()
    target = (public_dir / relative).resolve()
    if not target.is_relative_to(public_dir):
        fail(label + " escapes public/: " + relative)
    if not target.is_file():
        fail(label + " file does not exist: " + relative)
    return relative


def valid_coordinate_pair(value: Any, label: str) -> None:
    if not isinstance(value, list) or len(value) != 2:
        fail(label + " must be a [x, y] pair")
    x, y = value
    if (not isinstance(x, (int, float)) or isinstance(x, bool)
            or not isinstance(y, (int, float)) or isinstance(y, bool)
            or not math.isfinite(x) or not math.isfinite(y)):
        fail(label + " coordinates must be finite numbers")
    if not (0 <= x <= 1000 and 0 <= y <= 562.5):
        fail(label + " coordinates must fit the 1000 x 562.5 map viewBox")


def validate(path: Path) -> None:
    path = path.resolve()
    if not path.is_file():
        fail("episode file not found: " + str(path))
    episode = load_json(path, "episode manifest")
    if not isinstance(episode, dict):
        fail("episode manifest must be a JSON object")

    project = path.parent
    fps = episode.get("fps", 30)
    width, height = episode.get("width", 1920), episode.get("height", 1080)
    if not is_int(fps) or fps <= 0:
        fail("fps must be a positive integer")
    if not is_int(width) or width <= 0 or not is_int(height) or height <= 0:
        fail("width and height must be positive integers")
    if not isinstance(episode.get("comp"), str) or not episode["comp"].strip():
        fail("comp must be a non-empty Remotion composition id")

    scenes = episode.get("scenes")
    if not isinstance(scenes, list) or not scenes:
        fail("scenes must be a non-empty array")

    manifest_path = project / "public" / "asset-manifest.json"
    manifest = load_json(manifest_path, "asset manifest") if manifest_path.exists() else {"assets": []}
    if not isinstance(manifest, dict) or not isinstance(manifest.get("assets", []), list):
        fail("asset-manifest.json must contain an assets array")

    by_path: dict[str, dict[str, Any]] = {}
    seen_asset_ids: set[str] = set()
    for record in manifest.get("assets", []):
        if not isinstance(record, dict):
            fail("each asset manifest entry must be an object")
        asset_id = record.get("id")
        if not isinstance(asset_id, str) or not asset_id.strip():
            fail("each asset manifest record requires a non-empty id")
        if asset_id in seen_asset_ids:
            fail("duplicate asset id in manifest: " + asset_id)
        seen_asset_ids.add(asset_id)

        asset_path = relative_media_path(record.get("path"), "manifest asset path")
        if asset_path in by_path:
            fail("duplicate asset path in manifest: " + asset_path)
        if record.get("provenance") not in VALID_PROVENANCE:
            fail("asset " + asset_id + " has missing/invalid provenance")
        by_path[asset_path] = record

        for field in ("creator", "title", "representedDate", "rights"):
            value = record.get(field)
            if not isinstance(value, str) or not value.strip():
                fail("asset " + asset_id + " is missing " + field)
        rights = record["rights"].strip().lower()
        if rights in PLACEHOLDER_RIGHTS or rights.startswith("replace "):
            fail("asset " + asset_id + " still has placeholder rights")
        if record.get("provenance") == "archival" and not (
            record.get("sourceUrl") or record.get("archiveId")
        ):
            fail("archival asset " + asset_id + " needs sourceUrl or archiveId")

    seen_ids: set[str] = set()
    end_frame = 0
    used_assets: set[str] = set()

    for index, scene in enumerate(scenes):
        if not isinstance(scene, dict):
            fail("scene at index " + str(index) + " must be an object")
        sid = scene.get("id")
        if not isinstance(sid, str) or not sid.strip() or sid in seen_ids:
            fail("scene at index " + str(index) + " has a missing or duplicate id")
        seen_ids.add(sid)

        kind = scene.get("kind")
        provenance = scene.get("provenance")
        if kind not in VALID_KINDS:
            fail(sid + ": unsupported kind")
        if provenance not in VALID_PROVENANCE:
            fail(sid + ": missing/invalid provenance")

        start, duration = scene.get("from"), scene.get("durationInFrames")
        if not is_int(start) or start < 0 or not is_int(duration) or duration <= 0:
            fail(sid + ": invalid frame range")
        if start < end_frame:
            fail(sid + ": overlaps the previous scene")
        end_frame = start + duration

        if kind in {"archival-image", "archival-video"} and provenance != "archival":
            fail(sid + ": archival media must use archival provenance")
        if kind == "reconstruction" and provenance != "reconstruction":
            fail(sid + ": reconstruction scenes must use reconstruction provenance")
        if kind == "reenactment" and provenance != "reenactment":
            fail(sid + ": reenactment scenes must use reenactment provenance")

        asset = scene.get("asset")
        if kind in {"archival-image", "archival-video"} and not asset:
            fail(sid + ": archival media requires an asset path")
        if asset:
            relative = check_public_file(project, asset, sid + " asset")
            if relative not in by_path:
                fail(sid + ": asset is missing from public/asset-manifest.json: " + relative)
            if by_path[relative].get("provenance") != provenance:
                fail(sid + ": scene provenance does not match asset manifest")
            used_assets.add(relative)

        if kind == "parallax":
            layers = scene.get("parallax")
            required_layers = ("background", "midground", "foreground")
            if not isinstance(layers, dict):
                fail(sid + ": parallax scene requires a parallax layer object")
            for layer_name in required_layers:
                if not layers.get(layer_name):
                    fail(sid + ": parallax layer is missing " + layer_name)
            for layer_name in required_layers:
                layer_path = check_public_file(
                    project, layers[layer_name], sid + " parallax." + layer_name
                )
                if layer_path not in by_path:
                    fail(
                        sid + ": parallax layer is missing from public/asset-manifest.json: "
                        + layer_path
                    )
                if by_path[layer_path].get("provenance") != provenance:
                    fail(sid + ": parallax layer provenance does not match the scene")
                used_assets.add(layer_path)
            if len({layers[name] for name in required_layers}) != len(required_layers):
                fail(sid + ": background, midground and foreground must be separate layer files")

        if kind == "map":
            route = scene.get("route")
            if not isinstance(route, dict):
                fail(sid + ": map scene requires a route object")
            d = route.get("path")
            if not isinstance(d, str) or not d.strip() or not re.fullmatch(
                r"[MmLlHhVvCcSsQqTtAaZz0-9eE,. +\-]+", d
            ):
                fail(sid + ": route.path must be a valid SVG path-data string")
            valid_coordinate_pair(route.get("start"), sid + " route.start")
            valid_coordinate_pair(route.get("end"), sid + " route.end")

        camera = scene.get("camera", {})
        if camera is not None:
            if not isinstance(camera, dict):
                fail(sid + ": camera must be an object")
            intensity = camera.get("intensity", 1)
            if (not isinstance(intensity, (int, float)) or isinstance(intensity, bool)
                    or not math.isfinite(intensity) or not 0 <= intensity <= 2):
                fail(sid + ": camera.intensity must be between 0 and 2")

        if provenance == "reenactment" and "DRAMATIZED" not in str(
            scene.get("sourceLabel", "")
        ).upper():
            print("[warn] " + sid + ": add an explicit DRAMATIZED REENACTMENT sourceLabel")

    duration = episode.get("durationInFrames", end_frame)
    if not is_int(duration) or duration < end_frame:
        fail("durationInFrames must be an integer at least as long as the final scene")

    audio = episode.get("audio", {})
    if not isinstance(audio, dict):
        fail("audio must be an object")
    for field in ("voiceover", "music", "effects"):
        value = audio.get(field)
        if value:
            check_public_file(project, value, "audio." + field)

    for unused in sorted(set(by_path) - used_assets):
        print("[warn] manifest asset is not used by a scene: " + unused)

    print(
        "[ok] " + str(len(scenes)) + " scenes, " + str(width) + "x" + str(height)
        + ", " + str(fps) + " fps, " + str(end_frame) + " frames"
    )


if __name__ == "__main__":
    validate(Path(sys.argv[1] if len(sys.argv) > 1 else "episode.json"))
