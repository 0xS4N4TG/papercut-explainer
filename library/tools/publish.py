#!/usr/bin/env python3
"""Publish a rendered reel with Upload-Post (optional). The papercut-publish skill calls this.

  python3 $PAPERCUT_LIB/tools/publish.py --platforms tiktok,youtube [--dry-run]       (run from the Remotion project dir)
  python3 $PAPERCUT_LIB/tools/publish.py --status <request_id>                          (or --job <job_id>)

  video     out/<episode.json "out">.mp4, or --video PATH
  title     --title, else the SAY line of the HOOK block in STORYBOARD.md (the YouTube title, 100 characters max)
  caption   --caption-file, default post.txt (written by the skill once the user approves the text)
  key       UPLOAD_POST_API_KEY and UPLOAD_POST_USER (the Upload-Post profile name), from the environment or the
            papercut config file (${XDG_CONFIG_HOME:-~/.config}/papercut-explainer/config.env)

It never publishes on its own: the skill shows the --dry-run output and waits for a yes. Every post is labelled as
AI-generated (is_ai_generated=true). The request_id is a hash of the video, the text, the platforms and the date,
and goes out as the Idempotency-Key too, so running the same command twice never posts twice.
Each publish is appended to out/published.jsonl. Stdlib only.

Exit codes: 0 published, scheduled or still processing; 1 usage or missing key (nothing sent);
2 rejected (4xx or plan limit, nothing posted); 3 failed; 4 unknown (do not publish again, check --status).
"""
import argparse
import hashlib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid

API = os.environ.get("UPLOAD_POST_API", "https://api.upload-post.com")
PLATFORMS = ("tiktok", "instagram", "youtube", "facebook", "linkedin", "x", "threads", "bluesky")
ALIAS = {"shorts": "youtube", "reels": "instagram", "twitter": "x"}
CAPTION_AS_TITLE = ("tiktok", "instagram", "x", "threads", "bluesky")  # these platforms post the title field as the text
REJECTED = (400, 401, 403, 422)
DONE = ("completed", "failed")
UNKNOWN_HINT = "Do not publish again. Check it with: publish.py --status {rid}"


def config_value(key):
    """The environment wins over the papercut config file, as in env.sh."""
    if os.environ.get(key):
        return os.environ[key]
    path = os.environ.get("PAPERCUT_CONFIG") or os.path.join(
        os.environ.get("XDG_CONFIG_HOME") or os.path.expanduser("~/.config"), "papercut-explainer", "config.env")
    try:
        with open(path, encoding="utf-8") as f:
            for line in f:
                k, _, v = line.strip().partition("=")
                if k == key and v:
                    return v
    except OSError:
        pass
    return ""


def parse_platforms(text):
    out = []
    for p in (x.strip().lower() for x in text.split(",") if x.strip()):
        p = ALIAS.get(p, p)
        if p not in PLATFORMS:
            raise SystemExit(f"unknown platform '{p}' (use {', '.join(PLATFORMS)}, or shorts, reels)")
        if p not in out:
            out.append(p)
    if not out:
        raise SystemExit("--platforms is empty")
    return out


def default_video():
    try:
        with open("episode.json", encoding="utf-8") as f:
            name = json.load(f).get("out")
    except (OSError, ValueError):
        name = None
    return f"out/{name}.mp4" if name else ""


def hook_say(path="STORYBOARD.md"):
    """The SAY line of the HOOK block that papercut-hook writes at the top of STORYBOARD.md."""
    try:
        with open(path, encoding="utf-8") as f:
            m = re.search(r"^SAY:\s*(.+?)\s*$", f.read(), re.M)
    except OSError:
        return ""
    return m.group(1) if m else ""


def request_id(video, fields):
    h = hashlib.sha256()
    with open(video, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    h.update(json.dumps(fields, sort_keys=True).encode())
    return "papercut-" + h.hexdigest()[:32]


def build_fields(a, platforms, title, caption):
    """Form fields as (name, value) pairs; platform[] repeats."""
    f = [("user", a.user)] + [("platform[]", p) for p in platforms]
    f += [("title", title), ("async_upload", "true"), ("is_ai_generated", "true")]
    if caption:
        f.append(("description", caption))  # YouTube, LinkedIn and Facebook post text
        f += [(f"{p}_title", caption) for p in platforms if p in CAPTION_AS_TITLE]
    if a.schedule:
        f.append(("scheduled_date", a.schedule))
        if a.timezone:
            f.append(("timezone", a.timezone))
    if a.private:
        f += [("privacy_level", "SELF_ONLY"), ("privacyStatus", "private")]
    if a.external_id:
        f.append(("external_id", a.external_id))
    return f


def multipart(fields, video):
    boundary = uuid.uuid4().hex
    parts = []
    for k, v in fields:
        parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
    with open(video, "rb") as f:
        data = f.read()
    name = os.path.basename(video).replace('"', "")
    parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="video"; filename="{name}"\r\n'
                 f"Content-Type: video/mp4\r\n\r\n".encode() + data + b"\r\n")
    parts.append(f"--{boundary}--\r\n".encode())
    return b"".join(parts), f"multipart/form-data; boundary={boundary}"


