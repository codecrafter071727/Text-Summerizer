#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

PYTHON_BIN="${PYTHON_BIN:-python3.12}"
PORT="${PORT:-8000}"
WORKERS="${WORKERS:-1}"

if [[ ! -d .venv ]]; then
  "$PYTHON_BIN" -m venv .venv
  .venv/bin/pip install --upgrade pip
  # CPU-only torch first avoids multi-GB CUDA packages on Linux.
  .venv/bin/pip install torch==2.15.0 --extra-index-url https://download.pytorch.org/whl/cpu
  .venv/bin/pip install -r requirements.txt
fi

if [[ ! -f static/index.html ]]; then
  echo "Building frontend into backend/static…"
  (cd ../frontend && npm install && npm run build)
fi

# Production tip: WORKERS=2+ for concurrency (each worker loads NLP once).
exec .venv/bin/uvicorn app.main:app --host 0.0.0.0 --port "$PORT" --workers "$WORKERS"
