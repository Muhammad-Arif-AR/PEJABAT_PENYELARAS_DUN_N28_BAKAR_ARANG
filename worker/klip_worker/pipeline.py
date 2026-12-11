"""The two jobs: process_project (video in, scored clips with previews out) and render_export
(one clip at full quality). See replica/architecture.md, "The processing pipeline"."""
from __future__ import annotations

import logging
import math
import tempfile
import time
from dataclasses import dataclass, field
from pathlib import Path

from . import ingest, media, reframe
from .asr import Engine
from .captions import ass_colour, build_ass, to_srt
from .correct import correct_words
from .cuts import keep_segments, retime
from .db import Db
from .errors import UserFacingError
from .llm import Llm
from .notify import WebNotifier
from .pick import pick_clips, pick_plain
from .spelling import caption_word
from .storage import Storage
from .translate import translate_words
from .vocab import apply_vocabulary
from .words import Word, sentences

log = logging.getLogger(__name__)

WATERMARK = "Klip Melayu"
SUFFIX = {"video/mp4": ".mp4", "video/quicktime": ".mov", "video/webm": ".webm", "video/x-matroska": ".mkv"}


def crop_x(src, pr: media.Probe, *, start_ms: int, end_ms: int, aspect: str, edits: dict | None = None,
           words: list[Word] | None = None) -> str | None:
    """Where the crop window sits. From the clip start: the editor's fixed position if the user
    set one (edits.crop_x, 0 = left edge .. 1 = right edge), else follow the speaker. Then each
    scene the user added (edits.crop_scenes: [{"from": word index, "x": 0..1 or null = follow}])
    takes over from that word's start until the next scene."""
    edits = edits or {}

    def fixed(v) -> str | None:
        ok = isinstance(v, (int, float)) and not isinstance(v, bool) and 0 <= v <= 1
        return f"{v:.4f}*(iw-ow)" if ok else None

    pieces: list[tuple[float, str | None]] = [(0.0, fixed(edits.get("crop_x")))]
    by_i = {w["i"]: w for w in words or []}
    for sc in edits.get("crop_scenes") or []:
        w = by_i.get(sc.get("from")) if isinstance(sc, dict) else None
        if w and start_ms < w["s"] < end_ms:
            pieces.append(((w["s"] - start_ms) / 1000, fixed(sc.get("x"))))
    if all(x is not None for _, x in pieces):
        return reframe.scenes_expr(pieces)  # type: ignore[arg-type]
    cw = media.crop_width(pr.width, pr.height, aspect)
    if cw >= pr.width:
        auto = "(iw-ow)/2"
    else:
        auto = reframe.crop_x_expr(reframe.track(src, start_ms=start_ms, end_ms=end_ms, src_w=pr.width,
                                                 src_h=pr.height, crop_w=cw))
    if len(pieces) == 1:
        return None if auto == "(iw-ow)/2" else auto
    return reframe.scenes_expr([(t, x if x is not None else auto) for t, x in pieces])


def process_range(settings: dict, duration_ms: int) -> tuple[int, int]:
    """The part of the video to process (settings.range_start_ms / range_end_ms, clamped to the
    real duration), else all of it. Credits are charged for this span only."""
    rs, re_ = settings.get("range_start_ms"), settings.get("range_end_ms")
    if rs is None and re_ is None:
        return 0, duration_ms
    start = max(0, min(int(rs or 0), duration_ms))
    end = max(start, min(int(re_ if re_ is not None else duration_ms), duration_ms))
    if end - start < 1000:
        raise UserFacingError("Julat masa yang dipilih berada di luar video ini.")
    return start, end


def credits_for(duration_ms: int) -> int:
    """Same rule as lib/credits.ts: 1 credit per whole minute, minimum 1."""
    return max(1, math.floor(duration_ms / 60_000))


@dataclass
class Deps:
    db: Db
    storage: Storage
    asr: Engine
    llm: Llm | None
    notifier: WebNotifier = field(default_factory=WebNotifier)


class Canceled(Exception):
    pass


