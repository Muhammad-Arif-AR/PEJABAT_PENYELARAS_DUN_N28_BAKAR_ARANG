"""Tell the web app a project finished, so it can email the user and refresh pages.

Signed like lib/signing.ts: HMAC-SHA256 of "<timestamp>.<body>", hex, in x-signature,
with the Unix timestamp in x-timestamp. A failed call is logged, not retried: the database
already has the result, only the email is lost.
"""
from __future__ import annotations

import hashlib
import hmac
import json
import logging
import os
import time

import httpx2 as httpx

log = logging.getLogger(__name__)


def sign(body: str, secret: str, timestamp: int | None = None) -> tuple[int, str]:
    ts = int(time.time()) if timestamp is None else timestamp
    sig = hmac.new(secret.encode(), f"{ts}.{body}".encode(), hashlib.sha256).hexdigest()
    return ts, sig


class WebNotifier:
    def __init__(self, site_url: str | None = None, secret: str | None = None) -> None:
        self.site_url = (site_url or os.environ.get("NEXT_PUBLIC_SITE_URL", "")).rstrip("/")
        self.secret = secret or os.environ.get("WORKER_SHARED_SECRET", "")

    def project(self, project_id: str, event: str) -> None:
        if not self.site_url or not self.secret:
            log.info("notify skipped (no site url or secret): %s %s", project_id, event)
            return
        body = json.dumps({"project_id": project_id, "event": event}, separators=(",", ":"))
        ts, sig = sign(body, self.secret)
        try:
            r = httpx.post(
                f"{self.site_url}/api/webhooks/worker", content=body, timeout=10,
                headers={"content-type": "application/json", "x-timestamp": str(ts), "x-signature": sig},
            )
            if r.status_code >= 300:
                log.warning("notify %s returned %s", project_id, r.status_code)
        except httpx.HTTPError as e:
            log.warning("notify %s failed: %s", project_id, e)
