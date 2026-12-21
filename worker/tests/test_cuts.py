"""Words deleted in the editor are cut out of the clip: the timeline, the captions and the render."""
import subprocess

from conftest import make_video

from klip_worker import media
from klip_worker.cuts import keep_segments, retime


def W(n, dur=400, gap=100):
    return [{"i": i, "w": f"w{i}", "s": i * (dur + gap), "e": i * (dur + gap) + dur, "conf": 0.9, "lang": "ms"} for i in range(n)]


def test_no_deletions_keeps_the_whole_clip():
    ws = W(20)
    assert keep_segments(ws, 0, 9900, []) == [(0, 9900)]


def test_deleted_words_split_the_clip():
    ws = W(20)
    segs = keep_segments(ws, 0, 9900, [[4, 6]])           # w4..w6 start at 2000, w7 at 3500
    assert segs == [(0, 2000), (3500, 9900)]                # up to the next kept word, so no stray pause
    segs = keep_segments(ws, 0, 9900, [[0, 1], [19, 19]])  # at both ends
    assert segs == [(1000, 9500)]


def test_retime_moves_later_words_earlier_and_drops_deleted():
    ws = W(10)
    segs = keep_segments(ws, 0, 4900, [[2, 3]])            # cut 1000..1900
    out = retime(ws, segs)
    assert [w["w"] for w in out] == ["w0", "w1", "w4", "w5", "w6", "w7", "w8", "w9"]
    assert out[2]["s"] == 2000 - 1000                       # w4 now starts where w2 did
    assert out[0]["s"] == 0 and out[-1]["e"] == 4900 - 1000


def test_render_with_cuts_is_shorter(tmp_path):
    src = make_video(tmp_path / "v.mp4", 6.0)
    ass = tmp_path / "c.ass"
    ass.write_text("[Script Info]\nScriptType: v4.00+\n\n[Events]\nFormat: Layer, Start, End, Style, Text\n")
    out = tmp_path / "o.mp4"
    media.render_clip(src, out, start_ms=0, end_ms=6000, aspect="9:16", size="preview", ass_path=ass,
                      keep=[(0, 2000), (4000, 6000)])
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)],
                               capture_output=True, text=True, check=True).stdout)
    assert 3.8 <= dur <= 4.3


def test_retime_applies_caption_timing_like_the_web():
    # same case as lib/cuts.test.ts "caption timing from the editor ..."
    ws = [{"i": i, "w": f"w{i}", "s": i * 500, "e": i * 500 + 400, "conf": 0.9, "lang": "ms"} for i in range(10)]
    keep = keep_segments(ws, 0, 4900, [[2, 3]])
    out = retime(ws, keep, {"1": [600, 950], "4": [2100, 2300], "5": [-50, 99999], "6": ["x", 1], "7": [3700, 3600]})
    at = {w["i"]: (w["s"], w["e"]) for w in out}
    k0 = keep[1][0]
    assert at[1] == (600, 950)
    assert at[4] == (1000 + 2100 - k0, 1000 + 2300 - k0)
    assert at[5] == (1000, 1000 + keep[1][1] - k0)
    assert at[6] == (1000 + 3000 - k0, 1000 + 3400 - k0)
    assert at[7] == (1000 + 3500 - k0, 1000 + 3900 - k0)