def process_project(job: dict, d: Deps) -> None:
    pid = str(job["project_id"])
    p = d.db.project(pid)
    if p is None or p["status"] in ("canceled", "done"):
        d.db.job_done(job["id"])
        return
    ws = str(p["workspace_id"])
    settings = p["settings"] or {}
    t0 = time.monotonic()

    def stage(status: str, progress: int) -> None:
        if not d.db.stage(pid, status, progress):
            raise Canceled()

    with tempfile.TemporaryDirectory(prefix="klip-") as tmp:
        tmp = Path(tmp)
        # 1. ingest
        stage("transcribing", 5)
        src_key = p["source_key"]
        if src_key:
            src = tmp / ("source" + Path(src_key).suffix)
            d.storage.download(src_key, src)
        elif p["source_url"]:
            src = tmp / "source.bin"
            ctype = ingest.download(p["source_url"], src)
            src = src.rename(tmp / ("source" + SUFFIX.get(ctype, ".mp4")))
            src_key = f"ws/{ws}/src/{pid}{src.suffix}"
            d.storage.upload(src, src_key, ctype)
        else:
            raise UserFacingError("Projek ini tiada video.")

        # 2. probe, and settle the credit hold on the real duration
        pr = media.probe(src)
        d.db.set_source(pid, src_key, pr.duration_ms)
        r0, r1 = process_range(settings, pr.duration_ms)
        # what the web app held for: the range, measured against its own duration estimate
        e0, e1 = process_range(settings, p["duration_ms"] or pr.duration_ms) if p["duration_ms"] else (r0, r1)
        extra = credits_for(r1 - r0) - credits_for(e1 - e0)
        if extra > 0 and not d.db.hold_more(ws, pid, extra):
            raise UserFacingError(f"Video ini lebih panjang daripada anggaran dan perlu {extra} kredit lagi.")

        # 3. ASR
        stage("transcribing", 15)
        audio = tmp / "audio.wav"
        media.extract_audio(src, audio, r0, r1 if (r0, r1) != (0, pr.duration_ms) else None)
        vocab_rows = d.db.vocabulary(ws)
        vocab = [v["term"] for v in vocab_rows]
        raw = d.asr.transcribe(str(audio), language=p["language"], vocabulary=vocab)
        if r0:  # back to source time
            raw = [{**w, "s": w["s"] + r0, "e": w["e"] + r0} for w in raw]
        if len(raw) < 20:
            raise UserFacingError("Hampir tiada pertuturan dikesan dalam video ini.")

        # 4. correction: vocabulary first, then the controlled LLM pass
        stage("correcting", 45)
        words, _ = apply_vocabulary(raw, vocab_rows)
        rate = None
        if d.llm is not None:
            words, rate = correct_words(words, d.llm, title=p["title"], vocab=vocab)
        language = p["language"] if p["language"] != "auto" else ("en" if raw[0]["lang"] == "en" else "ms")
        d.db.save_transcript(pid, ws, language, raw, words, rate, d.asr.name)

        # 5. clips
        stage("clipping", 60)
        sents = sentences(words)
        min_sec, max_sec = int(settings.get("min_clip_sec", 15)), int(settings.get("max_clip_sec", 90))
        if d.llm is not None:
            picks = pick_clips(sents, d.llm, min_sec=min_sec, max_sec=max_sec,
                               prompt=settings.get("prompt", ""), title=p["title"],
                               genre=str(settings.get("genre") or "auto"))
        else:
            picks = pick_plain(sents, min_sec=min_sec, max_sec=max_sec)
        if not picks:
            raise UserFacingError("Tiada detik yang sesuai dijumpai. Cuba panjang klip lain atau tambah prompt.")
        aspect = settings.get("aspect_ratio", "9:16")
        rows = [{
            "rank": n + 1, "start_ms": k.s, "end_ms": k.e, "title": k.title, "description": k.description,
            "hashtags": k.hashtags, "score": k.score, "score_breakdown": k.breakdown, "aspect_ratio": aspect,
        } for n, k in enumerate(picks)]
        clip_ids = d.db.replace_clips(pid, ws, rows)

        # 6. previews: low resolution, so the gallery plays at once
        stage("rendering", 70)
        for n, (cid, row) in enumerate(zip(clip_ids, rows)):
            out = tmp / f"{cid}.mp4"
            ass = tmp / f"{cid}.ass"
            w, h = media.SIZES[aspect]["preview"]
            ass.write_text(build_ass(words, clip_start_ms=row["start_ms"], clip_end_ms=row["end_ms"], width=w, height=h,
                                     spelling=p["caption_spelling"]), encoding="utf-8")
            try:
                x = crop_x(src, pr, start_ms=row["start_ms"], end_ms=row["end_ms"], aspect=aspect)
                media.render_clip(src, out, start_ms=row["start_ms"], end_ms=row["end_ms"], aspect=aspect,
                                  size="preview", ass_path=ass, crf=28, x_expr=x)
                key = f"ws/{ws}/preview/{pid}/{cid}.mp4"
                d.storage.upload(out, key, "video/mp4")
                d.db.clip_preview(cid, key, True)
            except Exception:
                log.exception("preview failed for clip %s", cid)
                d.db.clip_preview(cid, None, False)
            stage("rendering", 70 + round(25 * (n + 1) / len(clip_ids)))

    if d.db.finish(pid, str(job["id"])):
        log.info("project %s done: %d clips in %.0fs", pid, len(clip_ids), time.monotonic() - t0)
        d.notifier.project(pid, "done")


