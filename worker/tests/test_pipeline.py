"""End to end against a real Postgres with the app's migrations: a queued project goes through
the worker and comes out with a transcript, scored clips, previews in storage, and its credits
captured. Failure and cancel paths return the credits. The speech engine and LLM are
stand-ins; FFmpeg is real."""
import uuid

import psycopg
import pytest
from conftest import FakeLlm, make_video
from psycopg.rows import dict_row

from klip_worker.asr.fixture import FixtureEngine
from klip_worker.db import Db
from klip_worker.main import drain
from klip_worker.pipeline import Deps
from klip_worker.storage import LocalStorage

USER = "00000000-0000-4000-8000-000000000001"


class Notes:
    def __init__(self):
        self.sent = []

    def project(self, pid, event):
        self.sent.append((pid, event))


@pytest.fixture
def sql(pg):
    def run(q, *args):
        with psycopg.connect(pg, row_factory=dict_row, autocommit=True) as c:
            cur = c.execute(q, args)
            return cur.fetchall() if cur.description else None
    return run


@pytest.fixture
def ws(sql):
    return str(sql("select id from workspaces where owner_id = %s", USER)[0]["id"])


@pytest.fixture(scope="module")
def video(tmp_path_factory):
    # long enough for the whole fixture transcript (about 4.5 minutes); small frames keep it quick
    return make_video(tmp_path_factory.mktemp("v") / "talk.mp4", 280, size="640x360")


