"""Words, vocabulary, spelling, correction guard rails and clip picking: no network, no DB."""
import re

from conftest import FakeLlm, make_words

from klip_worker.captions import build_ass, lines, to_srt
from klip_worker.correct import correct_words
from klip_worker.pick import GENRES, Pick, _best, _windows, genre_line, pick_clips, pick_plain, target_count
from klip_worker.spelling import caption_word
from klip_worker.vocab import apply_vocabulary
from klip_worker.words import MAX_SENTENCE_WORDS, sentences


def W(text, gap=80, dur=300):
    out, t = [], 0
    for tok in text.split():
        out.append({"i": len(out), "w": tok, "s": t, "e": t + dur, "conf": 0.9, "lang": "ms"})
        t += dur + gap
    return out


# --- sentences

def test_sentences_split_on_punctuation_and_pause():
    ws = W("Satu dua tiga. Empat lima? enam")
    ws[5]["s"] += 2000  # long pause before "enam"
    ws[5]["e"] += 2000
    ss = sentences(ws)
    assert [(s.a, s.b) for s in ss] == [(0, 2), (3, 4), (5, 5)]
    assert ss[0].text == "Satu dua tiga." and ss[1].s == ws[3]["s"]


def test_long_run_without_punctuation_is_split_at_longest_pause():
    ws = W(" ".join(["kata"] * (MAX_SENTENCE_WORDS + 20)))
    ws_gap = 30
    for w in ws[ws_gap:]:
        w["s"] += 600
        w["e"] += 600
    ss = sentences(ws)
    assert len(ss) == 2 and ss[0].b == ws_gap - 1


# --- vocabulary

def test_vocabulary_fixes_mishearing_and_case():
    ws = W("Saya dari bakar arung, dan kawan dari Bakaran. tinggal di bakar arang")
    out, n = apply_vocabulary(ws, [{"term": "Bakar Arang", "sounds_like": ["bakar arung", "bakaran"]}])
    assert " ".join(w["w"] for w in out) == "Saya dari Bakar Arang, dan kawan dari Bakar Arang. tinggal di Bakar Arang"
    assert n == 3
    assert [w["i"] for w in out] == list(range(len(out)))
    merged = next(w for w in out if w["w"] == "Bakar Arang.")  # one word heard, two-word term
    assert merged["e"] > merged["s"]


def test_vocabulary_leaves_other_words():
    ws = W("bakar ikan di arang")
    out, n = apply_vocabulary(ws, [{"term": "Bakar Arang", "sounds_like": []}])
    assert n == 0 and [w["w"] for w in out] == ["bakar", "ikan", "di", "arang"]


# --- caption spelling

def test_caption_spelling():
    assert caption_word("tak", "baku") == "tidak"
    assert caption_word("Nak,", "baku") == "Hendak,"
    assert caption_word("tak", "sebutan") == "tak"
    assert caption_word("yg", "sebutan") == "yang"
    assert caption_word("rumah", "baku") == "rumah"


# --- correction guard rails

def test_correction_accepts_close_fixes_and_vocab_terms():
    ws = W("perniagan kecil di Bakarang sangat maju " + "kata " * 60)
    llm = FakeLlm(corrections=lambda u: [
        {"i": 0, "w": "perniagaan"},       # close spelling: accepted
        {"i": 3, "w": "Arang"},            # vocab word: accepted
        {"i": 4, "w": "tidak"},            # different word: rejected
        {"i": 5, "w": "maju sekali"},      # two words: rejected
        {"i": 999, "w": "x"},              # no such index: ignored
    ])
    out, rate = correct_words(ws, llm, vocab=["Bakar Arang"])
    assert [w["w"] for w in out[:6]] == ["perniagaan", "kecil", "di", "Arang", "sangat", "maju"]
    assert out[0]["fixed"] and "fixed" not in out[1]
    assert rate == 2 / len(ws)
    assert out[0]["s"] == ws[0]["s"]


def test_correction_rejects_a_chunk_that_changes_too_much():
    ws = W("kata " * 50)
    llm = FakeLlm(corrections=lambda u: [{"i": i, "w": "katab"} for i in range(10)])  # 20% > 8%
    out, rate = correct_words(ws, llm)
    assert rate == 0 and all(w["w"] == "kata" for w in out)


def test_correction_prompt_has_numbered_words_and_vocab():
    llm = FakeLlm()
    correct_words(W("satu dua"), llm, title="Tajuk", vocab=["YB Ali"])
    system, user, effort = llm.calls[0]
    assert "[0]satu [1]dua" in user and "YB Ali" in user and "Tajuk" in user
    assert "tak, nak" in system


# --- clip picking

