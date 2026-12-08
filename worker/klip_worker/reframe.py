"""Speaker-following reframe for vertical and square clips.

A wide video is cut down to a narrow window. Instead of always taking the centre, we sample
frames, find the speaker's face, and move the window to it. The window does not glide: it stays
put while the face moves a little, and cuts to a new position only when the face has clearly
moved (or another person is talking on camera) for about a second, like a camera operator would.

plan_segments is pure and tested; track() does the frame sampling and face detection (OpenCV).
"""
from __future__ import annotations

import logging
import math
import os
import subprocess
from dataclasses import dataclass

log = logging.getLogger(__name__)

STEP_S = 0.5            # sample two frames a second
DEADZONE = 0.15         # of the crop width: smaller moves keep the window where it is
HOLD_S = 1.0            # a new position must hold this long before we cut to it
DETECT_WIDTH = 640      # frames are scaled down to this width for detection


@dataclass(frozen=True)
class Segment:
    t: float   # seconds from the clip start
    x: int     # left edge of the crop window, in source pixels


def plan_segments(centres: list[float | None], *, src_w: int, crop_w: int, step_s: float = STEP_S) -> list[Segment]:
    """Turn per-sample face centres (source pixels, None = no face) into crop segments."""
    max_x = max(0, src_w - crop_w)

    def left(c: float) -> int:
        return int(min(max_x, max(0, round(c - crop_w / 2))))

    known = [c for c in centres if c is not None]
    if not known:
        return [Segment(0.0, max_x // 2)]
    filled: list[float] = []
    last = known[0]
    for c in centres:
        last = c if c is not None else last
        filled.append(last)

    hold = max(1, math.ceil(HOLD_S / step_s))
    zone = DEADZONE * crop_w
    segs = [Segment(0.0, left(filled[0]))]
    cur = filled[0]
    k = 1
    while k < len(filled):
        if abs(filled[k] - cur) > zone:
            run = filled[k:k + hold]
            if len(run) == hold and all(abs(c - run[0]) <= zone for c in run):
                cur = run[0]
                x = left(cur)
                if x != segs[-1].x:
                    segs.append(Segment(round(k * step_s, 3), x))
                k += hold
                continue
        k += 1
    return segs


def crop_x_expr(segs: list[Segment]) -> str:
    """An FFmpeg expression in t (seconds) for the crop's x."""
    expr = str(segs[-1].x)
    for a, b in reversed(list(zip(segs, segs[1:]))):
        expr = f"if(lt(t,{b.t:.3f}),{a.x},{expr})"
    return expr


def scenes_expr(pieces: list[tuple[float, str]]) -> str:
    """Join per-scene crop expressions: pieces are (start second, expression), the first at 0.
    Each scene's expression holds from its start until the next scene starts."""
    pieces = sorted(pieces, key=lambda p: p[0])
    expr = pieces[-1][1]
    for (_, a), (t, _) in reversed(list(zip(pieces, pieces[1:]))):
        expr = f"if(lt(t,{t:.3f}),{a},{expr})"
    return expr


def _faces(gray, cv2, cascade):
    h = gray.shape[0]
    found = cascade.detectMultiScale(gray, scaleFactor=1.15, minNeighbors=6, minSize=(h // 14, h // 14))
    return list(found) if len(found) else []


def track(src: str | os.PathLike, *, start_ms: int, end_ms: int, src_w: int, src_h: int, crop_w: int) -> list[Segment]:
    """Sample the clip, detect faces, plan the crop. Falls back to centre on any failure."""
    centre = [Segment(0.0, max(0, src_w - crop_w) // 2)]
    if crop_w >= src_w or src_w <= 0 or src_h <= 0:
        return centre
    try:
        import cv2
        import numpy as np
    except ImportError:
        log.warning("OpenCV not installed: centre crop")
        return centre
    cascade = cv2.CascadeClassifier(os.path.join(cv2.data.haarcascades, "haarcascade_frontalface_default.xml"))
    dw = min(DETECT_WIDTH, src_w)
    dh = round(src_h * dw / src_w) // 2 * 2
    cmd = [
        "ffmpeg", "-nostdin", "-v", "error", "-ss", f"{start_ms / 1000:.3f}", "-i", str(src),
        "-t", f"{(end_ms - start_ms) / 1000:.3f}", "-an",
        "-vf", f"fps={1 / STEP_S},scale={dw}:{dh},format=gray", "-f", "rawvideo", "-",
    ]
    try:
        raw = subprocess.run(cmd, capture_output=True, timeout=900, check=True).stdout
    except (subprocess.SubprocessError, OSError):
        log.exception("frame sampling failed: centre crop")
        return centre
    frame = dw * dh
    scale = src_w / dw
    centres: list[float | None] = []
    prev: float | None = None
    for k in range(len(raw) // frame):
        gray = np.frombuffer(raw, dtype=np.uint8, count=frame, offset=k * frame).reshape(dh, dw)
        faces = _faces(gray, cv2, cascade)
        if not faces:
            centres.append(None)
            continue
        # the biggest face is usually the speaker; on a near tie keep the one nearest the last pick
        faces.sort(key=lambda f: f[2] * f[3], reverse=True)
        best = faces[0]
        if prev is not None and len(faces) > 1 and faces[1][2] * faces[1][3] > 0.8 * best[2] * best[3]:
            best = min(faces[:2], key=lambda f: abs((f[0] + f[2] / 2) * scale - prev))
        prev = (best[0] + best[2] / 2) * scale
        centres.append(prev)
    segs = plan_segments(centres, src_w=src_w, crop_w=crop_w)
    log.info("reframe: %d samples, %d with a face, %d segments", len(centres),
             sum(c is not None for c in centres), len(segs))
    return segs