def new_project(sql, ws, storage, video, *, duration_ms=280_000, settings=None, key=True, hold=None):
    pid = str(uuid.uuid4())
    src_key = f"ws/{ws}/src/{pid}.mp4"
    if key:
        storage.upload(video, src_key, "video/mp4")
    import json
    sql("insert into projects (id, workspace_id, created_by, title, source_type, source_key, duration_ms, language, "
        "settings, status) values (%s, %s, %s, 'Tips bisnes', 'upload', %s, %s, 'ms', %s, 'queued')",
        pid, ws, USER, src_key, duration_ms,
        json.dumps(settings or {"min_clip_sec": 15, "max_clip_sec": 60, "aspect_ratio": "9:16", "prompt": ""}))
    sql("select hold_credits(%s, %s, %s)", ws, pid, hold or max(1, duration_ms // 60_000))
    sql("insert into jobs (kind, project_id) values ('process_project', %s)", pid)
    return pid


def balance(sql, ws):
    return sql("select credit_balance(%s) as b", ws)[0]["b"]


def deps(pg, storage, words_file, llm=None):
    return Deps(db=Db(pg), storage=storage, asr=FixtureEngine(str(words_file)), llm=llm, notifier=Notes())


def test_project_goes_through(pg, sql, ws, tmp_path, video, words_file):
    storage = LocalStorage(tmp_path / "r2")
    sql("insert into vocabulary_terms (workspace_id, term, sounds_like) values (%s, 'Bakar Arang', '{bakar arung}')", ws)
    before = balance(sql, ws)
    pid = new_project(sql, ws, storage, video)
    assert balance(sql, ws) == before - 4

    llm = FakeLlm(corrections=lambda u: [{"i": 3, "w": "nak"}])  # unchanged word: ignored
    d = deps(pg, storage, words_file, llm)
    assert drain(d) == 1

    p = sql("select * from projects where id = %s", pid)[0]
    assert (p["status"], p["progress"], p["error"]) == ("done", 100, None)
    assert (p["credits_held"], p["credits_used"]) == (0, 4)
    assert p["asr_engine"] == "fixture"
    assert balance(sql, ws) == before - 4

    t = sql("select * from transcripts where project_id = %s", pid)[0]
    text = " ".join(w["w"] for w in t["words"])
    assert "Bakar Arang" in text and "Bakar Arung" not in text   # vocabulary applied
    assert "Bakar Arung" in " ".join(w["w"] for w in t["raw_words"])  # raw kept as heard
    assert t["correction_rate"] == 0

    clips = sql("select * from clips where project_id = %s order by rank", pid)
    assert len(clips) >= 3
    for c in clips:
        assert c["status"] == "ready" and c["preview_key"].startswith(f"ws/{ws}/preview/{pid}/")
        assert (storage.root / c["preview_key"]).stat().st_size > 10_000
        assert 15_000 * 0.85 <= c["end_ms"] - c["start_ms"] <= 60_000 * 1.15
        assert c["score_breakdown"].keys() == {"hook", "flow", "value", "trend"}
    assert [c["rank"] for c in clips] == list(range(1, len(clips) + 1))
    assert sql("select status from jobs where project_id = %s", pid)[0]["status"] == "done"
    assert d.notifier.sent == [(pid, "done")]


def test_without_llm_uses_plain_picker(pg, sql, ws, tmp_path, video, words_file):
    storage = LocalStorage(tmp_path / "r2")
    pid = new_project(sql, ws, storage, video, settings={"min_clip_sec": 20, "max_clip_sec": 40})
    assert drain(deps(pg, storage, words_file, None)) == 1
    assert sql("select status from projects where id = %s", pid)[0]["status"] == "done"
    assert sql("select correction_rate from transcripts where project_id = %s", pid)[0]["correction_rate"] is None


def test_bad_file_fails_and_refunds(pg, sql, ws, tmp_path, words_file):
    storage = LocalStorage(tmp_path / "r2")
    silent = make_video(tmp_path / "silent.mp4", 3, audio=False)
    before = balance(sql, ws)
    pid = new_project(sql, ws, storage, silent, duration_ms=120_000)
    d = deps(pg, storage, words_file)
    drain(d)
    p = sql("select * from projects where id = %s", pid)[0]
    assert p["status"] == "failed" and "tiada audio" in p["error"]
    assert p["credits_held"] == 0 and balance(sql, ws) == before
    job = sql("select * from jobs where project_id = %s", pid)[0]
    assert job["status"] == "failed" and job["attempts"] == 1   # a user error is not retried
    assert d.notifier.sent == [(pid, "failed")]


def test_our_failure_is_retried_then_refunded(pg, sql, ws, tmp_path, video, words_file):
    storage = LocalStorage(tmp_path / "r2")
    before = balance(sql, ws)
    pid = new_project(sql, ws, storage, video, key=False)  # the source file is missing from storage
    d = deps(pg, storage, words_file)
    drain(d)
    job = sql("select * from jobs where project_id = %s", pid)[0]
    assert job["status"] == "queued" and job["attempts"] == 1 and "FileNotFoundError" in job["last_error"]
    assert sql("select credits_held from projects where id = %s", pid)[0]["credits_held"] == 4
    # last attempt
    sql("update jobs set run_after = now(), attempts = max_attempts - 1 where id = %s", job["id"])
    drain(d)
    p = sql("select * from projects where id = %s", pid)[0]
    assert p["status"] == "failed" and "Kredit telah dipulangkan" in p["error"]
    assert balance(sql, ws) == before


def test_canceled_project_stops_and_is_not_charged(pg, sql, ws, tmp_path, video, words_file):
    storage = LocalStorage(tmp_path / "r2")
    before = balance(sql, ws)
    pid = new_project(sql, ws, storage, video)

    class CancelDuringAsr(FixtureEngine):
        def transcribe(self, *a, **k):
            # what cancelProject() in lib/data/supabase.ts does
            sql("update jobs set status = 'failed', last_error = 'canceled by user' where project_id = %s", pid)
            sql("update projects set status = 'canceled' where id = %s", pid)
            sql("select release_credits(%s)", pid)
            return super().transcribe(*a, **k)

    d = Deps(db=Db(pg), storage=storage, asr=CancelDuringAsr(str(words_file)), llm=None, notifier=Notes())
    drain(d)
    p = sql("select * from projects where id = %s", pid)[0]
    assert p["status"] == "canceled" and p["credits_used"] == 0
    assert balance(sql, ws) == before
    assert sql("select count(*) as n from clips where project_id = %s", pid)[0]["n"] == 0
    assert d.notifier.sent == []


def test_longer_than_estimated_holds_more(pg, sql, ws, tmp_path, video, words_file):
    storage = LocalStorage(tmp_path / "r2")
    before = balance(sql, ws)
    pid = new_project(sql, ws, storage, video, duration_ms=60_000)  # estimated 1 credit, really 4
    drain(deps(pg, storage, words_file))
    p = sql("select * from projects where id = %s", pid)[0]
    assert p["status"] == "done" and p["credits_used"] == 4 and p["duration_ms"] >= 279_000
    assert balance(sql, ws) == before - 4


def test_export_mp4_with_watermark_and_srt(pg, sql, ws, tmp_path, video, words_file):
    storage = LocalStorage(tmp_path / "r2")
    pid = new_project(sql, ws, storage, video)
    d = deps(pg, storage, words_file)
    drain(d)
    clip = sql("select * from clips where project_id = %s order by rank limit 1", pid)[0]
    ids = []
    for fmt in ("mp4", "srt"):
        e = sql("insert into exports (clip_id, workspace_id, format, resolution, aspect_ratio, watermark, edits_hash) "
                "values (%s, %s, %s, '720p', '9:16', true, 'h') returning id", clip["id"], ws, fmt)[0]["id"]
        sql("insert into jobs (kind, export_id) values ('render_export', %s)", e)
        ids.append(e)
    assert drain(d) == 2
    for e in ids:
        row = sql("select * from exports where id = %s", e)[0]
        assert row["status"] == "ready" and row["expires_at"] is not None
        assert row["file_key"].startswith(f"ws/{ws}/export/")
    from klip_worker import media
    mp4 = media.probe(storage.root / sql("select file_key from exports where id = %s", ids[0])[0]["file_key"])
    assert (mp4.width, mp4.height) == (720, 1280)
    srt = (storage.root / sql("select file_key from exports where id = %s", ids[1])[0]["file_key"]).read_text()
    assert srt.startswith("1\n00:00:00,")


def test_only_the_chosen_range_is_processed_and_charged(pg, sql, ws, tmp_path, video, words_file):
    storage = LocalStorage(tmp_path / "r2")
    before = balance(sql, ws)
    settings = {"min_clip_sec": 15, "max_clip_sec": 60, "aspect_ratio": "9:16", "prompt": "",
                "range_start_ms": 120_000, "range_end_ms": 240_000}
    pid = new_project(sql, ws, storage, video, settings=settings, hold=2)
    assert drain(deps(pg, storage, words_file, FakeLlm())) == 1
    p = sql("select * from projects where id = %s", pid)[0]
    assert p["status"] == "done" and p["credits_used"] == 2 and p["duration_ms"] >= 279_000
    assert balance(sql, ws) == before - 2
    words = sql("select words from transcripts where project_id = %s", pid)[0]["words"]
    assert words and words[0]["s"] >= 120_000 and words[-1]["e"] <= 240_000   # shifted to source time
    for c in sql("select start_ms, end_ms from clips where project_id = %s", pid):
        assert 120_000 <= c["start_ms"] < c["end_ms"] <= 240_000


def test_export_cuts_out_deleted_words(pg, sql, ws, tmp_path, video, words_file):
    storage = LocalStorage(tmp_path / "r2")
    pid = new_project(sql, ws, storage, video)
    d = deps(pg, storage, words_file)
    drain(d)
    clip = sql("select * from clips where project_id = %s order by rank limit 1", pid)[0]
    words = sql("select words from transcripts where project_id = %s", pid)[0]["words"]
    inside = [w for w in words if w["s"] >= clip["start_ms"] and w["e"] <= clip["end_ms"]]
    a, b = inside[3], inside[8]
    import json
    sql("update clips set edits = %s where id = %s", json.dumps({"deleted": [[a["i"], b["i"]]]}), clip["id"])
    ids = []
    for fmt in ("mp4", "srt"):
        e = sql("insert into exports (clip_id, workspace_id, format, resolution, aspect_ratio, watermark, edits_hash) "
                "values (%s, %s, %s, '720p', '9:16', false, 'cut') returning id", clip["id"], ws, fmt)[0]["id"]
        sql("insert into jobs (kind, export_id) values ('render_export', %s)", e)
        ids.append(e)
    assert drain(d) == 2
    from klip_worker import media
    key = lambda e: storage.root / sql("select file_key from exports where id = %s", e)[0]["file_key"]  # noqa: E731
    cut_ms = inside[9]["s"] - a["s"]
    full = clip["end_ms"] - clip["start_ms"]
    assert abs(media.probe(key(ids[0])).duration_ms - (full - cut_ms)) < 400
    srt = key(ids[1]).read_text()
    for w in inside[3:9]:
        assert f" {w['w']} " not in f" {srt} ".replace("\n", " ")


def test_export_srt_follows_caption_timing(pg, sql, ws, tmp_path, video, words_file):
    import json
    storage = LocalStorage(tmp_path / "r2")
    pid = new_project(sql, ws, storage, video)
    d = deps(pg, storage, words_file)
    drain(d)
    clip = sql("select * from clips where project_id = %s order by rank limit 1", pid)[0]
    words = sql("select words from transcripts where project_id = %s", pid)[0]["words"]
    first = next(w for w in words if w["s"] >= clip["start_ms"] and w["e"] <= clip["end_ms"])
    timing = {str(first["i"]): [first["s"] + 100, first["e"]]}
    sql("update clips set edits = %s where id = %s", json.dumps({"timing": timing}), clip["id"])
    e = sql("insert into exports (clip_id, workspace_id, format, resolution, aspect_ratio, watermark, edits_hash) "
            "values (%s, %s, 'srt', '720p', '9:16', false, 'timing') returning id", clip["id"], ws)[0]["id"]
    sql("insert into jobs (kind, export_id) values ('render_export', %s)", e)
    assert drain(d) == 1
    srt = (storage.root / sql("select file_key from exports where id = %s", e)[0]["file_key"]).read_text()
    offset = first["s"] - clip["start_ms"] + 100
    assert srt.startswith(f"1\n00:00:00,{offset:03d} --> ")


def test_export_in_another_aspect_ratio(pg, sql, ws, tmp_path, video, words_file):
    storage = LocalStorage(tmp_path / "r2")
    pid = new_project(sql, ws, storage, video)
    d = deps(pg, storage, words_file)
    drain(d)
    clip = sql("select * from clips where project_id = %s order by rank limit 1", pid)[0]
    assert clip["aspect_ratio"] == "9:16"
    ids = []
    for aspect in ("1:1", "16:9"):
        e = sql("insert into exports (clip_id, workspace_id, format, resolution, aspect_ratio, watermark, edits_hash) "
                "values (%s, %s, 'mp4', '720p', %s, false, 'shape') returning id", clip["id"], ws, aspect)[0]["id"]
        sql("insert into jobs (kind, export_id) values ('render_export', %s)", e)
        ids.append(e)
    assert drain(d) == 2
    from klip_worker import media
    shapes = []
    for e in ids:
        pr = media.probe(storage.root / sql("select file_key from exports where id = %s", e)[0]["file_key"])
        shapes.append((pr.width, pr.height))
    assert shapes == [(720, 720), (1280, 720)]


def _corner(path, x, y):
    import subprocess
    raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-ss", "1", "-i", str(path), "-frames:v", "1",
                          "-vf", f"crop=8:8:{x}:{y},scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True, check=True).stdout
    return tuple(raw[:3])


def test_export_carries_the_brand_logo_only_from_its_own_folder(pg, sql, ws, tmp_path, video, words_file, monkeypatch):
    import subprocess
    from klip_worker import pipeline
    fonts = []
    real_build_ass = pipeline.build_ass
    monkeypatch.setattr(pipeline, "build_ass", lambda *a, **k: (fonts.append(k.get("font")), real_build_ass(*a, **k))[1])
    storage = LocalStorage(tmp_path / "r2")
    pid = new_project(sql, ws, storage, video)
    d = deps(pg, storage, words_file)
    drain(d)
    clip = sql("select * from clips where project_id = %s order by rank limit 1", pid)[0]
    logo = tmp_path / "logo.png"
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "lavfi", "-i", "color=c=0x00ff00:s=200x100:d=1",
                    "-frames:v", "1", str(logo)], check=True)
    own, other = f"ws/{ws}/brand/logo.png", "ws/00000000-0000-4000-8000-0000000000ff/brand/logo.png"
    storage.upload(logo, own, "image/png")
    storage.upload(logo, other, "image/png")

    def render(key, tag):
        sql("delete from brand_templates where workspace_id = %s", ws)
        sql("insert into brand_templates (workspace_id, name, colors, logo_key, logo_position, font_family) values (%s, 'Utama', %s, %s, 'tl', 'anton')",
            ws, '{"highlight": "#12abef"}', key)
        e = sql("insert into exports (clip_id, workspace_id, format, resolution, aspect_ratio, watermark, edits_hash) "
                "values (%s, %s, 'mp4', '720p', '9:16', false, %s) returning id", clip["id"], ws, tag)[0]["id"]
        sql("insert into jobs (kind, export_id) values ('render_export', %s)", e)
        assert drain(d) == 1
        assert sql("select status from exports where id = %s", e)[0]["status"] == "ready"
        return storage.root / sql("select file_key from exports where id = %s", e)[0]["file_key"]

    r, g, b = _corner(render(own, "brand-own"), 40, 40)        # inside the top-left logo
    assert g > 180 and r < 90 and b < 90
    r, g, b = _corner(render(other, "brand-other"), 40, 40)    # another workspace's key is ignored
    assert not (g > 180 and r < 90 and b < 90)
    assert fonts[-2:] == ["anton", "anton"]