def render_export(job: dict, d: Deps) -> None:
    eid = str(job["export_id"])
    e = d.db.export(eid)
    if e is None:
        d.db.job_done(job["id"])
        return
    ws = str(e["workspace_id"])
    d.db.export_status(eid, "rendering")
    words = d.db.transcript_words(str(e["project_id"]))
    edits = e["edits"] or {}
    overrides = edits.get("caption_overrides", {})
    style = e["caption_style"] or {}
    spelling = style.get("spelling", e["caption_spelling"])
    # words deleted in the editor are cut out; captions follow the shortened timeline
    keep = keep_segments(words, e["start_ms"], e["end_ms"], edits.get("deleted", []))
    timeline = retime(words, keep, edits.get("timing") or {})
    length = sum(b - a for a, b in keep)
    lang = e.get("caption_language")
    if lang:  # captions in another language: translate the words as they would be shown
        shown = [{**w, "w": overrides.get(str(w["i"])) or caption_word(w["w"], spelling)} for w in timeline]
        timeline = translate_words(shown, d.llm, lang)
    with tempfile.TemporaryDirectory(prefix="klip-") as tmp:
        tmp = Path(tmp)
        if e["format"] == "srt":
            out = tmp / "clip.srt"
            out.write_text(to_srt(timeline, clip_start_ms=0, clip_end_ms=length, spelling=spelling,
                                  overrides=overrides, lang=lang),
                           encoding="utf-8")
            ctype = "application/x-subrip"
        elif e["format"] == "mp4":
            src = tmp / ("source" + Path(e["source_key"]).suffix)
            d.storage.download(e["source_key"], src)
            w, h = media.SIZES[e["aspect_ratio"]][e["resolution"]]
            brand = e.get("brand") or {}
            logo_pos = brand.get("logo_position") or "tr"

            def brand_file(field: str, name: str) -> Path | None:
                # only this workspace's own brand folder: the key is never trusted to point elsewhere
                key = brand.get(field)
                if not (isinstance(key, str) and key.startswith(f"ws/{ws}/brand/") and ".." not in key):
                    return None
                path = tmp / (name + Path(key).suffix)
                try:
                    d.storage.download(key, path)
                except Exception:
                    log.warning("brand file %s could not be fetched; rendering without it", key)
                    return None
                return path

            logo = brand_file("logo_key", "logo")
            ass = tmp / "clip.ass"
            ass.write_text(build_ass(timeline, clip_start_ms=0, clip_end_ms=length, width=w, height=h,
                                     spelling=spelling, overrides=overrides,
                                     watermark=WATERMARK if e["watermark"] else None,
                                     preset=style.get("preset", "kunyit"),
                                     keywords=frozenset(int(i) for i in edits.get("highlight", [])),
                                     highlight=ass_colour((brand.get("colors") or {}).get("highlight")),
                                     watermark_corner="tl" if logo and logo_pos == "tr" else "tr",
                                     font=brand.get("font_family"), lang=lang), encoding="utf-8")
            out = tmp / "clip.mp4"
            x = crop_x(src, media.probe(src), start_ms=e["start_ms"], end_ms=e["end_ms"], aspect=e["aspect_ratio"],
                       edits=edits, words=words)
            media.render_clip(src, out, start_ms=e["start_ms"], end_ms=e["end_ms"], aspect=e["aspect_ratio"],
                              size=e["resolution"], ass_path=ass, x_expr=x, keep=keep, logo=logo, logo_pos=logo_pos)
            intro, outro = brand_file("intro_key", "intro"), brand_file("outro_key", "outro")
            if intro or outro:
                joined = tmp / "branded.mp4"
                if media.add_bumpers(out, joined, width=w, height=h, intro=intro, outro=outro):
                    out = joined
            ctype = "video/mp4"
        else:
            raise UserFacingError("Format eksport ini belum disokong.")
        key = f"ws/{ws}/export/{eid}{out.suffix}"
        d.storage.upload(out, key, ctype)
    d.db.export_status(eid, "ready", file_key=key)
    d.db.job_done(job["id"])


HANDLERS = {"process_project": process_project, "render_export": render_export}


def run_job(job: dict, d: Deps) -> None:
    """Runs one claimed job and records the outcome. Never raises."""
    kind = job["kind"]
    try:
        HANDLERS[kind](job, d)
    except Canceled:
        log.info("job %s: project canceled, stopping", job["id"])
        d.db.job_failed(job["id"], "canceled by user")
    except UserFacingError as e:
        _give_up(job, d, str(e), f"user: {e}")
    except Exception as e:  # our failure: retry with backoff, then give up and refund
        log.exception("job %s (%s) failed on attempt %s", job["id"], kind, job["attempts"])
        if job["attempts"] < job["max_attempts"]:
            d.db.retry_later(job["id"], repr(e), delay_s=60 * 2 ** (job["attempts"] - 1))
        else:
            _give_up(job, d, "Pemprosesan gagal di pihak kami. Kredit telah dipulangkan. Sila cuba lagi.", repr(e))


def _give_up(job: dict, d: Deps, message: str, error: str) -> None:
    if job["kind"] == "process_project":
        pid = str(job["project_id"])
        d.db.fail(pid, str(job["id"]), message, error)
        d.notifier.project(pid, "failed")
    else:
        d.db.export_status(str(job["export_id"]), "failed", error=message)
        d.db.job_failed(job["id"], error)
