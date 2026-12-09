#!/usr/bin/env python3
"""Assemble line-level narration WAVs and word timings into a documentary soundtrack."""
from __future__ import annotations

import argparse
import json
import math
import re
import shutil
import subprocess
import sys
import wave
from pathlib import Path


def fail(message: str) -> None:
    print("[error] " + message, file=sys.stderr)
    raise SystemExit(1)


def read_json(path: Path, label: str):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError) as exc:
        fail("cannot read " + label + ": " + str(exc))


def read_vo_timing(path: Path):
    source = path.read_text(encoding="utf-8")
    match = re.search(r"const\\s+VO\\s*=\\s*(\\{.*\\})\\s*;?\\s*$", source, re.S)
    if not match:
        fail("timing file must contain a JSON 'const VO = {...};' block: " + str(path))
    try:
        data = json.loads(match.group(1))
    except json.JSONDecodeError as exc:
        fail("invalid VO timing JSON: " + str(exc))
    if not isinstance(data, dict) or not isinstance(data.get("order"), list) or not isinstance(data.get("seg"), dict):
        fail("timing data must contain order[] and seg{}")
    return data


def wav_duration(path: Path) -> float:
    try:
        with wave.open(str(path), "rb") as audio:
            rate = audio.getframerate()
            if rate <= 0:
                fail("invalid sample rate in " + str(path))
            return audio.getnframes() / rate
    except (wave.Error, OSError) as exc:
        fail("expected a readable PCM WAV file at " + str(path) + ": " + str(exc))


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--episode", default="episode.json", help="episode manifest in the current documentary project")
    parser.add_argument("--narration", default="../narration", help="narration directory containing script.json and timing_narrator.js")
    parser.add_argument("--timing", default="timing_narrator.js")
    parser.add_argument("--lead-in", type=float, default=0.2, help="silence before the first narration line, in seconds")
    parser.add_argument("--gap", type=float, default=0.22, help="silence between narration lines, in seconds")
    parser.add_argument("--output", default="public/vo/voiceover.wav")
    parser.add_argument("--captions", default="public/vo/captions.json")
    args = parser.parse_args()

    if not math.isfinite(args.lead_in) or args.lead_in < 0:
        fail("--lead-in must be a finite, non-negative number")
    if not math.isfinite(args.gap) or args.gap < 0:
        fail("--gap must be a finite, non-negative number")
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        fail("ffmpeg is required to assemble narration")

    project = Path(args.episode).resolve().parent
    narration_dir = Path(args.narration)
    if not narration_dir.is_absolute():
        narration_dir = (project / narration_dir).resolve()
    else:
        narration_dir = narration_dir.resolve()

    script = read_json(narration_dir / "script.json", "narration script")
    if not isinstance(script, list) or not script:
        fail("narration/script.json must be a non-empty array of {id, text} lines")
    script_ids = set()
    for line in script:
        if not isinstance(line, dict) or not isinstance(line.get("id"), str) or not isinstance(line.get("text"), str):
            fail("each narration line needs string id and text fields")
        if not line["id"].strip() or line["id"] in script_ids:
            fail("narration line ids must be non-empty and unique")
        script_ids.add(line["id"])

    timing = read_vo_timing(narration_dir / args.timing)
    order = timing["order"]
    segments = timing["seg"]
    if not order or len(order) != len(set(order)):
        fail("timing order must contain unique narration line ids")
    if set(order) != script_ids:
        fail("timing line ids must match narration/script.json exactly")
    if any(not isinstance(segments.get(line_id), dict) for line_id in order):
        fail("one or more narration lines are missing timing segments")

    inputs = []
    captions = []
    cursor = args.lead_in
    total_end = cursor
    filter_parts = []
    for index, line_id in enumerate(order):
        segment = segments[line_id]
        file_name = segment.get("file")
        if not isinstance(file_name, str) or not file_name.strip():
            fail(line_id + ": timing segment is missing its WAV file")
        relative = Path(file_name)
        if relative.is_absolute() or ".." in relative.parts:
            fail(line_id + ": WAV path must stay inside the narration directory")
        wav_path = (narration_dir / relative).resolve()
        if not wav_path.is_relative_to(narration_dir) or not wav_path.is_file():
            fail(line_id + ": narration WAV does not exist inside narration/: " + file_name)
        duration = wav_duration(wav_path)
        words = segment.get("words")
        if not isinstance(words, list):
            fail(line_id + ": timing segment must contain words[]")

        for word in words:
            if not isinstance(word, dict) or not isinstance(word.get("w"), str):
                fail(line_id + ": each timed word needs a string w field")
            start, end = word.get("s"), word.get("e")
            if (not isinstance(start, (int, float)) or isinstance(start, bool)
                    or not isinstance(end, (int, float)) or isinstance(end, bool)
                    or not math.isfinite(start) or not math.isfinite(end)
                    or start < 0 or end <= start or end > duration + 0.1):
                fail(line_id + ": invalid word timing for " + word.get("w", "?"))
            captions.append({
                "text": word["w"],
                "startMs": round((cursor + start) * 1000),
                "endMs": round((cursor + end) * 1000),
            })

        inputs.append((wav_path, cursor, duration))
        total_end = max(total_end, cursor + duration)
        cursor += duration
        if index < len(order) - 1:
            cursor += args.gap

    episode_path = Path(args.episode).resolve()
    episode = read_json(episode_path, "episode manifest")
    fps = episode.get("fps", 30)
    if not isinstance(fps, int) or isinstance(fps, bool) or fps <= 0:
        fail("episode fps must be a positive integer")
    required_frames = math.ceil(total_end * fps)
    duration_frames = episode.get("durationInFrames", 0)
    if not isinstance(duration_frames, int) or isinstance(duration_frames, bool) or duration_frames < required_frames:
        fail(
            "narration runs for " + format(total_end, ".2f") + "s (" + str(required_frames)
            + " frames), but episode.durationInFrames is " + str(duration_frames)
            + "; extend the scene timeline before building audio"
        )

    output = Path(args.output)
    captions_path = Path(args.captions)
    if not output.is_absolute():
        output = (project / output).resolve()
    if not captions_path.is_absolute():
        captions_path = (project / captions_path).resolve()
    public = (project / "public").resolve()
    if not output.is_relative_to(public) or not captions_path.is_relative_to(public):
        fail("audio and captions outputs must be inside the project's public/ directory")

    output.parent.mkdir(parents=True, exist_ok=True)
    captions_path.parent.mkdir(parents=True, exist_ok=True)
    temporary_output = output.with_name(output.stem + ".tmp" + output.suffix)

    command = [ffmpeg, "-v", "error", "-y"]
    for wav_path, _, _ in inputs:
        command.extend(["-i", str(wav_path)])
    for index, (_, offset, _) in enumerate(inputs):
        delay = round(offset * 1000)
        filter_parts.append(f"[{index}:a]aresample=48000,adelay={delay}:all=1[a{index}]")
    labels = "".join(f"[a{index}]" for index in range(len(inputs)))
    filter_parts.append(
        labels + f"amix=inputs={len(inputs)}:duration=longest:normalize=0,"
        + f"apad,atrim=duration={total_end:.3f},asetpts=N/SR/TB[mix]"
    )
    command.extend([
        "-filter_complex", ";".join(filter_parts), "-map", "[mix]",
        "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(temporary_output),
    ])
    try:
        subprocess.run(command, check=True)
        temporary_output.replace(output)
    except subprocess.CalledProcessError as exc:
        temporary_output.unlink(missing_ok=True)
        fail("ffmpeg failed while assembling the voiceover (exit " + str(exc.returncode) + ")")

    episode.setdefault("audio", {})["voiceover"] = output.relative_to(public).as_posix()
    episode_path.write_text(json.dumps(episode, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    captions_path.write_text(json.dumps(captions, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        "[ok] voiceover: " + str(output) + " | " + str(len(captions))
        + " word captions | " + format(total_end, ".2f") + "s"
    )


if __name__ == "__main__":
    main()