def test_export_joins_the_brand_intro_but_not_another_workspaces_outro(pg, sql, ws, tmp_path, video, words_file):
    import subprocess
    from klip_worker.media import _streams
    storage = LocalStorage(tmp_path / "r2")
    pid = new_project(sql, ws, storage, video)
    d = deps(pg, storage, words_file)
    drain(d)
    clip = sql("select * from clips where project_id = %s order by rank limit 1", pid)[0]
    bumper = tmp_path / "bumper.mp4"
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "lavfi", "-i", "color=c=0x00ff00:s=320x180:d=2:r=25",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", str(bumper)], check=True)
    own, other = f"ws/{ws}/brand/intro-1.mp4", "ws/00000000-0000-4000-8000-0000000000ff/brand/outro-1.mp4"
    storage.upload(bumper, own, "video/mp4")
    storage.upload(bumper, other, "video/mp4")
    sql("delete from brand_templates where workspace_id = %s", ws)
    sql("insert into brand_templates (workspace_id, name, intro_key, outro_key) values (%s, 'Utama', %s, %s)", ws, own, other)
    e = sql("insert into exports (clip_id, workspace_id, format, resolution, aspect_ratio, watermark, edits_hash) "
            "values (%s, %s, 'mp4', '720p', '9:16', false, 'bumpers') returning id", clip["id"], ws)[0]["id"]
    sql("insert into jobs (kind, export_id) values ('render_export', %s)", e)
    assert drain(d) == 1
    row = sql("select status, file_key from exports where id = %s", e)[0]
    assert row["status"] == "ready"
    ms, has_v, has_a = _streams(storage.root / row["file_key"])
    assert has_v and has_a
    assert abs(ms - (clip["end_ms"] - clip["start_ms"] + 2000)) < 400   # the intro only
    r, g, b = _corner(storage.root / row["file_key"], 356, 636)          # second 1: the intro, centred
    assert g > 180 and r < 90