def test_windows_cover_everything_with_overlap():
    ss = sentences(make_words(repeat=12))  # about 26 minutes
    wins = _windows(ss)
    assert len(wins) >= 2
    assert wins[0][0].n == 0 and wins[-1][-1].n == ss[-1].n
    for a, b in zip(wins, wins[1:]):
        assert b[0].n <= a[-1].n  # overlap


def test_pick_clips_validates_lengths_and_overlaps():
    ss = sentences(make_words())
    llm = FakeLlm()
    picks = pick_clips(ss, llm, min_sec=10, max_sec=60, prompt="tentang duit", title="Bisnes")
    assert picks, "expected some clips"
    for p in picks:
        assert 10_000 * 0.85 <= p.e - p.s <= 60_000 * 1.15
        assert p.s == ss[p.a].s and p.e == ss[p.b].e
        assert p.hashtags == ["bisnes", "usahawan"]
    assert [p.score for p in picks] == sorted((p.score for p in picks), reverse=True)
    for x in picks:
        for y in picks:
            assert x is y or min(x.e, y.e) <= max(x.s, y.s)
    assert "tentang duit" in llm.calls[0][1]


def test_pick_clips_drops_bad_ranges():
    ss = sentences(make_words())
    llm = FakeLlm(picks=lambda u: [
        {"first": 3, "last": 1, "title": "t", "description": "", "hashtags": [], "hook": 99, "flow": 99, "value": 99, "trend": 99},
        {"first": 0, "last": 9999, "title": "t", "description": "", "hashtags": [], "hook": 99, "flow": 99, "value": 99, "trend": 99},
        {"first": 0, "last": 0, "title": "too short", "description": "", "hashtags": [], "hook": 99, "flow": 99, "value": 99, "trend": 99},
    ])
    assert pick_clips(ss, llm, min_sec=15, max_sec=60) == []


def test_best_keeps_higher_score_when_overlapping():
    a = Pick(0, 1, 0, 30_000, "a", "", [], {"hook": 90, "flow": 90, "value": 90, "trend": 90})
    b = Pick(1, 2, 20_000, 50_000, "b", "", [], {"hook": 50, "flow": 50, "value": 50, "trend": 50})
    c = Pick(3, 4, 60_000, 90_000, "c", "", [], {"hook": 60, "flow": 60, "value": 60, "trend": 60})
    assert [p.title for p in _best([b, a, c], 5)] == ["a", "c"]
    assert a.score == 90 and target_count(60 * 60_000) == 15 and target_count(60_000) == 3


def test_pick_plain_is_sentence_aligned():
    ss = sentences(make_words())
    picks = pick_plain(ss, min_sec=20, max_sec=40)
    assert picks and all(p.s == ss[p.a].s and p.e == ss[p.b].e for p in picks)


# --- captions

def test_caption_lines_are_short():
    for line in lines(make_words()):
        assert len(line) <= 3


def test_ass_highlights_each_word_relative_to_clip():
    ws = W("Kenapa ramai peniaga tak tahu siapa pelanggan mereka?")
    ass = build_ass(ws, clip_start_ms=ws[1]["s"], clip_end_ms=ws[-1]["e"], width=540, height=960,
                    spelling="baku", overrides={"2": "Peniaga"}, watermark="Klip Melayu")
    events = [l for l in ass.splitlines() if l.startswith("Dialogue: 0")]
    assert len(events) == len(ws) - 1           # one event per word, the first word is outside the clip
    assert events[0].split(",")[1] == "0:00:00.00"
    assert "Peniaga" in ass and "tidak" in ass and "Kenapa" not in ass
    assert ass.count("\\c&H000AD6FF") == len(events)
    assert "Klip Melayu" in ass and "PlayResY: 960" in ass


def test_srt_timing():
    ws = W("satu dua tiga empat")
    srt = to_srt(ws, clip_start_ms=0, clip_end_ms=10_000)
    assert srt.startswith("1\n00:00:00,000 --> 00:00:01,")
    assert re.search(r"^2\n", srt, flags=re.M)
    assert "SATU" in to_srt(ws, clip_start_ms=0, clip_end_ms=10_000, overrides={"0": "SATU"})


def test_ass_holds_a_line_through_a_short_pause():
    ws = W("Satu dua. Tiga empat.", gap=80)
    for w in ws[2:]:
        w["s"] += 500
        w["e"] += 500
    ass = build_ass(ws, clip_start_ms=0, clip_end_ms=10_000, width=540, height=960)
    ev = [l.split(",") for l in ass.splitlines() if l.startswith("Dialogue: 0")]
    assert ev[1][2] == ev[2][1]  # "dua." stays up until "Tiga" starts


def _events(ass):
    return [l for l in ass.splitlines() if l.startswith("Dialogue: 0")]


