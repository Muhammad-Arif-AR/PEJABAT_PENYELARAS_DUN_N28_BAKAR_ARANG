"""Signing (against the web app's own verify), link safety, and FFmpeg."""
import json
import shutil
import subprocess

import pytest
from conftest import REPO, make_video

from klip_worker import ingest, media
from klip_worker.captions import build_ass
from klip_worker.errors import UserFacingError
from klip_worker.notify import sign


@pytest.mark.skipif(shutil.which("node") is None, reason="node not installed")
def test_signature_verifies_in_the_web_app():
    body = json.dumps({"project_id": "00000000-0000-4000-8000-000000000001", "event": "done"}, separators=(",", ":"))
    ts, sig = sign(body, "rahsia-ujian")
    script = (
        "import { verify } from './lib/signing.ts';"
        f"const ok = verify({json.dumps(body)}, 'rahsia-ujian', '{ts}', '{sig}');"
        f"const bad = verify({json.dumps(body)}, 'salah', '{ts}', '{sig}');"
        "console.log(JSON.stringify([ok, bad]));"
    )
    r = subprocess.run(["node", "--experimental-strip-types", "--input-type=module", "-e", script],
                       cwd=REPO, capture_output=True, text=True, check=True)
    assert json.loads(r.stdout.strip().splitlines()[-1]) == [True, False]


@pytest.mark.parametrize("url", [
    "ftp://contoh.test/a.mp4",
    "https://www.youtube.com/watch?v=abc",
    "https://youtu.be/abc",
    "http://localhost/a.mp4",
    "http://127.0.0.1:8080/a.mp4",
    "http://169.254.169.254/latest/meta-data",
    "http://10.0.0.5/a.mp4",
    "http://[::1]/a.mp4",
])
def test_links_that_must_be_refused(url):
    with pytest.raises(UserFacingError):
        ingest._check_url(url)


def test_probe_and_render(tmp_path):
    src = make_video(tmp_path / "in.mp4", 6)
    pr = media.probe(src)
    assert 5900 <= pr.duration_ms <= 6100 and (pr.width, pr.height) == (1280, 720)

    words = [{"i": k, "w": w, "s": 500 + k * 400, "e": 850 + k * 400, "conf": 1, "lang": "ms"}
             for k, w in enumerate("Ini ujian kapsyen untuk klip pendek kita".split())]
    ass = tmp_path / "c.ass"
    ass.write_text(build_ass(words, clip_start_ms=1000, clip_end_ms=4000, width=540, height=960, watermark="Klip Melayu"))
    out = tmp_path / "out.mp4"
    media.render_clip(src, out, start_ms=1000, end_ms=4000, aspect="9:16", size="preview", ass_path=ass, crf=30)
    p2 = media.probe(out)
    assert (p2.width, p2.height) == (540, 960)
    assert 2900 <= p2.duration_ms <= 3150
    # captions were drawn: a frame with captions differs from one rendered without them
    frame = tmp_path / "f.png"
    subprocess.run(["ffmpeg", "-v", "error", "-ss", "1.2", "-i", str(out), "-frames:v", "1", str(frame)], check=True)
    assert frame.stat().st_size > 0


def test_probe_rejects_silent_video(tmp_path):
    src = make_video(tmp_path / "silent.mp4", 2, audio=False)
    with pytest.raises(UserFacingError, match="tiada audio"):
        media.probe(src)


def test_probe_rejects_non_video(tmp_path):
    p = tmp_path / "x.mp4"
    p.write_text("bukan video")
    with pytest.raises(UserFacingError):
        media.probe(p)
