"""Speaker-following reframe: the planner (pure) and the FFmpeg crop expression."""
from klip_worker.reframe import Segment, crop_x_expr, plan_segments

SRC_W, CROP_W = 1920, 608  # 16:9 source, 9:16 crop


def test_no_faces_stays_centred():
    segs = plan_segments([None] * 10, src_w=SRC_W, crop_w=CROP_W, step_s=0.5)
    assert segs == [Segment(0.0, (SRC_W - CROP_W) // 2)]


def test_follows_a_speaker_off_centre_and_clamps_to_the_frame():
    segs = plan_segments([1800.0] * 6, src_w=SRC_W, crop_w=CROP_W, step_s=0.5)
    assert segs == [Segment(0.0, SRC_W - CROP_W)]
    segs = plan_segments([100.0] * 6, src_w=SRC_W, crop_w=CROP_W, step_s=0.5)
    assert segs == [Segment(0.0, 0)]


def test_small_movements_do_not_move_the_crop():
    xs = [960.0, 990.0, 940.0, 1000.0, 950.0, 970.0]
    segs = plan_segments(xs, src_w=SRC_W, crop_w=CROP_W, step_s=0.5)
    assert len(segs) == 1


def test_switch_to_another_speaker_after_it_holds():
    xs = [500.0] * 4 + [1500.0] * 4
    segs = plan_segments(xs, src_w=SRC_W, crop_w=CROP_W, step_s=0.5)
    assert [s.x for s in segs] == [500 - CROP_W // 2, 1500 - CROP_W // 2]
    assert segs[1].t == 2.0  # cut at the first sample of the new position


def test_a_single_odd_sample_is_ignored():
    xs = [500.0] * 4 + [1500.0] + [500.0] * 4
    assert len(plan_segments(xs, src_w=SRC_W, crop_w=CROP_W, step_s=0.5)) == 1


def test_gaps_keep_the_last_position():
    xs = [None, 1500.0, 1500.0, None, None, 1500.0]
    segs = plan_segments(xs, src_w=SRC_W, crop_w=CROP_W, step_s=0.5)
    assert segs == [Segment(0.0, 1500 - CROP_W // 2)]


def test_crop_expression():
    assert crop_x_expr([Segment(0.0, 100)]) == "100"
    assert crop_x_expr([Segment(0.0, 100), Segment(2.5, 700), Segment(4.0, 300)]) == \
        "if(lt(t,2.500),100,if(lt(t,4.000),700,300))"


# --- with FFmpeg

import subprocess  # noqa: E402

from conftest import make_video  # noqa: E402

from klip_worker import media, reframe  # noqa: E402


def _two_colour_video(path):
    graph = "color=c=red:s=640x720:d=3[l];color=c=blue:s=640x720:d=3[r];[l][r]hstack[out0]"
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "lavfi", "-i", graph,
                    "-f", "lavfi", "-i", "sine=frequency=220:duration=3", "-c:v", "libx264", "-preset", "ultrafast",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", str(path)], check=True)
    return path


def _pixel(video, t):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-ss", str(t), "-i", str(video), "-frames:v", "1",
                          "-vf", "scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True, check=True).stdout
    return tuple(raw[:3])


def test_render_follows_the_crop_plan(tmp_path):
    src = _two_colour_video(tmp_path / "src.mp4")
    ass = tmp_path / "c.ass"
    ass.write_text("[Script Info]\nScriptType: v4.00+\n\n[Events]\nFormat: Layer, Start, End, Style, Text\n")
    out = tmp_path / "out.mp4"
    plan = [Segment(0.0, 0), Segment(1.5, 1280 - media.crop_width(1280, 720, "9:16"))]
    media.render_clip(src, out, start_ms=0, end_ms=3000, aspect="9:16", size="preview", ass_path=ass,
                      x_expr=crop_x_expr(plan))
    r, _, b = _pixel(out, 0.5)
    assert r > 200 and b < 60           # left half: red
    r, _, b = _pixel(out, 2.5)
    assert b > 200 and r < 60           # cut to the right half: blue


def test_track_without_faces_is_centred(tmp_path):
    src = make_video(tmp_path / "v.mp4", 2.0)
    cw = media.crop_width(1280, 720, "9:16")
    assert reframe.track(src, start_ms=0, end_ms=2000, src_w=1280, src_h=720, crop_w=cw) == [Segment(0.0, (1280 - cw) // 2)]


def test_editor_position_wins_over_tracking(tmp_path):
    from klip_worker.pipeline import crop_x
    pr = media.Probe(3000, 1280, 720, True)
    assert crop_x("unused.mp4", pr, start_ms=0, end_ms=1000, aspect="9:16", edits={"crop_x": 0.25}) == "0.2500*(iw-ow)"
    assert crop_x("unused.mp4", pr, start_ms=0, end_ms=1000, aspect="16:9") is None  # nothing to crop
    src = make_video(tmp_path / "v.mp4", 1.0)
    assert crop_x(src, pr, start_ms=0, end_ms=1000, aspect="9:16", edits={"crop_x": None}) == str((1280 - 405) // 2)
