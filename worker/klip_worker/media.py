"""FFmpeg / ffprobe: probe, audio for ASR, and clip renders."""
from __future__ import annotations

import json
import os
import subprocess
from dataclasses import dataclass
from pathlib import Path

from .errors import UserFacingError

FONTS_DIR = Path(__file__).resolve().parent.parent / "fonts"

# output sizes: preview (gallery) and final export, by aspect ratio
SIZES = {
    "9:16": {"preview": (540, 960), "720p": (720, 1280), "1080p": (1080, 1920), "4k": (2160, 3840)},
    "1:1": {"preview": (720, 720), "720p": (720, 720), "1080p": (1080, 1080), "4k": (2160, 2160)},
    "4:5": {"preview": (576, 720), "720p": (720, 900), "1080p": (1080, 1350), "4k": (2160, 2700)},
    "16:9": {"preview": (960, 540), "720p": (1280, 720), "1080p": (1920, 1080), "4k": (3840, 2160)},
}


@dataclass
class Probe:
    duration_ms: int
    width: int
    height: int
    has_audio: bool


def _run(cmd: list[str], timeout: int) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, check=False)


def probe(path: str | os.PathLike) -> Probe:
    r = _run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height",
              "-of", "json", str(path)], timeout=120)
    if r.returncode != 0:
        raise UserFacingError("Fail ini tidak dapat dibaca sebagai video.")
    data = json.loads(r.stdout or "{}")
    streams = data.get("streams", [])
    video = next((s for s in streams if s.get("codec_type") == "video"), None)
    has_audio = any(s.get("codec_type") == "audio" for s in streams)
    try:
        duration_ms = round(float(data["format"]["duration"]) * 1000)
    except (KeyError, TypeError, ValueError):
        raise UserFacingError("Tempoh video tidak dapat dibaca.") from None
    if video is None:
        raise UserFacingError("Fail ini tiada trek video.")
    if not has_audio:
        raise UserFacingError("Video ini tiada audio, jadi tiada apa untuk ditranskripsi.")
    return Probe(duration_ms, int(video.get("width") or 0), int(video.get("height") or 0), has_audio)


def extract_audio(src: str | os.PathLike, out: str | os.PathLike, start_ms: int = 0, end_ms: int | None = None) -> None:
    """16 kHz mono WAV, what speech engines expect; optionally only [start_ms, end_ms)."""
    cut = ["-ss", f"{start_ms / 1000:.3f}"] if start_ms else []
    if end_ms is not None:
        cut += ["-t", f"{(end_ms - start_ms) / 1000:.3f}"]
    r = _run(["ffmpeg", "-nostdin", "-y", "-v", "error", *cut, "-i", str(src), "-vn", "-ac", "1", "-ar", "16000",
              "-c:a", "pcm_s16le", str(out)], timeout=3600)
    if r.returncode != 0:
        raise RuntimeError(f"audio extract failed: {r.stderr[-500:]}")


def _filter_path(p: Path) -> str:
    # escape for an FFmpeg filter argument
    return str(p).replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'").replace(",", "\\,")


def render_clip(
    src: str | os.PathLike, out: str | os.PathLike, *, start_ms: int, end_ms: int, aspect: str,
    size: str, ass_path: str | os.PathLike, crf: int = 23, x_expr: str | None = None,
    keep: list[tuple[int, int]] | None = None, logo: str | os.PathLike | None = None, logo_pos: str = "tr",
) -> None:
    """Cut [start, end), crop to the aspect ratio, scale, burn captions, H.264 + AAC.

    x_expr is the crop's left edge as an FFmpeg expression in t (reframe.crop_x_expr, or a fixed
    position from the editor); without it the crop is centred."""
    w, h = SIZES[aspect][size]
    ratio = w / h
    x = (x_expr or "(iw-ow)/2").replace("'", "")
    frame = ",".join([
        f"crop=w='min(iw,ih*{ratio:.6f})':h='min(ih,iw/{ratio:.6f})':x='{x}':y='(ih-oh)/2'",
        f"scale={w}:{h}:flags=lanczos",
        "setsar=1",
    ])
    captions = f"ass='{_filter_path(Path(ass_path))}':fontsdir='{_filter_path(FONTS_DIR)}'"
    if keep and keep != [(start_ms, end_ms)]:
        # keep: parts of the clip that stay (source ms); cut the rest out and join the parts.
        # The ASS file must already be on the shortened timeline (cuts.retime).
        n = len(keep)
        parts = [f"[0:v]{frame},split={n}" + "".join(f"[v{k}]" for k in range(n)),
                 f"[0:a]asplit={n}" + "".join(f"[a{k}]" for k in range(n))]
        for k, (a, b) in enumerate(keep):
            ta, tb = (a - start_ms) / 1000, (b - start_ms) / 1000
            parts.append(f"[v{k}]trim=start={ta:.3f}:end={tb:.3f},setpts=PTS-STARTPTS[tv{k}]")
            parts.append(f"[a{k}]atrim=start={ta:.3f}:end={tb:.3f},asetpts=PTS-STARTPTS[ta{k}]")
        parts.append("".join(f"[tv{k}][ta{k}]" for k in range(n)) + f"concat=n={n}:v=1:a=1[cv][ca]")
        parts.append(f"[cv]{captions}[outv]")
        audio = "[ca]"
    else:
        parts = [f"[0:v]{frame},{captions}[outv]"]
        audio = "0:a?"
    if logo:
        # the workspace's logo (brand template) on top, about a sixth of the frame wide, in a corner
        m = round(min(w, h) * 0.03)
        x, y = {"tl": (f"{m}", f"{m}"), "tr": (f"W-w-{m}", f"{m}"),
                "bl": (f"{m}", f"H-h-{m}"), "br": (f"W-w-{m}", f"H-h-{m}")}.get(logo_pos, (f"W-w-{m}", f"{m}"))
        parts[-1] = parts[-1].replace("[outv]", "[capv]")
        parts.append(f"[1:v]scale={round(w * 0.16)}:-1,format=rgba[lg]")
        parts.append(f"[capv][lg]overlay=x={x}:y={y}[outv]")
    if not logo and not (keep and keep != [(start_ms, end_ms)]):
        graph = ["-vf", f"{frame},{captions}"]   # the simple case, unchanged
    else:
        graph = ["-filter_complex", ";".join(parts), "-map", "[outv]", "-map", audio]
    cmd = [
        "ffmpeg", "-nostdin", "-y", "-v", "error",
        "-ss", f"{start_ms / 1000:.3f}", "-i", str(src), *(["-i", str(logo)] if logo else []), "-t", f"{(end_ms - start_ms) / 1000:.3f}",
        *graph, "-c:v", "libx264", "-preset", "veryfast", "-crf", str(crf), "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(out),
    ]
    r = _run(cmd, timeout=1800)
    if r.returncode != 0:
        raise RuntimeError(f"render failed: {r.stderr[-800:]}")


