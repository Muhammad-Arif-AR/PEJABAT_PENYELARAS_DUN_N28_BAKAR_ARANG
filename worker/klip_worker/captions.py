"""Burned-in captions as an ASS subtitle file (rendered by FFmpeg's libass).

Words are grouped into short lines (short-form style: a few words at a time) and the word
being spoken is highlighted. Times are relative to the clip start.
"""
from __future__ import annotations

from .spelling import caption_word
from .words import Word

MAX_LINE_WORDS = 3
MAX_LINE_CHARS = 22
LINE_BREAK_GAP_MS = 400
HOLD_MS = 1000

WHITE = "&H00FFFFFF"
HIGHLIGHT = "&H000AD6FF"   # #FFD60A, ASS colours are &HAABBGGRR
BLACK = "&H00000000"


def _ts(ms: int) -> str:
    ms = max(0, ms)
    cs = ms // 10
    return f"{cs // 360000}:{cs // 6000 % 60:02d}:{cs // 100 % 60:02d}.{cs % 100:02d}"


def _esc(text: str) -> str:
    return text.replace("\\", "").replace("{", "(").replace("}", ")").replace("\n", " ")


def lines(words: list[Word]) -> list[list[Word]]:
    out: list[list[Word]] = []
    cur: list[Word] = []
    for k, w in enumerate(words):
        cur.append(w)
        nxt = words[k + 1] if k + 1 < len(words) else None
        chars = sum(len(x["w"]) + 1 for x in cur)
        end = (
            nxt is None
            or len(cur) >= MAX_LINE_WORDS
            or chars + len(nxt["w"]) > MAX_LINE_CHARS
            or nxt["s"] - w["e"] >= LINE_BREAK_GAP_MS
            or w["w"].rstrip()[-1:] in ".?!,"
        )
        if end:
            out.append(cur)
            cur = []
    return out


def build_ass(
    words: list[Word], *, clip_start_ms: int, clip_end_ms: int, width: int, height: int,
    spelling: str = "baku", overrides: dict | None = None, watermark: str | None = None,
) -> str:
    overrides = overrides or {}
    shown = []
    for w in words:
        if w["e"] <= clip_start_ms or w["s"] >= clip_end_ms:
            continue
        text = overrides.get(str(w["i"])) or caption_word(w["w"], spelling)
        shown.append({**w, "w": text, "s": w["s"] - clip_start_ms, "e": w["e"] - clip_start_ms})
    size = round(height * 0.045)
    margin_v = round(height * 0.22)
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {width}
PlayResY: {height}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Montserrat,{size},{WHITE},{WHITE},{BLACK},&H80000000,-1,0,0,0,100,100,0,0,1,{max(2, size // 12)},{max(1, size // 30)},2,{width // 12},{width // 12},{margin_v},1
Style: Mark,Montserrat,{round(height * 0.022)},&H40FFFFFF,&H40FFFFFF,&H80000000,&H00000000,-1,0,0,0,100,100,0,0,1,1,0,9,{width // 24},{width // 24},{height // 40},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    events = []
    groups = lines(shown)
    for g, line in enumerate(groups):
        # hold a line through a short pause, so captions do not flicker between lines
        next_start = groups[g + 1][0]["s"] if g + 1 < len(groups) else None
        line_end = line[-1]["e"]
        if next_start is not None and next_start - line_end <= HOLD_MS:
            line_end = next_start
        for k, w in enumerate(line):
            start = w["s"]
            end = line[k + 1]["s"] if k + 1 < len(line) else line_end
            if end <= start:
                continue
            parts = []
            for j, x in enumerate(line):
                t = _esc(x["w"])
                parts.append(f"{{\\c{HIGHLIGHT}}}{t}{{\\c{WHITE}}}" if j == k else t)
            events.append(f"Dialogue: 0,{_ts(start)},{_ts(end)},Cap,,0,0,0,,{' '.join(parts)}")
    if watermark:
        events.append(f"Dialogue: 1,{_ts(0)},{_ts(clip_end_ms - clip_start_ms)},Mark,,0,0,0,,{_esc(watermark)}")
    return head + "\n".join(events) + "\n"


def to_srt(words: list[Word], *, clip_start_ms: int, clip_end_ms: int, spelling: str = "baku",
           overrides: dict | None = None) -> str:
    overrides = overrides or {}

    def t(ms: int) -> str:
        ms = max(0, ms)
        return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"

    shown = [
        {**w, "w": overrides.get(str(w["i"])) or caption_word(w["w"], spelling),
         "s": w["s"] - clip_start_ms, "e": w["e"] - clip_start_ms}
        for w in words if w["e"] > clip_start_ms and w["s"] < clip_end_ms
    ]
    blocks = []
    for n, line in enumerate(lines(shown), 1):
        blocks.append(f"{n}\n{t(line[0]['s'])} --> {t(line[-1]['e'])}\n{' '.join(w['w'] for w in line)}\n")
    return "\n".join(blocks)
