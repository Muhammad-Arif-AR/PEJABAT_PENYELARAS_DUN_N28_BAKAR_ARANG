"""Object storage: Cloudflare R2 (S3 API) in production, a local folder in tests."""
from __future__ import annotations

import os
import shutil
from pathlib import Path
from typing import Protocol


class Storage(Protocol):
    def download(self, key: str, dest: str | os.PathLike) -> None: ...
    def upload(self, src: str | os.PathLike, key: str, content_type: str) -> None: ...
    def delete_prefix(self, prefix: str) -> int: ...


class R2Storage:
    def __init__(self) -> None:
        import boto3

        self.bucket = os.environ["R2_BUCKET"]
        self.s3 = boto3.client(
            "s3",
            endpoint_url=f"https://{os.environ['R2_ACCOUNT_ID']}.r2.cloudflarestorage.com",
            aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"],
            aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"],
            region_name="auto",
        )

    def download(self, key: str, dest: str | os.PathLike) -> None:
        self.s3.download_file(self.bucket, key, str(dest))

    def upload(self, src: str | os.PathLike, key: str, content_type: str) -> None:
        self.s3.upload_file(str(src), self.bucket, key, ExtraArgs={"ContentType": content_type})

    def delete_prefix(self, prefix: str) -> int:
        n = 0
        for page in self.s3.get_paginator("list_objects_v2").paginate(Bucket=self.bucket, Prefix=prefix):
            keys = [{"Key": o["Key"]} for o in page.get("Contents", [])]
            if keys:
                self.s3.delete_objects(Bucket=self.bucket, Delete={"Objects": keys})
                n += len(keys)
        return n


class LocalStorage:
    def __init__(self, root: str | os.PathLike) -> None:
        self.root = Path(root)

    def _path(self, key: str) -> Path:
        p = (self.root / key).resolve()
        if self.root.resolve() not in p.parents:
            raise ValueError("key outside storage root")
        return p

    def download(self, key: str, dest: str | os.PathLike) -> None:
        shutil.copyfile(self._path(key), dest)

    def upload(self, src: str | os.PathLike, key: str, content_type: str) -> None:
        p = self._path(key)
        p.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, p)

    def delete_prefix(self, prefix: str) -> int:
        n = 0
        for p in list(self.root.rglob("*")):
            if p.is_file() and str(p.relative_to(self.root)).startswith(prefix):
                p.unlink()
                n += 1
        return n


def default_storage() -> Storage:
    if os.environ.get("R2_BUCKET"):
        return R2Storage()
    return LocalStorage(os.environ.get("KLIP_LOCAL_STORAGE", "./.storage"))
