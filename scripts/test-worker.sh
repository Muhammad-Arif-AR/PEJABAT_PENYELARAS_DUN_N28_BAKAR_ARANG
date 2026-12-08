#!/usr/bin/env bash
# Run the media worker's tests. Needs Python 3.12+, FFmpeg with libass, Postgres 15+ binaries.
set -euo pipefail
cd "$(dirname "$0")/../worker"
if [ ! -x .venv/bin/python ]; then
  python3 -m venv .venv
  .venv/bin/pip install -q -r requirements-dev.txt
fi
exec .venv/bin/python -m pytest -q "$@"
