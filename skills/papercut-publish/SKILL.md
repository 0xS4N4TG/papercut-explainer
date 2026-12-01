---
name: papercut-publish
description: Post a finished papercut reel to TikTok, YouTube Shorts, Instagram Reels and other networks through Upload-Post (optional, needs an Upload-Post API key). Drafts the post from the caption plan and the hook, shows exactly what goes out, and publishes only after the user says yes. Use for "publish this reel", "post it to TikTok and Shorts", "schedule the reel for tomorrow 6 pm".
---

# Papercut publish

An optional last step. The pipeline ends at the mp4 in `out/`, and that is still the default: this skill only runs when the user asks to post. It publishes through [Upload-Post](https://www.upload-post.com), one API key for TikTok, YouTube, Instagram, Facebook, LinkedIn, X, Threads and Bluesky. Without a key, nothing changes; post the mp4 by hand.

## Preflight

- Install: **Standard** or Full, because it needs a rendered master. The script is stdlib Python, nothing else to install.
- Library: `$PAPERCUT_LIB`, else the `PAPERCUT_LIB=` line in `~/.config/papercut-explainer/config.env`, else ask once.
- Key and profile: `UPLOAD_POST_API_KEY` and `UPLOAD_POST_USER` (the profile name in Upload-Post, where the social accounts are connected), from the environment or as lines in the config file above. If they are missing, say so in one line, point to upload-post.com for a key, and stop. Never ask the user to paste the key into the chat, and never write it into the episode.
- Work from the project's `papercut/` folder. The master is `out/<episode.json "out">.mp4`. If it is not there, the reel is not rendered yet: hand over to `papercut-build`, which renders only when asked.

## 1. Draft the post

Reuse what the earlier stages wrote; do not invent new copy.

- **Title**: the SAY line of the HOOK block at the top of `STORYBOARD.md`. It is the YouTube title (100 characters at most) and the fallback text everywhere else.
- **Caption**: the caption plan in `research/facts.md` (strategy notes): the hook as the first line, the follow line, READ BELOW with the useful part, the send prompt, 3-5 hashtags. If there is no plan, write one with the rules in `papercut-strategy` section 4.
- **Platforms**: the ones the user named. "Shorts" is `youtube`, "Reels" is `instagram`. Ask if they named none.
- **When**: now, or a date and time the user gives (with their time zone).

Write the caption to `papercut/post.txt`. The script reads it from there, so an edit by the user before posting is just an edit to that file.

## 2. Show it and ask

```
python3 $PAPERCUT_LIB/tools/publish.py --platforms tiktok,youtube --dry-run
```

Add `--schedule 2026-12-02T18:00:00 --timezone Europe/Madrid` for a scheduled post, `--private` for a test (TikTok only-me, YouTube private). The dry run sends nothing. Show the user its output: video, profile, platforms, when, title, caption. Then ask for a clear yes. A request to "make the reel" or "render it" is not a yes to post, and nothing here runs at the end of a render or a batch.

## 3. Publish

The same command without `--dry-run`. It uploads the master with `async_upload`, then polls the status for up to 15 minutes and prints each platform's result and post link.

- Every post goes out labelled as AI-generated (`is_ai_generated=true`): the backdrops are AI-generated images and the voice is often synthetic, and TikTok, YouTube and Instagram ask creators to disclose that.
- The `request_id` is a hash of the video, the text, the platforms and the date, and is sent as the `Idempotency-Key` too. Running the same command twice returns the first post instead of making a second one. A changed caption is a new post.
- Each publish is appended to `out/published.jsonl` (request_id, platforms, result), for the autopsy.

What the result means:

| Exit | Result | What to do |
|---|---|---|
| 0 | completed, scheduled (a `job_id`) or still processing | Give the user the links. For a slow one, check later with `--status <request_id>` (or `--job <job_id>`). |
| 2 | rejected: a 400/401/403/422 or the plan's limit (429) | Nothing was posted. Show the message (an unconnected account, TikTok on a free plan, a limit). Fix it, then ask again before re-running. |
| 3 | failed | Show each platform's error. Ask before trying again. |
| 4 | unknown: a 5xx, a dropped connection or an unreadable answer, and the status check could not confirm it | **Do not publish again.** It may have gone out. Run `--status <request_id>` a few minutes later and report what it says. |

## Hand-off

After posting, `papercut-strategy` runs the autopsy at about 2 h and 24 h. The links and request ids are in `out/published.jsonl`.
