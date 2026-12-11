"""Database access for the worker: a direct Postgres connection (DATABASE_URL, the Supabase
connection string). The worker is trusted and bypasses RLS, so every query names the
project or workspace it touches. A project the user canceled is never moved forward."""
from __future__ import annotations

import os
from contextlib import contextmanager

import psycopg
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb


class Db:
    def __init__(self, dsn: str | None = None) -> None:
        self.dsn = dsn or os.environ["DATABASE_URL"]

    @contextmanager
    def tx(self):
        with psycopg.connect(self.dsn, row_factory=dict_row, prepare_threshold=None) as conn:
            with conn.transaction():
                yield conn

    def _one(self, sql: str, *args):
        with self.tx() as c:
            return c.execute(sql, args).fetchone()

    def _all(self, sql: str, *args):
        with self.tx() as c:
            return c.execute(sql, args).fetchall()

    # --- queue
    def claim(self, worker: str, kinds: list[str]) -> dict | None:
        return self._one("select * from claim_job(%s, %s)", worker, kinds)

    def sweep(self) -> int:
        return self._one("select sweep_stuck_jobs() as n")["n"]

    def retry_later(self, job_id: str, error: str, delay_s: int) -> None:
        self._one(
            "update jobs set status = 'queued', locked_at = null, locked_by = null, last_error = %s, "
            "run_after = now() + make_interval(secs => %s) where id = %s and status = 'running' returning id",
            error[:2000], delay_s, job_id,
        )

    def job_failed(self, job_id: str, error: str) -> None:
        self._one("update jobs set status = 'failed', last_error = %s where id = %s returning id", error[:2000], job_id)

    def job_done(self, job_id: str) -> None:
        self._one("update jobs set status = 'done' where id = %s and status = 'running' returning id", job_id)

    # --- projects
    def project(self, pid: str) -> dict | None:
        return self._one(
            "select p.*, w.caption_spelling, w.plan from projects p join workspaces w on w.id = p.workspace_id "
            "where p.id = %s", pid,
        )

    def vocabulary(self, ws: str) -> list[dict]:
        return self._all("select term, sounds_like from vocabulary_terms where workspace_id = %s order by term", ws)

    def stage(self, pid: str, status: str, progress: int) -> bool:
        """Move to a stage. False when the user canceled (or the project is gone): stop work."""
        row = self._one(
            "update projects set status = %s, progress = %s, error = null "
            "where id = %s and status not in ('canceled', 'done') returning id",
            status, progress, pid,
        )
        return row is not None

    def set_source(self, pid: str, source_key: str | None, duration_ms: int) -> None:
        self._one(
            "update projects set source_key = coalesce(%s, source_key), duration_ms = %s where id = %s returning id",
            source_key, duration_ms, pid,
        )

    def hold_more(self, ws: str, pid: str, extra: int) -> bool:
        """Hold extra credits when the real duration is longer than estimated. False if the
        workspace does not have them."""
        try:
            self._one("select hold_credits(%s, %s, %s)", ws, pid, extra)
            return True
        except psycopg.errors.RaiseException as e:
            if "insufficient_credits" in str(e):
                return False
            raise

    def save_transcript(self, pid: str, ws: str, language: str, raw: list, words: list, rate: float | None, engine: str) -> None:
        with self.tx() as c:
            c.execute(
                "insert into transcripts (project_id, workspace_id, language, raw_words, words, correction_rate) "
                "values (%s, %s, %s, %s, %s, %s) on conflict (project_id) do update set language = excluded.language, "
                "raw_words = excluded.raw_words, words = excluded.words, correction_rate = excluded.correction_rate",
                (pid, ws, language, Jsonb(raw), Jsonb(words), rate),
            )
            c.execute("update projects set asr_engine = %s where id = %s", (engine, pid))

    def transcript_words(self, pid: str) -> list[dict]:
        row = self._one("select words from transcripts where project_id = %s", pid)
        return row["words"] if row else []

    def replace_clips(self, pid: str, ws: str, clips: list[dict]) -> list[str]:
        """Writes the picked clips (a retry replaces an earlier attempt's). Returns their ids."""
        with self.tx() as c:
            c.execute("delete from clips where project_id = %s and workspace_id = %s", (pid, ws))
            ids = []
            for k in clips:
                ids.append(c.execute(
                    "insert into clips (project_id, workspace_id, rank, start_ms, end_ms, title, description, hashtags, "
                    "score, score_breakdown, aspect_ratio, status) values (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,'rendering') "
                    "returning id",
                    (pid, ws, k["rank"], k["start_ms"], k["end_ms"], k["title"], k["description"], k["hashtags"],
                     k["score"], Jsonb(k["score_breakdown"]), k["aspect_ratio"]),
                ).fetchone()["id"])
            return [str(i) for i in ids]

    def clip_preview(self, clip_id: str, key: str | None, ok: bool) -> None:
        self._one(
            "update clips set preview_key = %s, status = %s where id = %s returning id",
            key, "ready" if ok else "failed", clip_id,
        )

    def finish(self, pid: str, job_id: str) -> bool:
        """Done: credits are captured in the same transaction. False if canceled meanwhile."""
        with self.tx() as c:
            row = c.execute(
                "update projects set status = 'done', progress = 100, error = null "
                "where id = %s and status not in ('canceled', 'failed') returning id", (pid,),
            ).fetchone()
            if row is None:
                return False
            c.execute("select capture_credits(%s)", (pid,))
            c.execute("update jobs set status = 'done' where id = %s", (job_id,))
            return True

    def fail(self, pid: str, job_id: str, message: str, error: str) -> None:
        """Our failure or the user's file: the project fails and the held credits go back."""
        with self.tx() as c:
            c.execute(
                "update projects set status = 'failed', error = %s where id = %s and status <> 'canceled'",
                (message, pid),
            )
            c.execute("select release_credits(%s)", (pid,))
            c.execute("update jobs set status = 'failed', last_error = %s where id = %s", (error[:2000], job_id))

    # --- exports
    def export(self, export_id: str) -> dict | None:
        return self._one(
            "select e.*, c.project_id, c.start_ms, c.end_ms, c.edits, c.caption_style, p.source_key, "
            "w.caption_spelling, (select row_to_json(b) from brand_templates b where b.workspace_id = e.workspace_id "
            "order by b.created_at limit 1) as brand from exports e join clips c on c.id = e.clip_id "
            "join projects p on p.id = c.project_id join workspaces w on w.id = e.workspace_id "
            "where e.id = %s and c.workspace_id = e.workspace_id", export_id,
        )

    def export_status(self, export_id: str, status: str, *, file_key: str | None = None, error: str | None = None) -> None:
        self._one(
            "update exports e set status = %s, file_key = coalesce(%s, e.file_key), error = %s, "
            "expires_at = case when %s = 'ready' then now() + make_interval(days => export_keep_days(w.plan)) "
            "else e.expires_at end "
            "from workspaces w where w.id = e.workspace_id and e.id = %s returning e.id",
            status, file_key, error, status, export_id,
        )
