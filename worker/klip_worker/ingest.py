"""Fetch a video from a direct link (the "url" source type).

The worker runs inside our network, so a user-supplied URL must not reach internal
addresses (SSRF): only http(s), only public IPs, each redirect checked again, a size cap,
and the same YouTube refusal as the web app (lib/sources.ts).
"""
from __future__ import annotations

import ipaddress
import socket
import urllib.parse
from pathlib import Path

import httpx2 as httpx

from .errors import UserFacingError

MAX_BYTES = 5 * 1024**3
BLOCKED_HOSTS = ("youtube.com", "youtu.be", "m.youtube.com", "music.youtube.com")
MAX_REDIRECTS = 5


def _check_url(url: str) -> None:
    u = urllib.parse.urlsplit(url)
    if u.scheme not in ("http", "https") or not u.hostname:
        raise UserFacingError("Pautan mesti bermula dengan https://")
    host = u.hostname.lower().removeprefix("www.")
    if any(host == h or host.endswith("." + h) for h in BLOCKED_HOSTS):
        raise UserFacingError("Pautan YouTube tidak disokong. Muat naik fail video anda sendiri.")
    try:
        infos = socket.getaddrinfo(u.hostname, u.port or (443 if u.scheme == "https" else 80))
    except socket.gaierror:
        raise UserFacingError("Alamat pautan ini tidak dijumpai.") from None
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if not ip.is_global:
            raise UserFacingError("Pautan ini tidak boleh dicapai.")


def download(url: str, dest: Path) -> str:
    """Downloads to dest; returns the content type."""
    with httpx.Client(follow_redirects=False, timeout=httpx.Timeout(30.0, read=120.0)) as client:
        for _ in range(MAX_REDIRECTS + 1):
            _check_url(url)
            with client.stream("GET", url, headers={"User-Agent": "KlipMelayu-worker"}) as r:
                if r.is_redirect:
                    url = urllib.parse.urljoin(url, r.headers.get("location", ""))
                    continue
                if r.status_code != 200:
                    raise UserFacingError(f"Pautan ini tidak dapat dimuat turun (HTTP {r.status_code}).")
                ctype = r.headers.get("content-type", "").split(";")[0].strip().lower()
                if not (ctype.startswith("video/") or ctype in ("application/octet-stream", "binary/octet-stream")):
                    raise UserFacingError("Pautan ini bukan fail video. Gunakan pautan terus ke fail video.")
                if int(r.headers.get("content-length") or 0) > MAX_BYTES:
                    raise UserFacingError("Video melebihi had 5 GB.")
                n = 0
                with open(dest, "wb") as f:
                    for chunk in r.iter_bytes(1 << 20):
                        n += len(chunk)
                        if n > MAX_BYTES:
                            raise UserFacingError("Video melebihi had 5 GB.")
                        f.write(chunk)
                return ctype or "video/mp4"
    raise UserFacingError("Pautan ini melencong terlalu banyak kali.")
