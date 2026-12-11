"""Deploy the worker on Modal: `modal deploy modal_app.py` (from the worker folder).

- `wake`  : HTTPS endpoint the web app calls after enqueueing (WORKER_WAKE_URL). It checks
            the shared secret and starts a drain in the background.
- `drain` : GPU function that claims and runs jobs until the queue is empty, then exits,
            so the GPU is billed only while there is work.
- `sweep` : every 5 minutes, also drains, in case a wake was missed.

Secrets come from a Modal secret named "klip-melayu" with DATABASE_URL, R2_*,
ANTHROPIC_API_KEY, WORKER_SHARED_SECRET and NEXT_PUBLIC_SITE_URL (see README.md).
"""
import hmac
import os

import modal

app = modal.App("klip-melayu-worker")

models = modal.Volume.from_name("klip-melayu-models", create_if_missing=True)

image = (
    # CUDA 12 + cuDNN 9, what faster-whisper's CTranslate2 needs on GPU
    modal.Image.from_registry("nvidia/cuda:12.6.3-cudnn-runtime-ubuntu24.04", add_python="3.12")
    # Noto: glyphs for translated captions (Chinese, Japanese, Korean, Tamil, Arabic, Thai, Hindi, ...)
    .apt_install("ffmpeg", "fontconfig", "fonts-noto-core", "fonts-noto-cjk")
    .pip_install_from_requirements("requirements.txt")
    .pip_install("faster-whisper==1.2.1", "fastapi[standard]")
    .env({"HF_HOME": "/models/hf", "KLIP_ASR_ENGINE": "faster-whisper", "KLIP_WHISPER_DEVICE": "cuda",
          "KLIP_WHISPER_COMPUTE": "float16"})
    .add_local_dir("fonts", "/root/fonts")
    .add_local_python_source("klip_worker")
)

secrets = [modal.Secret.from_name("klip-melayu")]

with image.imports():
    from fastapi import HTTPException, Request


@app.function(image=image, gpu="L4", secrets=secrets, volumes={"/models": models},
              timeout=3 * 60 * 60, max_containers=4)
def drain() -> int:
    import logging

    from klip_worker.main import drain as run

    logging.basicConfig(level="INFO")
    n = run()
    models.commit()  # keep downloaded model weights for the next container
    return n


@app.function(image=image, secrets=secrets)
@modal.fastapi_endpoint(method="POST")
def wake(request: "Request"):
    expected = "Bearer " + os.environ["WORKER_SHARED_SECRET"]
    if not hmac.compare_digest(request.headers.get("authorization", ""), expected):
        raise HTTPException(status_code=401)
    drain.spawn()
    return {"ok": True}


@app.function(image=image, secrets=secrets, schedule=modal.Cron("*/5 * * * *"))
def sweep() -> None:
    drain.spawn()
