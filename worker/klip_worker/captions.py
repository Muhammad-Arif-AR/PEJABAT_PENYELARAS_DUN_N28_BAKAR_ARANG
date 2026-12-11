"""Burned-in captions as an ASS subtitle file (rendered by FFmpeg's libass).

Words are grouped into short lines (short-form style: a few words at a time) and the word
being spoken is highlighted. Times are relative to the clip start.
"""
from __future__ import annotations

import unicodedata

from .spelling import caption_word
from .translate import separator
from .words import Word

MAX_LINE_WORDS = 3
MAX_LINE_CHARS = 22
LINE_BREAK_GAP_MS = 400
HOLD_MS = 1000

WHITE = "&H00FFFFFF"
HIGHLIGHT = "&H000AD6FF"   # #FFD60A, ASS colours are &HAABBGGRR
BLACK = "&H00000000"
KEYWORD = "&H00D0E65E"     # #5EE6D0, words marked in the editor (lib/highlight.ts); token word-key

# Our own caption looks. Keep the names and keys in step with lib/caption-presets.ts.
#   kunyit: bold white, the spoken word in kunyit yellow (the default)
#   kotak:  white on a dark box, spoken word yellow: readable on busy backgrounds
#   bersih: plain white, longer lines, no highlight: for talks and briefings
#   besar:  one big upper-case word at a time, yellow: for punchy short clips
PRESETS = {
    "kunyit": dict(size=0.045, bold=-1, words=3, chars=22, highlight=True, upper=False, box=False, colour=WHITE, margin=0.22),
    "kotak": dict(size=0.040, bold=-1, words=4, chars=26, highlight=True, upper=False, box=True, colour=WHITE, margin=0.20),
    "bersih": dict(size=0.034, bold=0, words=7, chars=40, highlight=False, upper=False, box=False, colour=WHITE, margin=0.12),
    "besar": dict(size=0.075, bold=-1, words=1, chars=99, highlight=False, upper=True, box=False, colour=HIGHLIGHT, margin=0.30),
}
DEFAULT_PRESET = "kunyit"

# Caption fonts a brand may pick, all SIL OFL and shipped in worker/fonts (and public/fonts for
# the web preview). Keep the ids in step with lib/brand.ts FONTS.
FONTS = {"montserrat": "Montserrat", "poppins": "Poppins", "anton": "Anton", "nunito": "Nunito"}
DEFAULT_FONT = "montserrat"


def font_family(font_id: str | None) -> str:
    return FONTS.get(font_id or "", FONTS[DEFAULT_FONT])


def _ts(ms: int) -> str:
    ms = max(0, ms)
    cs = ms // 10
    return f"{cs // 360000}:{cs // 6000 % 60:02d}:{cs // 100 % 60:02d}.{cs % 100:02d}"


def _esc(text: str) -> str:
    return text.replace("\\", "").replace("{", "(").replace("}", ")").replace("\n", " ")


def ass_colour(hex_rgb: str | None, default: str = HIGHLIGHT) -> str:
    """'#RRGGBB' -> ASS '&H00BBGGRR'; anything else gives the default."""
    h = (hex_rgb or "").strip()
    if len(h) != 7 or h[0] != "#":
        return default
    try:
        int(h[1:], 16)
    except ValueError:
        return default
    return "&H00" + (h[5:7] + h[3:5] + h[1:3]).upper()


def _key(w: Word, keywords, base: str) -> str:
    t = _esc(w["w"])
    return f"{{\\c{KEYWORD}}}{t}{{\\c{base}}}" if w["i"] in keywords else t


def text_width(text: str) -> int:
    """Display width in Latin-letter units: Chinese, Japanese and Korean characters count 2."""
    return sum(2 if unicodedata.east_asian_width(ch) in "WF" else 1 for ch in text)