def test_caption_presets_change_the_look():
    ws = W("Kenapa ramai peniaga tak tahu siapa pelanggan mereka sebenarnya?")
    common = dict(clip_start_ms=0, clip_end_ms=ws[-1]["e"], width=540, height=960)
    kunyit = build_ass(ws, **common)
    assert build_ass(ws, preset="kunyit", **common) == kunyit          # the default
    kotak = build_ass(ws, preset="kotak", **common)
    assert ",3," in kotak.split("Style: Cap,")[1].split("\n")[0]       # BorderStyle 3: a box behind the text
    bersih = build_ass(ws, preset="bersih", **common)
    assert "\\c&H000AD6FF" not in bersih                               # no word highlight
    assert len(_events(bersih)) < len(_events(kunyit))                 # one event per line, longer lines
    besar = build_ass(ws, preset="besar", **common)
    assert len(_events(besar)) == len(ws)                              # one word at a time
    assert "KENAPA" in besar
    assert build_ass(ws, preset="tiada-ini", **common) == kunyit       # unknown falls back


def test_genre_hint_reaches_the_prompt():
    ss = sentences(make_words())
    llm = FakeLlm()
    pick_clips(ss, llm, min_sec=10, max_sec=60, genre="podcast")
    assert GENRES["podcast"] in llm.calls[0][1]
    llm2 = FakeLlm()
    pick_clips(ss, llm2, min_sec=10, max_sec=60, genre="nonsense")
    assert "Video type: (not given)" in llm2.calls[0][1]
    assert genre_line("auto") == "Video type: (not given)"


def test_keywords_take_the_keyword_colour_except_while_spoken():
    from klip_worker.captions import HIGHLIGHT, KEYWORD
    ws = W("Banjir RM50 juta di Bakar Arang")
    common = dict(clip_start_ms=0, clip_end_ms=ws[-1]["e"], width=540, height=960)
    assert KEYWORD not in build_ass(ws, **common)                      # nothing marked, nothing coloured
    ass = build_ass(ws, keywords={1, 4, 5}, **common)
    ev = _events(ass)
    first = next(e for e in ev if e.endswith("juta") and "Banjir" in e)  # line 1, "Banjir" spoken
    assert f"{{\\c{HIGHLIGHT}}}Banjir" in first and f"{{\\c{KEYWORD}}}RM50" in first
    spoken = next(e for e in ev if f"{{\\c{HIGHLIGHT}}}RM50" in e)     # the spoken keyword shows as spoken
    assert f"{{\\c{KEYWORD}}}RM50" not in spoken
    bersih = build_ass(ws, preset="bersih", keywords={4}, **common)    # no spoken highlight, keywords still coloured
    assert f"{{\\c{KEYWORD}}}Bakar" in bersih and HIGHLIGHT not in bersih.split("[Events]")[1]


def test_brand_colour_and_watermark_corner():
    from klip_worker.captions import HIGHLIGHT, ass_colour
    assert ass_colour("#12abEF") == "&H00EFAB12"
    for bad in (None, "", "12abef", "#12abeg", "#fff"):
        assert ass_colour(bad) == HIGHLIGHT
    ws = W("Satu dua tiga")
    common = dict(clip_start_ms=0, clip_end_ms=ws[-1]["e"], width=540, height=960, watermark="Klip Melayu")
    ass = build_ass(ws, highlight="&H00EFAB12", **common)
    assert "{\\c&H00EFAB12}Satu" in ass and HIGHLIGHT not in ass.split("[Events]")[1]
    assert ",9," in ass.split("Style: Mark,")[1].split("\n")[0]
    assert ",7," in build_ass(ws, watermark_corner="tl", **common).split("Style: Mark,")[1].split("\n")[0]
    besar = build_ass(ws, preset="besar", highlight="&H00EFAB12", **common)
    assert besar.split("Style: Cap,Montserrat,")[1].split(",")[1] == "&H00EFAB12"   # one-word preset in the brand colour


def test_brand_font_is_one_of_the_shipped_fonts():
    from pathlib import Path
    from klip_worker.captions import FONTS
    ws = W("Satu dua tiga")
    common = dict(clip_start_ms=0, clip_end_ms=ws[-1]["e"], width=540, height=960)
    assert "Style: Cap,Anton," in build_ass(ws, font="anton", **common)
    for bad in (None, "", "Comic Sans", "anton,1"):
        assert "Style: Cap,Montserrat," in build_ass(ws, font=bad, **common)
    shipped = {p.stem.split("-")[0] for p in (Path(__file__).parent.parent / "fonts").glob("*.ttf")}
    assert set(FONTS.values()) <= shipped


