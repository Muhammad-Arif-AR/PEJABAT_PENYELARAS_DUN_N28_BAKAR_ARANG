"""Entry points.

    python -m klip_worker drain        claim and run jobs until the queue is empty
    python -m klip_worker loop         run forever, polling (a plain server instead of Modal)
    python -m klip_worker local VIDEO  run the pipeline on a file without a database, write
                                       the transcript, clips and previews to a folder
"""
from __future__ import annotations

import argparse
import json
import logging
import os
import socket
import sys
import time
from pathlib import Path

log = logging.getLogger("klip_worker")

KINDS = ["process_project", "render_export"]
SWEEP_EVERY_S = 300


def _deps():
    from .asr import get_engine
    from .db import Db
    from .llm import default_llm
    from .pipeline import Deps
    from .storage import default_storage

    return Deps(db=Db(), storage=default_storage(), asr=get_engine(), llm=default_llm())


def drain(deps=None, *, max_jobs: int = 1000) -> int:
    from .pipeline import run_job

    d = deps or _deps()
    worker_id = f"{socket.gethostname()}:{os.getpid()}"
    d.db.sweep()
    n = 0
    while n < max_jobs:
        job = d.db.claim(worker_id, KINDS)
        if job is None:
            break
        log.info("claimed %s %s (attempt %s)", job["kind"], job["id"], job["attempts"])
        run_job(job, d)
        n += 1
    return n


def loop(poll_s: float = 5.0) -> None:
    d = _deps()
    last_sweep = 0.0
    while True:
        if time.monotonic() - last_sweep > SWEEP_EVERY_S:
            d.db.sweep()
            last_sweep = time.monotonic()
        if drain(d) == 0:
            time.sleep(poll_s)


def local(video: str, out_dir: str, *, min_sec: int, max_sec: int, aspect: str, language: str, prompt: str) -> None:
    from . import media
    from .asr import get_engine
    from .captions import build_ass
    from .correct import correct_words
    from .llm import default_llm
    from .pick import pick_clips, pick_plain
    from .words import sentences

    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    pr = media.probe(video)
    media.extract_audio(video, out / "audio.wav")
    engine, llm = get_engine(), default_llm()
    words = engine.transcribe(str(out / "audio.wav"), language=language, vocabulary=[])
    rate = None
    if llm:
        words, rate = correct_words(words, llm, title=Path(video).stem)
    (out / "transcript.json").write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
    sents = sentences(words)
    picks = (pick_clips(sents, llm, min_sec=min_sec, max_sec=max_sec, prompt=prompt, title=Path(video).stem)
             if llm else pick_plain(sents, min_sec=min_sec, max_sec=max_sec))
    for n, k in enumerate(picks, 1):
        w, h = media.SIZES[aspect]["preview"]
        ass = out / f"clip{n}.ass"
        ass.write_text(build_ass(words, clip_start_ms=k.s, clip_end_ms=k.e, width=w, height=h), encoding="utf-8")
        media.render_clip(video, out / f"clip{n}.mp4", start_ms=k.s, end_ms=k.e, aspect=aspect, size="preview",
                          ass_path=ass, crf=28)
    summary = {"duration_ms": pr.duration_ms, "words": len(words), "correction_rate": rate,
               "clips": [{"score": k.score, "s": k.s, "e": k.e, "title": k.title, "hashtags": k.hashtags,
                          "breakdown": k.breakdown} for k in picks]}
    (out / "clips.json").write_text(json.dumps(summary, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=1))


def main(argv: list[str] | None = None) -> None:
    logging.basicConfig(level=os.environ.get("LOG_LEVEL", "INFO"), format="%(asctime)s %(levelname)s %(name)s %(message)s")
    ap = argparse.ArgumentParser(prog="klip_worker")
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("drain")
    sub.add_parser("loop")
    lp = sub.add_parser("local")
    lp.add_argument("video")
    lp.add_argument("--out", default="./out")
    lp.add_argument("--min", type=int, default=15)
    lp.add_argument("--max", type=int, default=90)
    lp.add_argument("--aspect", default="9:16", choices=["9:16", "1:1", "4:5", "16:9"])
    lp.add_argument("--language", default="ms", choices=["auto", "ms", "en", "ms-en"])
    lp.add_argument("--prompt", default="")
    a = ap.parse_args(argv)
    if a.cmd == "drain":
        print(f"ran {drain()} jobs")
    elif a.cmd == "loop":
        loop()
    else:
        local(a.video, a.out, min_sec=a.min, max_sec=a.max, aspect=a.aspect, language=a.language, prompt=a.prompt)


if __name__ == "__main__":
    sys.exit(main())
