# syntax=docker/dockerfile:1

# ---- builder ---------------------------------------------------------------
FROM python:3.12-slim AS builder

WORKDIR /build

ENV PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

COPY requirements.txt .

# CPU-only torch first (avoids pulling multi-GB CUDA packages on Linux),
# then the rest of the requirements.
RUN pip install --extra-index-url https://download.pytorch.org/whl/cpu \
      torch==2.15.0 \
    && pip install -r requirements.txt

# Pre-fetch NLTK corpora and the sentence-embedding model at build time so the
# running container never needs outbound network access (faster, more
# reliable, and works in network-locked production environments).
ENV NLTK_DATA=/opt/nltk_data \
    HF_HOME=/opt/hf_home
RUN mkdir -p "$NLTK_DATA" "$HF_HOME" \
    && python -c "import nltk; nltk.download('punkt', download_dir='$NLTK_DATA'); nltk.download('punkt_tab', download_dir='$NLTK_DATA'); nltk.download('averaged_perceptron_tagger', download_dir='$NLTK_DATA'); nltk.download('averaged_perceptron_tagger_eng', download_dir='$NLTK_DATA'); nltk.download('stopwords', download_dir='$NLTK_DATA')" \
    && python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')"

# ---- runtime ----------------------------------------------------------------
FROM python:3.12-slim AS runtime

RUN groupadd --system app && useradd --system --gid app --home /app app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    NLTK_DATA=/opt/nltk_data \
    HF_HOME=/opt/hf_home \
    HF_HUB_OFFLINE=1

# Same base image/tag in both stages, so site-packages and binary paths line
# up exactly — no venv or PATH juggling needed.
COPY --from=builder /usr/local/lib/python3.12/site-packages /usr/local/lib/python3.12/site-packages
COPY --from=builder /usr/local/bin/ /usr/local/bin/
COPY --from=builder /opt/nltk_data /opt/nltk_data
COPY --from=builder /opt/hf_home /opt/hf_home

WORKDIR /app
COPY app ./app
COPY static ./static

RUN chown -R app:app /app /opt/nltk_data /opt/hf_home
USER app

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=3)" || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