def test_export_with_translated_captions(pg, sql, ws, tmp_path, video, words_file):
    storage = LocalStorage(tmp_path / "r2")
    pid = new_project(sql, ws, storage, video)
    d = deps(pg, storage, words_file, FakeLlm())
    drain(d)
    clip = sql("select * from clips where project_id = %s order by rank limit 1", pid)[0]
    ids = []
    for fmt, lang in (("srt", "en"), ("mp4", "zh")):
        e = sql("insert into exports (clip_id, workspace_id, format, resolution, aspect_ratio, watermark, edits_hash, "
                "caption_language) values (%s, %s, %s, '720p', '9:16', false, 'tr', %s) returning id",
                clip["id"], ws, fmt, lang)[0]["id"]
        sql("insert into jobs (kind, export_id) values ('render_export', %s)", e)
        ids.append(e)
    assert drain(d) == 2
    rows = [sql("select * from exports where id = %s", e)[0] for e in ids]
    assert [r["status"] for r in rows] == ["ready", "ready"], [r["error"] for r in rows]
    srt = (storage.root / rows[0]["file_key"]).read_text()
    assert srt.startswith("1\n00:00:00,") and "Hello friends," in srt and "sentence 0." in srt


def test_translated_export_without_a_model_fails_with_a_message(pg, sql, ws, tmp_path, video, words_file):
    storage = LocalStorage(tmp_path / "r2")
    pid = new_project(sql, ws, storage, video)
    d = deps(pg, storage, words_file)  # no LLM
    drain(d)
    clip = sql("select * from clips where project_id = %s order by rank limit 1", pid)[0]
    e = sql("insert into exports (clip_id, workspace_id, format, resolution, aspect_ratio, watermark, edits_hash, "
            "caption_language) values (%s, %s, 'srt', '720p', '9:16', false, 'tr', 'en') returning id", clip["id"], ws)[0]["id"]
    sql("insert into jobs (kind, export_id) values ('render_export', %s)", e)
    drain(d)
    row = sql("select * from exports where id = %s", e)[0]
    assert row["status"] == "failed" and "Terjemahan" in row["error"]
