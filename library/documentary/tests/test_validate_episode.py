"""Regression tests for documentary episode validation."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


REPO = Path(__file__).resolve().parents[3]
VALIDATOR = REPO / "library" / "documentary" / "tools" / "validate_episode.py"


class ValidateEpisodeTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.project = Path(self.temp.name) / "documentary"
        (self.project / "public" / "assets").mkdir(parents=True)
        self.episode_path = self.project / "episode.json"
        self.manifest_path = self.project / "public" / "asset-manifest.json"
        self.episode = {
            "comp": "TestDocumentary",
            "width": 1920,
            "height": 1080,
            "fps": 30,
            "durationInFrames": 30,
            "audio": {"voiceover": "", "music": "", "effects": ""},
            "scenes": [{
                "id": "S01",
                "from": 0,
                "durationInFrames": 30,
                "kind": "graphic",
                "provenance": "illustration",
            }],
        }
        self.write_manifest([])
        self.write_episode()

    def tearDown(self):
        self.temp.cleanup()

    def write_episode(self):
        self.episode_path.write_text(json.dumps(self.episode), encoding="utf-8")

    def write_manifest(self, assets):
        self.manifest_path.write_text(json.dumps({"assets": assets}), encoding="utf-8")

    def run_validator(self):
        return subprocess.run(
            [sys.executable, str(VALIDATOR), str(self.episode_path)],
            capture_output=True,
            text=True,
            check=False,
        )

    def archival_record(self, path="assets/archive.jpg"):
        return {
            "id": "A001",
            "path": path,
            "creator": "Test archive",
            "title": "Test archival photograph",
            "representedDate": "circa 1910",
            "rights": "Public domain",
            "provenance": "archival",
            "archiveId": "TEST-001",
        }

    def test_valid_graphic_episode_passes(self):
        result = self.run_validator()
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_overlapping_scenes_fail(self):
        self.episode["scenes"].append({
            "id": "S02",
            "from": 20,
            "durationInFrames": 15,
            "kind": "graphic",
            "provenance": "illustration",
        })
        self.write_episode()
        self.assertNotEqual(self.run_validator().returncode, 0)

    def test_archival_media_requires_matching_provenance_record(self):
        (self.project / "public" / "assets" / "archive.jpg").write_bytes(b"fixture")
        self.write_manifest([self.archival_record()])
        self.episode["scenes"][0].update({
            "kind": "archival-image",
            "provenance": "archival",
            "asset": "assets/archive.jpg",
        })
        self.write_episode()
        result = self.run_validator()
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_asset_path_traversal_fails(self):
        self.write_manifest([self.archival_record("../outside.jpg")])
        result = self.run_validator()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("must stay inside public", result.stderr)

    def test_map_requires_route(self):
        self.episode["scenes"][0]["kind"] = "map"
        self.write_episode()
        result = self.run_validator()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("requires a route", result.stderr)

    def test_parallax_layers_require_manifested_files_with_matching_provenance(self):
        layer_paths = {
            "background": "assets/parallax-background.png",
            "midground": "assets/parallax-midground.png",
            "foreground": "assets/parallax-foreground.png",
        }
        records = []
        for index, (layer, path) in enumerate(layer_paths.items(), start=1):
            (self.project / "public" / path).write_bytes(b"fixture")
            records.append({
                "id": "P00" + str(index),
                "path": path,
                "creator": "Documentary art department",
                "title": layer.title() + " layer",
                "representedDate": "Modern composite layer",
                "rights": "Original production asset",
                "provenance": "illustration",
            })
        self.write_manifest(records)
        self.episode["scenes"][0].update({
            "kind": "parallax",
            "provenance": "illustration",
            "parallax": layer_paths,
        })
        self.write_episode()
        result = self.run_validator()
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_parallax_requires_all_three_layers(self):
        self.episode["scenes"][0].update({
            "kind": "parallax",
            "provenance": "illustration",
            "parallax": {"background": "assets/background.png"},
        })
        self.write_episode()
        result = self.run_validator()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("missing midground", result.stderr)

    def test_audio_reference_must_exist(self):
        self.episode["audio"]["voiceover"] = "vo/missing.wav"
        self.write_episode()
        self.assertNotEqual(self.run_validator().returncode, 0)


if __name__ == "__main__":
    unittest.main()
