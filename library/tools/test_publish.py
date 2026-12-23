#!/usr/bin/env python3
"""Tests for publish.py. No network: urlopen is replaced by a fake.

  python3 -m unittest discover -s library/tools -p 'test_*.py'
"""
import contextlib
import io
import json
import os
import shutil
import sys
import tempfile
import unittest
import urllib.error
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import publish  # noqa: E402


class Resp:
    def __init__(self, code, body):
        self.status, self._raw = code, body if isinstance(body, bytes) else json.dumps(body).encode()

    def read(self):
        return self._raw

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False


def http_error(code, body):
    return urllib.error.HTTPError("https://api.upload-post.com/api/upload", code, "err", {}, io.BytesIO(json.dumps(body).encode()))


class Fake:
    """Records every request; answers POST /api/upload and GET status from two queues."""

    def __init__(self, upload, status=()):
        self.upload, self.status, self.calls = list(upload), list(status), []

    def __call__(self, req, timeout=None):
        self.calls.append(req)
        nxt = (self.upload if req.get_method() == "POST" else self.status).pop(0)
        if isinstance(nxt, BaseException):
            raise nxt
        return nxt

    def posts(self):
        return [c for c in self.calls if c.get_method() == "POST"]

    def gets(self):
        return [c for c in self.calls if c.get_method() == "GET"]


class PublishTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()
        self.cwd = os.getcwd()
        os.chdir(self.dir)
        os.makedirs("out")
        with open("out/demo-papercut.mp4", "wb") as f:
            f.write(b"\x00\x00\x00\x18ftypmp42fake-video")
        with open("episode.json", "w") as f:
            json.dump({"comp": "Demo", "out": "demo-papercut"}, f)
        with open("STORYBOARD.md", "w") as f:
            f.write("HOOK\nSAY:   Vocalyst charges $15 a month to clone your voice.\nWRITE: $180 PER YEAR\n")
        with open("post.txt", "w") as f:
            f.write("Vocalyst charges $15 a month to clone your voice.\nFollow so the guide lands.\n#opensource")
        env = {"UPLOAD_POST_API_KEY": "test-key", "UPLOAD_POST_USER": "creator",
               "PAPERCUT_CONFIG": os.path.join(self.dir, "none.env")}
        self.env = mock.patch.dict(os.environ, env)
        self.env.start()

    def tearDown(self):
        self.env.stop()
        os.chdir(self.cwd)
        shutil.rmtree(self.dir)

    def run_main(self, argv, fake=None):
        out = io.StringIO()
        with mock.patch("urllib.request.urlopen", fake or Fake([])), contextlib.redirect_stdout(out):
            code = publish.main(argv, sleep=lambda s: None)
        return code, out.getvalue()

    def test_payload(self):
        fake = Fake([Resp(200, {"success": True, "request_id": "x"})],
                    [Resp(200, {"status": "completed", "results": [{"platform": "tiktok", "success": True, "post_url": "https://t/1"}]})])
        code, out = self.run_main(["--platforms", "tiktok,shorts", "--private"], fake)
        self.assertEqual(code, 0, out)
        req = fake.posts()[0]
        self.assertEqual(req.full_url, "https://api.upload-post.com/api/upload")
        self.assertEqual(req.get_header("Authorization"), "Apikey test-key")
        body = req.data.decode("latin-1")
        for name, value in [("user", "creator"), ("platform[]", "tiktok"), ("platform[]", "youtube"),
                            ("title", "Vocalyst charges $15 a month to clone your voice."), ("async_upload", "true"),
                            ("is_ai_generated", "true"), ("privacy_level", "SELF_ONLY"), ("privacyStatus", "private")]:
            self.assertIn(f'name="{name}"\r\n\r\n{value}\r\n', body)
        self.assertIn('name="tiktok_title"\r\n\r\nVocalyst charges $15 a month to clone your voice.\nFollow', body)
        self.assertNotIn('name="youtube_title"', body)
        self.assertIn('name="video"; filename="demo-papercut.mp4"', body)
        rid = req.get_header("Idempotency-key")
        self.assertTrue(rid.startswith("papercut-"))
        self.assertIn(f'name="request_id"\r\n\r\n{rid}\r\n', body)
        self.assertIn(f"request_id={rid}", fake.gets()[0].full_url)
        self.assertIn("https://t/1", out)
        with open("out/published.jsonl") as f:
            log = json.loads(f.readline())
        self.assertEqual((log["request_id"], log["state"], log["links"]), (rid, "completed", {"tiktok": "https://t/1"}))

    def test_request_id_is_stable(self):
        ids = []
        for _ in range(2):
            fake = Fake([Resp(200, {"success": True, "request_id": "x"})], [Resp(200, {"status": "completed"})])
            self.run_main(["--platforms", "tiktok"], fake)
            ids.append(fake.posts()[0].get_header("Idempotency-key"))
        self.assertEqual(ids[0], ids[1])

    def test_dry_run_sends_nothing(self):
        fake = Fake([])
        code, out = self.run_main(["--platforms", "tiktok", "--dry-run"], fake)
        self.assertEqual(code, 0)
        self.assertEqual(fake.calls, [])
        self.assertIn("Dry run", out)
        self.assertNotIn("test-key", out)

    def test_no_key_sends_nothing(self):
        os.environ.pop("UPLOAD_POST_API_KEY")
        fake = Fake([])
        code, out = self.run_main(["--platforms", "tiktok"], fake)
        self.assertEqual(code, 1)
        self.assertEqual(fake.calls, [])
        self.assertIn("UPLOAD_POST_API_KEY", out)

    def test_key_from_config_file(self):
        os.environ.pop("UPLOAD_POST_API_KEY")
        with open(os.environ["PAPERCUT_CONFIG"], "w") as f:
            f.write("PAPERCUT_LIB=/x\nUPLOAD_POST_API_KEY=file-key\n")
        fake = Fake([Resp(200, {"success": True, "job_id": "j1", "scheduled_date": "2026-12-02T10:00:00Z"})])
        code, out = self.run_main(["--platforms", "tiktok", "--schedule", "2026-12-02T10:00:00", "--timezone", "Europe/Madrid"], fake)
        self.assertEqual(code, 0, out)
        self.assertEqual(fake.posts()[0].get_header("Authorization"), "Apikey file-key")
        self.assertIn('name="timezone"\r\n\r\nEurope/Madrid\r\n', fake.posts()[0].data.decode("latin-1"))
        self.assertIn("job_id: j1", out)

    def test_async_job_id_is_not_scheduled(self):
        fake = Fake([Resp(200, {"success": True, "request_id": "x", "job_id": "j9"})],
                    [http_error(404, {"status": "not_found"}),
                     Resp(200, {"status": "completed", "results": [{"platform": "tiktok", "success": True, "post_url": "https://t/9"}]})])
        code, out = self.run_main(["--platforms", "tiktok"], fake)
        self.assertEqual(code, 0, out)
        self.assertNotIn("Scheduled", out)
        self.assertIn("request_id=", fake.gets()[0].full_url)
        self.assertIn("job_id=j9", fake.gets()[1].full_url)
        self.assertIn("https://t/9", out)
        self.assertEqual(len(fake.posts()), 1)

    def test_4xx_is_rejected_without_status_check(self):
        fake = Fake([http_error(403, {"success": False, "message": "TikTok uploads are not available on the Free plan."})])
        code, out = self.run_main(["--platforms", "tiktok"], fake)
        self.assertEqual(code, 2)
        self.assertEqual(len(fake.calls), 1)
        self.assertIn("Free plan", out)

    def test_429_shows_the_limit(self):
        fake = Fake([http_error(429, {"success": False, "message": "This upload would exceed your monthly limit."})])
        code, out = self.run_main(["--platforms", "tiktok"], fake)
        self.assertEqual(code, 2)
        self.assertEqual(len(fake.calls), 1)
        self.assertIn("monthly limit", out)

    def test_5xx_checks_status_and_does_not_retry(self):
        fake = Fake([http_error(502, {"error": "bad gateway"})], [http_error(404, {"status": "not_found"})])
        code, out = self.run_main(["--platforms", "tiktok"], fake)
        self.assertEqual(code, 4)
        self.assertEqual(len(fake.posts()), 1)
        self.assertEqual(len(fake.gets()), 1)
        self.assertIn("Do not publish again", out)

    def test_dropped_connection_found_by_status(self):
        fake = Fake([urllib.error.URLError("timed out")], [Resp(200, {"status": "in_progress", "results": []})])
        code, out = self.run_main(["--platforms", "tiktok"], fake)
        self.assertEqual(code, 0)
        self.assertEqual(len(fake.posts()), 1)
        self.assertIn("Upload-Post has it", out)

    def test_2xx_without_json_is_unknown(self):
        fake = Fake([Resp(200, b"<html>gateway</html>")], [urllib.error.URLError("down")])
        code, out = self.run_main(["--platforms", "tiktok"], fake)
        self.assertEqual(code, 4)
        self.assertEqual(len(fake.posts()), 1)

    def test_failed_upload(self):
        fake = Fake([Resp(200, {"success": True, "request_id": "x"})],
                    [Resp(200, {"status": "processing"}), Resp(200, {"status": "failed", "results": [{"platform": "tiktok", "success": False, "error": "spam"}]})])
        code, out = self.run_main(["--platforms", "tiktok"], fake)
        self.assertEqual(code, 3)
        self.assertIn("spam", out)

    def test_status_command(self):
        fake = Fake([], [Resp(200, {"status": "completed", "results": [{"platform": "youtube", "success": True, "post_url": "https://y/1"}]})])
        code, out = self.run_main(["--status", "papercut-abc"], fake)
        self.assertEqual(code, 0)
        self.assertIn("request_id=papercut-abc", fake.gets()[0].full_url)
        self.assertIn("https://y/1", out)

    def test_bad_platform_and_long_title(self):
        with self.assertRaises(SystemExit):
            publish.parse_platforms("myspace")
        code, out = self.run_main(["--platforms", "youtube", "--title", "x" * 101, "--dry-run"])
        self.assertEqual(code, 1)
        self.assertIn("100", out)


if __name__ == "__main__":
    unittest.main()
