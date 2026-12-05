#!/usr/bin/env python3
"""Join an episode's final VO lines into <project>/assets/vo/vo.wav and write <project>/timing.json (word times).

usage: python3 vo.py <hyperframes project> [--lines DIR] [--script FILE] [--no-asr] [--model small.en]
  --lines   folder with <line_id>.wav for every script line   (default: <project>/../narration/voice/final_narrator)
  --script  script.json                                       (default: <project>/../narration/script.json)
  --no-asr  spread words over each line by length instead of transcribing (also used when a line is silent,
            e.g. from library/tools/placeholder_vo.py, or when faster-whisper isn't installed)
Gaps between lines come from <project>/hf-episode.json: "lead", "gap", "gaps" {line_id: extra s}, "tail".
Needs ffmpeg. Word times need a python with faster-whisper, soundfile and librosa (the voice venv has them).
"""
import argparse, difflib, json, os, re, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument("project")
ap.add_argument("--lines")
ap.add_argument("--script")
ap.add_argument("--no-asr", action="store_true")
ap.add_argument("--model", default=os.environ.get("FASTER_WHISPER_MODEL", "small.en"))
a = ap.parse_args()

P = os.path.abspath(a.project)
EP = json.load(open(os.path.join(P, "hf-episode.json")))
lines_dir = a.lines or os.path.join(P, "..", "narration", "voice", "final_narrator")
script = json.load(open(a.script or os.path.join(P, "..", "narration", "script.json")))
LEAD, GAP, TAIL, GAPS = EP.get("lead", 0.1), EP.get("gap", 0.14), EP.get("tail", 1.0), EP.get("gaps", {})
tmp = os.path.join(P, ".vo_tmp"); os.makedirs(tmp, exist_ok=True)
os.makedirs(os.path.join(P, "assets", "vo"), exist_ok=True)


def run(*cmd):
    subprocess.run(cmd, check=True)


def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))


def peak_db(p):
    out = subprocess.run(["ffmpeg", "-nostats", "-i", p, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.search(r"max_volume: (-?[\d.]+|-inf) dB", out)
    return -999.0 if not m or m.group(1) == "-inf" else float(m.group(1))


# 1. trim, high-pass and loudness-normalise each line (silent placeholder lines are only resampled)
parts, silent = [], {}
for ln in script:
    src = os.path.join(lines_dir, ln["id"] + ".wav")
    out = os.path.join(tmp, ln["id"] + ".wav")
    silent[ln["id"]] = peak_db(src) < -60
    if silent[ln["id"]]:
        run("ffmpeg", "-v", "error", "-y", "-i", src, "-ar", "48000", "-ac", "1", out)
    else:
        run("ffmpeg", "-v", "error", "-y", "-i", src, "-af",
            "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
            "highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "1", out)
    parts.append(out)

# 2. word times
model = None
if not a.no_asr and not all(silent.values()):
    try:
        from faster_whisper import WhisperModel
        import soundfile as sf, numpy as np, librosa
        model = WhisperModel(a.model, device="auto", compute_type="int8")
    except Exception as e:  # noqa: BLE001
        print(f"no ASR ({e.__class__.__name__}: {e}); spreading words by length", file=sys.stderr)

norm = lambda w: re.sub(r"[^a-z0-9%]", "", w.lower())
NUMS = {"zero": "0", "one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6", "seven": "7", "eight": "8",
        "nine": "9", "ten": "10", "eleven": "11", "twelve": "12", "twenty": "20", "fifty": "50", "eighty": "80", "hundred": "100"}


def spread(words, d):
    w = [max(2, len(x)) for x in words]
    tot, t, out = sum(w), 0.0, []
    for x in w:
        seg = d * x / tot
        out.append((t, t + seg * 0.9)); t += seg
    return out


timing = {"lines": []}
t = LEAD
for ln, p in zip(script, parts):
    d = dur(p)
    words = ln["text"].split()
    if model is None or silent[ln["id"]]:
        times = spread(words, d); how = "spread"
    else:
        a16, sr = sf.read(p)
        a16 = librosa.resample(a16.astype(np.float32), orig_sr=sr, target_sr=16000)
        segs, _ = model.transcribe(a16, word_timestamps=True, initial_prompt=ln["text"])
        heard = [w for s in segs for w in s.words]
        sw = [NUMS.get(norm(w), norm(w)) for w in words]
        hw = [NUMS.get(norm(w.word), norm(w.word)) for w in heard]
        times = [None] * len(words)
        for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(a=sw, b=hw, autojunk=False).get_opcodes():
            if tag == "equal":
                for k in range(i2 - i1):
                    times[i1 + k] = (heard[j1 + k].start, heard[j1 + k].end)
            elif tag == "replace":   # ASR split or respelled these ("my-tool" -> "my tool", "9:16" -> "9x16", a spelled-out
                s0, s1 = heard[j1].start, heard[j2 - 1].end   # keyword): they share the span it heard, by word length
                for k, (a0, a1) in zip(range(i1, i2), spread(words[i1:i2], s1 - s0)):
                    times[k] = (s0 + a0, s0 + a1)
        known = [(i, x) for i, x in enumerate(times) if x] or [(0, (0.0, 0.3))]
        for i in range(len(words)):  # interpolate words ASR missed between known neighbours
            if times[i]:
                continue
            prev = max((k for k in known if k[0] < i), default=None, key=lambda k: k[0])
            nxt = min((k for k in known if k[0] > i), default=None, key=lambda k: k[0])
            s0, s1 = (prev[1][1] if prev else 0.0), (nxt[1][0] if nxt else d)
            n0, n1 = (prev[0] if prev else -1), (nxt[0] if nxt else len(words))
            st = s0 + (s1 - s0) * (i - n0) / (n1 - n0)
            times[i] = (st, min(st + 0.25, d))
        how = f"asr {sum(1 for x in times if x)}/{len(words)}: {' '.join(w.word.strip() for w in heard)}"
    print(f"{ln['id']}: {d:.2f}s  {how}")
    timing["lines"].append({"id": ln["id"], "start": round(t, 3), "end": round(t + d, 3),
                            "words": [{"w": w, "s": round(t + s, 3), "e": round(t + e, 3)} for w, (s, e) in zip(words, times)]})
    t += d + GAP + GAPS.get(ln["id"], 0)
timing["total"] = round(timing["lines"][-1]["end"] + TAIL, 3)

# 3. concatenate with the gaps
lst = os.path.join(tmp, "list.txt")
with open(lst, "w") as f:
    lead = os.path.join(tmp, "lead.wav")
    run("ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", str(LEAD), lead)
    f.write(f"file '{lead}'\n")
    for i, p in enumerate(parts):
        f.write(f"file '{p}'\n")
        if i < len(parts) - 1:
            g = os.path.join(tmp, f"gap{i}.wav")
            run("ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", str(GAP + GAPS.get(script[i]["id"], 0)), g)
            f.write(f"file '{g}'\n")
out = os.path.join(P, "assets", "vo", "vo.wav")
run("ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c:a", "pcm_s16le", out)
json.dump(timing, open(os.path.join(P, "timing.json"), "w"), indent=1)
print(f"assets/vo/vo.wav {dur(out):.2f}s, video {timing['total']:.2f}s -> timing.json")