def lines(words: list[Word], max_words: int = MAX_LINE_WORDS, max_chars: int = MAX_LINE_CHARS,
          sep: str = " ") -> list[list[Word]]:
    out: list[list[Word]] = []
    cur: list[Word] = []
    for k, w in enumerate(words):
        cur.append(w)
        nxt = words[k + 1] if k + 1 < len(words) else None
        chars = sum(text_width(x["w"]) + len(sep) for x in cur)
        end = (
            nxt is None
            or len(cur) >= max_words
            or chars + text_width(nxt["w"]) > max_chars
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
    preset: str = DEFAULT_PRESET, keywords: set[int] | frozenset[int] = frozenset(),
    highlight: str = HIGHLIGHT, watermark_corner: str = "tr", font: str = DEFAULT_FONT,
    lang: str | None = None,
) -> str:
    """highlight: the spoken-word colour as ASS &H00BBGGRR (the workspace's brand colour, see
    ass_colour); watermark_corner "tl" moves the watermark out of a top-right logo's way;
    font: a FONTS id (anything else gives the default); lang: the words are a translation
    (translate.py) in this language: shown as they are, with no spoken-word highlight or
    keyword marks, since their timings are approximate. Glyphs a caption font lacks (Chinese,
    Tamil, Arabic...) come from the Noto fonts in the worker image through fontconfig."""
    overrides = overrides or {}
    look = PRESETS.get(preset, PRESETS[DEFAULT_PRESET])
    if lang:
        look = {**look, "highlight": False}
        keywords = frozenset()
    sep = separator(lang)
    shown = []
    for w in words:
        if w["e"] <= clip_start_ms or w["s"] >= clip_end_ms:
            continue
        text = w["w"] if lang else overrides.get(str(w["i"])) or caption_word(w["w"], spelling)
        if look["upper"]:
            text = text.upper()
        shown.append({**w, "w": text, "s": w["s"] - clip_start_ms, "e": w["e"] - clip_start_ms})
    base = highlight if look["colour"] == HIGHLIGHT else look["colour"]
    size = round(height * look["size"])
    margin_v = round(height * look["margin"])
    if look["box"]:
        border, outline, shadow, back = 3, max(4, size // 5), 0, "&H50000000"
    else:
        border, outline, shadow, back = 1, max(2, size // 12), max(1, size // 30), "&H80000000"
    head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {width}
PlayResY: {height}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,{font_family(font)},{size},{base},{base},{BLACK if not look["box"] else back},{back},{look["bold"]},0,0,0,100,100,0,0,{border},{outline},{shadow},2,{width // 12},{width // 12},{margin_v},1
Style: Mark,Montserrat,{round(height * 0.022)},&H40FFFFFF,&H40FFFFFF,&H80000000,&H00000000,-1,0,0,0,100,100,0,0,1,1,0,{7 if watermark_corner == "tl" else 9},{width // 24},{width // 24},{height // 40},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    events = []
    max_chars = look["chars"]
    if any(text_width(w["w"]) > len(w["w"]) for w in shown):
        # libass only wraps at spaces, so lines of wide characters must fit the frame by themselves:
        # each takes about one font size across, inside the side margins
        max_chars = min(max_chars, (width - 2 * (width // 12)) // size * 2)
    groups = lines(shown, look["words"], max_chars, sep)
    for g, line in enumerate(groups):
        # hold a line through a short pause, so captions do not flicker between lines
        next_start = groups[g + 1][0]["s"] if g + 1 < len(groups) else None
        line_end = line[-1]["e"]
        if next_start is not None and next_start - line_end <= HOLD_MS:
            line_end = next_start
        if not look["highlight"]:
            start, end = line[0]["s"], line_end
            if end > start:
                text = sep.join(_key(x, keywords, base) for x in line)
                events.append(f"Dialogue: 0,{_ts(start)},{_ts(end)},Cap,,0,0,0,,{text}")
            continue
        for k, w in enumerate(line):
            start = w["s"]
            end = line[k + 1]["s"] if k + 1 < len(line) else line_end
            if end <= start:
                continue
            parts = []
            for j, x in enumerate(line):
                t = _esc(x["w"])
                parts.append(f"{{\\c{highlight}}}{t}{{\\c{base}}}" if j == k else _key(x, keywords, base))
            events.append(f"Dialogue: 0,{_ts(start)},{_ts(end)},Cap,,0,0,0,,{' '.join(parts)}")
    if watermark:
        events.append(f"Dialogue: 1,{_ts(0)},{_ts(clip_end_ms - clip_start_ms)},Mark,,0,0,0,,{_esc(watermark)}")
    return head + "\n".join(events) + "\n"


def to_srt(words: list[Word], *, clip_start_ms: int, clip_end_ms: int, spelling: str = "baku",
           overrides: dict | None = None, lang: str | None = None) -> str:
    """lang: the words are a translation in this language (shown as they are)."""
    overrides = overrides or {}
    sep = separator(lang)

    def t(ms: int) -> str:
        ms = max(0, ms)
        return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"

    shown = [
        {**w, "w": w["w"] if lang else overrides.get(str(w["i"])) or caption_word(w["w"], spelling),
         "s": w["s"] - clip_start_ms, "e": w["e"] - clip_start_ms}
        for w in words if w["e"] > clip_start_ms and w["s"] < clip_end_ms
    ]
    blocks = []
    for n, line in enumerate(lines(shown, sep=sep), 1):
        blocks.append(f"{n}\n{t(line[0]['s'])} --> {t(line[-1]['e'])}\n{sep.join(w['w'] for w in line)}\n")
    return "\n".join(blocks)