def crop_width(src_w: int, src_h: int, aspect: str) -> int:
    """Width of the crop window in source pixels (same rule as render_clip)."""
    w, h = SIZES[aspect]["preview"]
    return min(src_w, round(src_h * w / h))


BUMPER_MAX_MS = 10_000   # an intro or outro is cut to its first 10 s (lib/brand.ts BUMPER_MAX_SEC)


def _streams(path: str | os.PathLike) -> tuple[int, bool, bool]:
    """(duration ms, has video, has audio), without probe()'s demands on a source video."""
    r = _run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type", "-of", "json", str(path)], timeout=120)
    if r.returncode != 0:
        return 0, False, False
    data = json.loads(r.stdout or "{}")
    kinds = {s.get("codec_type") for s in data.get("streams", [])}
    try:
        ms = round(float(data["format"]["duration"]) * 1000)
    except (KeyError, TypeError, ValueError):
        ms = 0
    return ms, "video" in kinds, "audio" in kinds


def add_bumpers(main: str | os.PathLike, out: str | os.PathLike, *, width: int, height: int,
                intro: str | os.PathLike | None = None, outro: str | os.PathLike | None = None) -> bool:
    """Join the brand's intro and outro around a rendered clip. Each bumper is cut to
    BUMPER_MAX_MS, fitted into the frame with black bars, and given silence if it has no
    audio. A bumper that is not a readable video is skipped. Returns False if nothing was added."""
    segs: list[tuple[str, int, bool]] = []
    for path, is_main in ((intro, False), (main, True), (outro, False)):
        if path is None:
            continue
        ms, has_v, has_a = _streams(path)
        if not has_v or ms <= 0:
            if is_main:
                raise RuntimeError("rendered clip is not readable")
            continue
        segs.append((str(path), ms if is_main else min(ms, BUMPER_MAX_MS), has_a))
    if len(segs) == 1:
        return False
    parts, joined = [], ""
    for k, (_, ms, has_a) in enumerate(segs):
        d = ms / 1000
        parts.append(f"[{k}:v]trim=end={d:.3f},setpts=PTS-STARTPTS,scale={width}:{height}:force_original_aspect_ratio=decrease,"
                     f"pad={width}:{height}:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1,fps=30,format=yuv420p[v{k}]")
        src = f"[{k}:a]" if has_a else "anullsrc=r=48000:cl=stereo,"
        parts.append(f"{src}aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,"
                     f"atrim=end={d:.3f},apad=whole_dur={d:.3f},asetpts=PTS-STARTPTS[a{k}]")
        joined += f"[v{k}][a{k}]"
    parts.append(f"{joined}concat=n={len(segs)}:v=1:a=1[outv][outa]")
    cmd = ["ffmpeg", "-nostdin", "-y", "-v", "error", *[a for p, _, _ in segs for a in ("-i", p)],
           "-filter_complex", ";".join(parts), "-map", "[outv]", "-map", "[outa]",
           "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
           "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", str(out)]
    r = _run(cmd, timeout=1800)
    if r.returncode != 0:
        raise RuntimeError(f"bumpers failed: {r.stderr[-800:]}")
    return True
