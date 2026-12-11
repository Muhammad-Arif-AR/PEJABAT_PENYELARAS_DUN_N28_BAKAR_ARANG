#!/usr/bin/env python3
"""Malay-aware WER/CER scorer for comparing speech-to-text engines.

Layout:
  reference/<clip>.txt                 human-checked transcript (ground truth)
  hypotheses/<engine>/<clip>.txt       what each engine produced

Usage:
  python3 wer.py                       score every engine, print a table
  python3 wer.py --show-errors 5       also list the 5 most common word errors per engine
  python3 wer.py --json out.json       write per-clip results

Standard library only. Normalisation is applied to both sides before scoring,
so the score measures words, not punctuation or spelling conventions.
"""
import argparse
import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

ONES = ["kosong", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "lapan", "sembilan"]

# Informal spellings that mean exactly the same word. Keep this list to true
# spelling variants; dialect words (tak, nak, hang, depa) are real words and are
# NOT mapped, or the score would hide dialect errors.
SPELLING = {
    "yg": "yang", "dgn": "dengan", "utk": "untuk", "tu": "itu", "ni": "ini",
    "sbb": "sebab", "kpd": "kepada", "dlm": "dalam", "org": "orang",
    "tdk": "tidak", "pd": "pada", "drp": "daripada", "x": "tak",
    "okay": "ok", "okey": "ok", "oke": "ok",
}


def number_to_malay(n):
    if n < 10:
        return ONES[n]
    if n == 10:
        return "sepuluh"
    if n == 11:
        return "sebelas"
    if n < 20:
        return ONES[n - 10] + " belas"
    if n < 100:
        t, o = divmod(n, 10)
        return ONES[t] + " puluh" + ("" if o == 0 else " " + ONES[o])
    if n < 1000:
        h, r = divmod(n, 100)
        head = "seratus" if h == 1 else ONES[h] + " ratus"
        return head + ("" if r == 0 else " " + number_to_malay(r))
    if n < 1000000:
        k, r = divmod(n, 1000)
        head = "seribu" if k == 1 else number_to_malay(k) + " ribu"
        return head + ("" if r == 0 else " " + number_to_malay(r))
    return str(n)


def normalise(text):
    text = unicodedata.normalize("NFKC", text).lower()
    text = text.replace("’", "'").replace("‘", "'")
    # reduplication shorthand: kanak2 / kanak-kanak -> kanak kanak
    text = re.sub(r"\b([a-z]+)2\b", r"\1 \1", text)
    text = text.replace("-", " ")
    text = re.sub(r"\b\d+\b", lambda m: number_to_malay(int(m.group())), text)
    text = re.sub(r"[^\w\s']", " ", text)
    words = [SPELLING.get(w, w) for w in text.split()]
    return " ".join(words).split()


def edit_ops(ref, hyp):
    """Levenshtein alignment; returns (distance, list of (op, ref_tok, hyp_tok))."""
    n, m = len(ref), len(hyp)
    d = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        d[i][0] = i
    for j in range(m + 1):
        d[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            cost = 0 if ref[i - 1] == hyp[j - 1] else 1
            d[i][j] = min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
    ops, i, j = [], n, m
    while i > 0 or j > 0:
        if i > 0 and j > 0 and d[i][j] == d[i - 1][j - 1] + (ref[i - 1] != hyp[j - 1]):
            if ref[i - 1] != hyp[j - 1]:
                ops.append(("sub", ref[i - 1], hyp[j - 1]))
            i, j = i - 1, j - 1
        elif i > 0 and d[i][j] == d[i - 1][j] + 1:
            ops.append(("del", ref[i - 1], None))
            i -= 1
        else:
            ops.append(("ins", None, hyp[j - 1]))
            j -= 1
    return d[n][m], ops[::-1]


def score(ref_text, hyp_text):
    ref, hyp = normalise(ref_text), normalise(hyp_text)
    wdist, ops = edit_ops(ref, hyp)
    cdist, _ = edit_ops(list(" ".join(ref)), list(" ".join(hyp)))
    return {
        "ref_words": len(ref), "word_errors": wdist,
        "ref_chars": len(" ".join(ref)), "char_errors": cdist, "ops": ops,
    }


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--root", default=str(Path(__file__).resolve().parent))
    ap.add_argument("--show-errors", type=int, default=0)
    ap.add_argument("--json")
    args = ap.parse_args(argv)
    root = Path(args.root)
    refs = {p.stem: p.read_text(encoding="utf-8") for p in sorted((root / "reference").glob("*.txt"))}
    if not refs:
        print("No reference transcripts in reference/*.txt", file=sys.stderr)
        return 1
    engines = sorted(p for p in (root / "hypotheses").iterdir() if p.is_dir())
    out, rows = {}, []
    for eng in engines:
        tot = Counter()
        errs = Counter()
        missing = []
        per = {}
        for clip, ref_text in refs.items():
            hp = eng / (clip + ".txt")
            if not hp.exists():
                missing.append(clip)
                continue
            s = score(ref_text, hp.read_text(encoding="utf-8"))
            for k in ("ref_words", "word_errors", "ref_chars", "char_errors"):
                tot[k] += s[k]
            for op, r, h in s["ops"]:
                errs[(op, r, h)] += 1
            per[clip] = {k: v for k, v in s.items() if k != "ops"}
            per[clip]["wer"] = s["word_errors"] / max(s["ref_words"], 1)
        wer = tot["word_errors"] / max(tot["ref_words"], 1)
        cer = tot["char_errors"] / max(tot["ref_chars"], 1)
        rows.append((wer, cer, eng.name, len(per), missing, errs))
        out[eng.name] = {"wer": wer, "cer": cer, "clips": per, "missing": missing}
    rows.sort()
    print(f"{'engine':<28}{'WER':>8}{'CER':>8}  clips")
    for wer, cer, name, n, missing, errs in rows:
        note = f"  (missing: {', '.join(missing)})" if missing else ""
        print(f"{name:<28}{wer:>7.1%}{cer:>8.1%}  {n}{note}")
        if args.show_errors:
            for (op, r, h), c in errs.most_common(args.show_errors):
                print(f"    {c:>3}x {op}: {r or '-'} -> {h or '-'}")
    if args.json:
        Path(args.json).write_text(json.dumps(out, indent=2, ensure_ascii=False), encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
