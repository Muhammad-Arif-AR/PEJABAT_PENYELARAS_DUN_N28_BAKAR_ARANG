import subprocess

from klip_worker import media


def make(path, colour, size, secs, audio=True):
    a = ["-f", "lavfi", "-i", f"sine=frequency=440:duration={secs}"] if audio else []
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "lavfi", "-i", f"color=c={colour}:s={size}:d={secs}:r=25",
                    *a, "-c:v", "libx264", "-pix_fmt", "yuv420p", *(["-c:a", "aac", "-shortest"] if audio else []), str(path)], check=True)
    return path


def pixel(path, t, x, y):
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-ss", str(t), "-i", str(path), "-frames:v", "1",
                          "-vf", f"crop=8:8:{x}:{y},scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True, check=True).stdout
    return tuple(raw[:3])


def test_intro_and_outro_join_the_clip(tmp_path):
    main = make(tmp_path / "main.mp4", "red", "360x640", 2)
    intro = make(tmp_path / "intro.mp4", "0x00ff00", "640x360", 12, audio=False)   # too long, wrong shape, silent
    outro = make(tmp_path / "outro.mov", "blue", "360x640", 3)
    out = tmp_path / "out.mp4"
    assert media.add_bumpers(main, out, width=360, height=640, intro=intro, outro=outro)
    ms, has_v, has_a = media._streams(out)
    assert has_v and has_a
    assert abs(ms - 15_000) < 300                       # intro cut to 10 s + 2 s + 3 s
    r, g, b = pixel(out, 5, 176, 316)
    assert g > 180 and r < 80                           # intro in the middle of the frame
    assert max(pixel(out, 5, 176, 20)) < 40             # letterboxed: black bar above it
    r, g, b = pixel(out, 11, 176, 316)
    assert r > 180 and g < 80                           # the clip
    r, g, b = pixel(out, 13.5, 176, 316)
    assert b > 180 and r < 80                           # outro


def test_a_bad_bumper_is_skipped(tmp_path):
    main = make(tmp_path / "main.mp4", "red", "360x640", 2)
    bad = tmp_path / "intro.mp4"
    bad.write_text("not a video")
    out = tmp_path / "out.mp4"
    assert media.add_bumpers(main, out, width=360, height=640, intro=bad) is False
    assert not out.exists()
    outro = make(tmp_path / "outro.mp4", "blue", "360x640", 1)
    assert media.add_bumpers(main, out, width=360, height=640, intro=bad, outro=outro)
    assert abs(media._streams(out)[0] - 3000) < 300