def call(req, timeout):
    """(http status, parsed JSON or None). Network errors come back as status 0."""
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            code, raw = r.status, r.read()
    except urllib.error.HTTPError as e:
        code, raw = e.code, e.read()
        e.close()
    except (urllib.error.URLError, OSError) as e:
        return 0, {"message": str(getattr(e, "reason", e))}
    try:
        body = json.loads(raw)
    except ValueError:
        body = None
    return code, body if isinstance(body, dict) else None


def get_status(key, rid=None, job=None):
    q = urllib.parse.urlencode({"job_id": job} if job else {"request_id": rid})
    req = urllib.request.Request(f"{API}/api/uploadposts/status?{q}", headers={"Authorization": f"Apikey {key}"})
    return call(req, 30)


def report(body):
    for r in body.get("results") or []:
        if isinstance(r, dict):
            p = r.get("platform", "?")
            url = r.get("post_url") or r.get("url") or ""
            err = r.get("error") or r.get("error_message") or ""
            state = r.get("status") or ("skipped" if r.get("skipped") else ("ok" if r.get("success") else "failed"))
            print(f"  {p}: {state} {url or err}".rstrip())


def links(body):
    res = (body or {}).get("results") or []
    rows = [dict(v, platform=k) for k, v in res.items() if isinstance(v, dict)] if isinstance(res, dict) else res
    return {r.get("platform"): r.get("post_url") or r.get("url") for r in rows
            if isinstance(r, dict) and (r.get("post_url") or r.get("url"))}


def wait(key, rid, seconds, sleep=time.sleep, job=None):
    """Poll the status until completed or failed. Returns (state, body); state 'processing' if time ran out.
    If the request_id is not found and the upload answered with a job_id, poll by job_id instead."""
    deadline = time.monotonic() + seconds
    body = {}
    while True:
        code, body = get_status(key, rid) if rid is not None else get_status(key, job=job)
        state = (body or {}).get("status")
        if code == 200 and state in DONE:
            return state, body
        if code == 404 or state == "not_found":
            if rid is not None and job:
                rid = None  # try the job_id the upload returned
                continue
            return "not_found", body or {}
        if time.monotonic() >= deadline:
            return "processing", body or {}
        sleep(10)


def publish(a, key, video, fields, rid, sleep=time.sleep):
    body, ctype = multipart(fields, video)
    req = urllib.request.Request(f"{API}/api/upload", data=body, method="POST", headers={
        "Authorization": f"Apikey {key}", "Content-Type": ctype, "Idempotency-Key": rid})
    code, resp = call(req, 600)
    msg = (resp or {}).get("message") or (resp or {}).get("error") or ""
    if code == 429:
        print(f"Plan limit reached, nothing was posted: {msg or 'HTTP 429'}")
        return "rejected", resp
    if code in REJECTED:
        print(f"Rejected (HTTP {code}), nothing was posted: {msg}")
        return "rejected", resp
    if 200 <= code < 300 and resp is not None:
        if a.schedule and resp.get("job_id"):  # async uploads return a job_id too; only --schedule makes it a scheduled post
            print(f"Scheduled for {resp.get('scheduled_date') or a.schedule}. job_id: {resp['job_id']}")
            return "scheduled", resp
        if resp.get("results") and not resp.get("request_id"):
            report({"results": [dict(v, platform=k) for k, v in resp["results"].items() if isinstance(v, dict)]})
            return "completed", resp
        print(f"Accepted. request_id: {rid}")
        if a.wait <= 0:
            return "processing", resp
        state, st = wait(key, rid, a.wait, sleep, job=resp.get("job_id"))
        report(st)
        if state == "not_found":
            return "unknown", st
        return state, st
    # 5xx, a dropped connection or a 2xx without readable JSON: the upload may still have gone through.
    print(f"No clear answer from Upload-Post (HTTP {code or 'none'}{': ' + msg if msg else ''}). Checking by request_id.")
    scode, st = get_status(key, rid)
    state = (st or {}).get("status")
    if scode == 200 and state and state != "not_found":
        print(f"Upload-Post has it: {state}.")
        report(st)
        return ("processing" if state not in DONE else state), st
    return "unknown", st