def test_libass_finds_every_caption_font_by_name(tmp_path):
    """Regression: a variable font's legacy family name ("Montserrat Thin") did not match, so
    captions silently fell back to a system font. fontselect must land on our own file."""
    import re
    import subprocess
    from klip_worker.captions import FONTS
    from klip_worker.media import FONTS_DIR
    ws = W("Terima kasih")
    for fid, family in FONTS.items():
        ass = tmp_path / f"{fid}.ass"
        ass.write_text(build_ass(ws, clip_start_ms=0, clip_end_ms=ws[-1]["e"], width=270, height=480, font=fid), encoding="utf-8")
        log = subprocess.run(["ffmpeg", "-nostdin", "-v", "verbose", "-f", "lavfi", "-i", "color=c=black:s=270x480:d=0.2",
                              "-vf", f"ass={ass}:fontsdir={FONTS_DIR}", "-frames:v", "1", "-f", "null", "-"],
                             capture_output=True, text=True, check=True).stderr
        picked = re.search(r"fontselect: \(([^,]+), \d+, \d\) -> ([^,]+),", log)
        assert picked and picked.group(1) == family and picked.group(2).startswith(family + "-"), (fid, picked and picked.groups())


# --- caption translation (translate.py)

def _clip_words():
    return make_words(repeat=1)[:40]


def test_translation_keeps_sentence_times_and_spreads_words():
    from klip_worker.translate import translate_words

    src = _clip_words()
    sents = sentences(src)
    out = translate_words(src, FakeLlm(), "en")
    assert [w["i"] for w in out] == list(range(len(out)))
    assert " ".join(w["w"] for w in out).startswith("Hello friends, sentence 0.")
    for s in sents:
        mine = [w for w in out if s.s <= w["s"] < s.e]
        assert mine[0]["s"] == s.s and mine[-1]["e"] == s.e
        assert all(a["e"] == b["s"] for a, b in zip(mine, mine[1:]))


def test_translation_keeps_the_original_where_the_model_skips_a_sentence():
    from klip_worker.translate import translate_words

    src = _clip_words()
    out = translate_words(src, FakeLlm(translate=lambda got: [{"n": n, "t": "Hi."} for n, _ in got if n != 1]), "en")
    s1 = sentences(src)[1]
    kept = [w for w in out if s1.s <= w["s"] < s1.e]
    assert [w["w"] for w in kept] == [w["w"] for w in src[s1.a:s1.b + 1]]


def test_translation_needs_a_model_and_a_known_language():
    import pytest
    from klip_worker.errors import UserFacingError
    from klip_worker.translate import translate_words

    with pytest.raises(UserFacingError):
        translate_words(_clip_words(), None, "en")
    with pytest.raises(UserFacingError):
        translate_words(_clip_words(), FakeLlm(), "xx")


def test_chinese_captions_are_cut_into_character_runs_without_spaces():
    from klip_worker.translate import translate_words

    src = _clip_words()
    out = translate_words(src, FakeLlm(translate=lambda got: [{"n": n, "t": "大家好欢迎来到我们的节目今天分享三件事"} for n, _ in got]), "zh")
    assert all(len(w["w"]) <= 6 for w in out)
    end = max(w["e"] for w in out)
    srt = to_srt(out, clip_start_ms=0, clip_end_ms=end, lang="zh")
    assert "大家好欢迎来\n" in srt and "到我们的节目" in srt
    assert " " not in srt.split("\n")[2]
    ass = build_ass(out, clip_start_ms=0, clip_end_ms=end, width=720, height=1280, lang="zh")
    assert "大家好欢迎" in ass


def test_translated_captions_have_no_word_highlight_or_spelling_changes():
    from klip_worker.captions import HIGHLIGHT
    from klip_worker.translate import translate_words

    out = translate_words(_clip_words(), FakeLlm(translate=lambda got: [{"n": n, "t": "I dah tak know."} for n, _ in got]), "en")
    end = max(w["e"] for w in out)
    ass = build_ass(out, clip_start_ms=0, clip_end_ms=end, width=720, height=1280, keywords={0, 1})
    assert HIGHLIGHT in ass.split("[Events]")[1]  # untranslated: the spoken word is highlighted
    ass = build_ass(out, clip_start_ms=0, clip_end_ms=end, width=720, height=1280, keywords={0, 1}, lang="en")
    events = ass.split("[Events]")[1]
    assert "\\c" not in events and "dah tak" in events  # baku spelling not applied to a translation


def test_wide_character_lines_fit_the_frame():
    from klip_worker.translate import _spread

    zh = _spread("大家好欢迎来到我们的节目今天分享三件事情", "zh", 0, 6000, 0)
    ass = build_ass(zh, clip_start_ms=0, clip_end_ms=6000, width=720, height=1280, lang="zh", preset="bersih")
    size = round(1280 * 0.034)
    for line in ass.split("[Events]")[1].splitlines():
        if line.startswith("Dialogue: 0,"):
            text = line.split(",,0,0,0,,", 1)[1]
            assert len(text) * size <= 720 - 2 * (720 // 12), text
