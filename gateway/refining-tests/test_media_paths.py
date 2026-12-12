"""Tests for shared candidate-media resolution, permitted roots, and receipt integrity."""
from __future__ import annotations

import hashlib
import importlib
import json
import tempfile
import unittest
from pathlib import Path

from shared.media_paths import (
    ForbiddenDestinationError,
    HashMismatchError,
    MissingMediaError,
    ROOT,
    default_staging_path,
    inventory_videos,
    resolve_candidate_media,
    validate_delivery_target,
)

refining = importlib.import_module("gateway.refining-tests.check")


def _sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


class MediaPathTests(unittest.TestCase):
    def setUp(self):
        td = tempfile.TemporaryDirectory()
        self.addCleanup(td.cleanup)
        self.root = Path(td.name)
        for name in ("trial vids", "echo vids", "YT-videos"):
            (self.root / name).mkdir()
        self.packet = self.root / "echo-engine" / "demo" / "renders" / "gateway" / "render-abc"
        self.packet.mkdir(parents=True)

    def _write_manifest(self, sha256: str, **extra):
        data = {"sha256": sha256, "target": str(self.root / "echo vids" / "demo.mp4"), "technical": {"duration": 10}, "shots": []}
        data.update(extra)
        (self.packet / "refining-pass.json").write_text(json.dumps(data), encoding="utf-8")

    def test_explicit_stored_legacy_and_moved_resolution(self):
        payload = b"exact-candidate-bytes"
        sha = _sha(payload)
        self._write_manifest(sha)

        # Missing everywhere
        with self.assertRaises(MissingMediaError):
            resolve_candidate_media(self.packet, repo_root=self.root)

        # Moved into permitted root
        moved = self.root / "echo vids" / "moved.mp4"
        moved.write_bytes(payload)
        res = resolve_candidate_media(self.packet, repo_root=self.root)
        self.assertEqual(res.source, "root_lookup")
        self.assertEqual(res.path, moved.resolve())

        # Deterministic precedence when identical bytes exist in trial vids + echo vids
        trial_dup = self.root / "trial vids" / "dup.mp4"
        trial_dup.write_bytes(payload)
        res_dup = resolve_candidate_media(self.packet, repo_root=self.root)
        self.assertEqual(res_dup.path, trial_dup.resolve())

        # Legacy adjacent candidate.mp4
        legacy = self.packet / "candidate.mp4"
        legacy.write_bytes(payload)
        res_leg = resolve_candidate_media(self.packet, repo_root=self.root)
        self.assertEqual(res_leg.source, "legacy_adjacent")

        # Hash mismatch on legacy adjacent fails loudly
        legacy.write_bytes(b"corrupted")
        with self.assertRaises(HashMismatchError):
            resolve_candidate_media(self.packet, repo_root=self.root)
        legacy.unlink()

        # Stored reference
        stored = self.root / "trial vids" / "stored.mp4"
        stored.write_bytes(payload)
        self._write_manifest(sha, media_path="trial vids/stored.mp4")
        res_stored = resolve_candidate_media(self.packet, repo_root=self.root)
        self.assertEqual(res_stored.source, "stored_ref")
        self.assertEqual(res_stored.path, stored.resolve())

        # Explicit path (good & bad)
        explicit = self.root / "YT-videos" / "explicit.mp4"
        explicit.write_bytes(payload)
        res_exp = resolve_candidate_media(self.packet, explicit_path=explicit, repo_root=self.root)
        self.assertEqual(res_exp.source, "explicit")
        bad_explicit = self.root / "YT-videos" / "wrong.mp4"
        bad_explicit.write_bytes(b"wrong-bytes")
        with self.assertRaises(HashMismatchError):
            resolve_candidate_media(self.packet, explicit_path=bad_explicit, repo_root=self.root)

    def test_delivery_target_restrictions_and_traversal_rejection(self):
        yt = validate_delivery_target(self.root / "YT-videos" / "01.mp4", engine="minimalism", allow_trial=False, repo_root=self.root)
        self.assertEqual(yt.parent.name, "YT-videos")

        echo_ok = validate_delivery_target(self.root / "echo vids" / "c.mp4", engine="echo", allow_trial=False, repo_root=self.root)
        self.assertEqual(echo_ok.parent.name, "echo vids")

        with self.assertRaises(ForbiddenDestinationError):
            validate_delivery_target(self.root / "echo vids" / "c.mp4", engine="minimalism", allow_trial=False, repo_root=self.root)

        with self.assertRaises(ForbiddenDestinationError):
            validate_delivery_target(self.root / "trial vids" / "t.mp4", engine="echo", allow_trial=False, repo_root=self.root)

        with self.assertRaises(ForbiddenDestinationError):
            validate_delivery_target(self.root / "YT-videos" / ".." / "escape.mp4", engine="echo", allow_trial=True, repo_root=self.root)

        with self.assertRaises(ForbiddenDestinationError):
            validate_delivery_target(self.root / "YT-videos" / "bad.mov", engine="echo", allow_trial=True, repo_root=self.root)

        staged = default_staging_path("echo", "endowment-effect", "render-123", repo_root=self.root)
        self.assertEqual(staged.parent, (self.root / "trial vids").resolve())
        self.assertIn("echo--endowment-effect--render-123.mp4", staged.name)

    def test_inventory_recognizes_common_video_extensions(self):
        (self.root / "YT-videos" / "a.mp4").write_bytes(b"1")
        (self.root / "useful github repos" / "sample").mkdir(parents=True)
        for ext in (".webm", ".mov", ".mkv", ".avi", ".mts", ".ogv"):
            (self.root / "useful github repos" / "sample" / f"v{ext}").write_bytes(b"2")
        inv = inventory_videos(repo_root=self.root)
        self.assertEqual(inv["allowed_counts"]["YT-videos"], 1)
        self.assertEqual(inv["outside_counts"]["useful github repos"], 6)

    def test_surviving_workspace_control_media_resolves(self):
        ctrl = ROOT / "echo-engine" / "confirmation-loop" / "renders" / "gateway" / "render-u1qoo2qr"
        if ctrl.is_dir():
            res = resolve_candidate_media(ctrl, repo_root=ROOT)
            self.assertEqual(res.source, "root_lookup")
            self.assertEqual(res.root, "echo vids")


if __name__ == "__main__":
    unittest.main()