def main(argv=None, sleep=time.sleep):
    ap = argparse.ArgumentParser(description="Publish a rendered papercut reel with Upload-Post.")
    ap.add_argument("--platforms", help="comma-separated: " + ", ".join(PLATFORMS) + " (shorts = youtube, reels = instagram)")
    ap.add_argument("--video", help="default: out/<episode.json out>.mp4")
    ap.add_argument("--title", help="default: the HOOK SAY line in STORYBOARD.md")
    ap.add_argument("--caption-file", default="post.txt", help="post text (default post.txt)")
    ap.add_argument("--schedule", help="ISO-8601 date to publish at, e.g. 2026-12-01T18:00:00")
    ap.add_argument("--timezone", help="IANA zone for --schedule, e.g. Europe/Madrid (default UTC)")
    ap.add_argument("--private", action="store_true", help="TikTok SELF_ONLY and YouTube private, for a test post")
    ap.add_argument("--external-id", help="your own label, echoed back by the status endpoint")
    ap.add_argument("--user", help="Upload-Post profile name (default $UPLOAD_POST_USER)")
    ap.add_argument("--wait", type=int, default=900, help="seconds to poll the status after sending (0 = don't)")
    ap.add_argument("--dry-run", action="store_true", help="print what would be sent and stop")
    ap.add_argument("--status", metavar="REQUEST_ID", help="print the status of an earlier publish and stop")
    ap.add_argument("--job", metavar="JOB_ID", help="print the status of a scheduled post and stop")
    a = ap.parse_args(argv)

    key = config_value("UPLOAD_POST_API_KEY")
    if a.status or a.job:
        if not key:
            print("UPLOAD_POST_API_KEY is not set.")
            return 1
        code, body = get_status(key, a.status, a.job)
        print(f"status: {(body or {}).get('status') or 'HTTP ' + str(code)}")
        report(body or {})
        return 0 if code == 200 else 4

    if not a.platforms:
        ap.error("--platforms is required")
    platforms = parse_platforms(a.platforms)
    video = a.video or default_video()
    if not video or not os.path.isfile(video):
        print(f"No rendered video at '{video or 'out/<name>.mp4'}'. Render it first (render.sh), or pass --video.")
        return 1
    title = (a.title or hook_say()).strip()
    if not title:
        print("No title: pass --title, or write the HOOK block (SAY line) in STORYBOARD.md.")
        return 1
    if "youtube" in platforms and len(title) > 100:
        print(f"The title is {len(title)} characters; YouTube allows 100. Shorten it with --title.")
        return 1
    caption = ""
    if os.path.isfile(a.caption_file):
        with open(a.caption_file, encoding="utf-8") as f:
            caption = f.read().strip()
    a.user = a.user or config_value("UPLOAD_POST_USER")

    fields = build_fields(a, platforms, title, caption)
    rid = request_id(video, fields)
    fields.append(("request_id", rid))

    when = f"{a.schedule} {a.timezone or 'UTC'}" if a.schedule else "now"
    print(f"Video:     {video} ({os.path.getsize(video) / 1e6:.1f} MB)")
    print(f"Profile:   {a.user or '(UPLOAD_POST_USER not set)'}")
    print(f"Platforms: {', '.join(platforms)}{' (private)' if a.private else ''}")
    print(f"When:      {when}")
    print(f"Title:     {title}")
    print("Caption:   " + (caption.replace("\n", "\n           ") if caption else f"(none: {a.caption_file} not found, the title is used)"))
    print("AI label:  on (is_ai_generated=true)")
    print(f"request_id: {rid}")
    if a.dry_run:
        print("Dry run: nothing was sent.")
        return 0
    if not key or not a.user:
        print("Set UPLOAD_POST_API_KEY and UPLOAD_POST_USER (environment or config.env). Nothing was sent.")
        return 1

    state, resp = publish(a, key, video, fields, rid, sleep)
    if state == "unknown":
        print("Status unknown. " + UNKNOWN_HINT.format(rid=rid))
    elif state == "processing":
        print("Still processing. " + UNKNOWN_HINT.format(rid=rid))
    else:
        print(f"Result: {state}")
    try:
        os.makedirs("out", exist_ok=True)
        with open("out/published.jsonl", "a", encoding="utf-8") as f:
            f.write(json.dumps({"at": time.strftime("%Y-%m-%dT%H:%M:%S"), "request_id": rid, "video": video,
                                "platforms": platforms, "schedule": a.schedule, "state": state,
                                "job_id": (resp or {}).get("job_id"), "links": links(resp)}) + "\n")
    except OSError:
        pass
    return {"completed": 0, "scheduled": 0, "processing": 0, "rejected": 2, "failed": 3}.get(state, 4)


if __name__ == "__main__":
    sys.exit(main())
