# TextSummarizer Python Backend

Production FastAPI service for high-accuracy extractive summarization.

## Engine

A hybrid statistical + semantic pipeline — each layer compensates for the
other's blind spot (lexical overlap vs. meaning):

- TF-IDF unigram/bigram sentence similarity (exact term/entity/number overlap)
- Sentence embeddings (`sentence-transformers/all-MiniLM-L6-v2`), blended into
  the similarity graph so paraphrases/synonyms are recognized, not just exact
  words — **degrades gracefully to TF-IDF-only if the model can't load**
  (e.g. no network at boot), so the service never goes down over it
- NetworkX PageRank centrality over the blended similarity graph
- Lead + informativeness re-ranking
- MMR diversity selection (avoids redundant sentences in the summary)
- POS-aware keyword/keyphrase extraction via TextRank co-occurrence
- Keyphrase re-ranking by embedding similarity to the whole document
  (KeyBERT-style), so keywords reflect what the document is actually about,
  not just locally frequent words
- Request timing, request-ID tracing, rate limiting, structured error
  responses

Typical latency on sample articles: **~50–200 ms** after warm-up (embedding
inference is the dominant cost; pure TF-IDF fallback is ~5–15 ms).

Current release: **v2.3.0**

## Setup

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
# CPU-only torch first avoids multi-GB CUDA packages on Linux:
pip install torch==2.15.0 --extra-index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt
```

On first run the service downloads the embedding model and NLTK corpora
(a few hundred MB, one-time). For production, bake them into the image
instead — see **Docker** below.

## Run

```bash
./run.sh
# or with more workers:
WORKERS=2 ./run.sh
```

Open http://localhost:8000  
API docs: http://localhost:8000/api/docs

## Docker (recommended for production)

The image pre-downloads the embedding model and NLTK data at **build time**
and runs fully offline (`HF_HUB_OFFLINE=1`), as a non-root user, with a
health check:

```bash
docker build -t textsummarizer-backend .
docker run -p 8000:8000 --env-file .env textsummarizer-backend
```

## Configuration

All settings are environment variables with a `TS_` prefix — see
[`.env.example`](.env.example). Notable ones:

| Variable | Default | Purpose |
|---|---|---|
| `TS_USE_SEMANTIC_SIMILARITY` | `true` | Toggle the embedding boost off entirely |
| `TS_EMBEDDING_MODEL_NAME` | `sentence-transformers/all-MiniLM-L6-v2` | Swap for a different sentence-embedding model |
| `TS_SEMANTIC_WEIGHT` | `0.55` | Blend weight: TF-IDF vs. embedding similarity for sentence ranking |
| `TS_KEYWORD_SEMANTIC_WEIGHT` | `0.35` | Blend weight for keyphrase re-ranking |
| `TS_RATE_LIMIT_PER_MINUTE` | `60` | Per-client-IP rate limit on `/api/summarize` |
| `TS_ENABLE_DOCS` | `true` | Set `false` to disable `/api/docs`, `/api/redoc`, `/api/openapi.json` in production |
| `TS_MAX_REQUEST_BYTES` | `2000000` | Rejects oversized request bodies with 413 before they're parsed |
| `TS_CORS_ORIGINS` | `["*"]` | Set explicit origins in production — credentials are only allowed once you do (see below) |

## Production checklist — what's covered, what's an infra decision

**Covered in the app itself:**
- Hybrid TF-IDF + semantic-embedding accuracy, with automatic fallback (above)
- Input validation (length bounds, empty/whitespace, 422 on malformed JSON)
- Oversized-body rejection (413) via `TS_MAX_REQUEST_BYTES`, checked before the
  body is parsed
- CORS is safe by default: wildcard origin and credentialed requests are never
  combined (the app logs a warning and disables credentials while
  `TS_CORS_ORIGINS` is still `*`)
- Per-IP rate limiting on the expensive endpoint
- Structured error responses, request-ID tracing in logs and response headers
- Non-root Docker user, offline model/data bundled at build time, container
  health check
- 15 automated tests: engine-level (ranking, keywords, semantic fallback) and
  API-level (TestClient against real endpoints, including the 413 path)

**Still a deployment decision, not an app bug — set these up for your environment:**
- **TLS termination** — this service speaks plain HTTP; put it behind a
  reverse proxy / load balancer (nginx, Caddy, cloud LB) that terminates TLS
- **Reverse-proxy body-size limit** — `TS_MAX_REQUEST_BYTES` catches requests
  that send a `Content-Length` header; a client that omits it and streams
  chunked data bypasses this app-level check. Set `client_max_body_size`
  (nginx) or your LB's equivalent as the real backstop
- **Memory sizing** — the embedding model pushes each worker's RSS to
  **~500MB at idle** (measured on this image) before any request. Size
  containers for `workers × ~600MB` plus headroom, not the few-MB footprint of
  the old TF-IDF-only engine
- **Distributed rate limiting** — the built-in limiter is in-memory per
  process. With multiple workers or replicas, the *effective* global limit is
  `workers/replicas × TS_RATE_LIMIT_PER_MINUTE`, not the configured value. For
  a true shared limit across instances, back `slowapi` with Redis
- **Log aggregation / metrics** — logs are structured text to stdout with a
  request ID; wire that into whatever your platform already uses (CloudWatch,
  Datadog, ELK). No Prometheus endpoint is included — add
  `prometheus-fastapi-instrumentator` if your stack expects `/metrics`
- **Secrets/auth** — there's no API key or auth layer; this assumes the
  service sits behind your own gateway/auth if it shouldn't be publicly
  callable

## Tests

```bash
source .venv/bin/activate
pip install pytest httpx
pytest -q
```

## API

`POST /api/summarize`

```json
{
  "text": "Your document…",
  "maxWords": 100,
  "maxKeywords": 12,
  "useDiversity": true
}
```

`GET /api/health` reports which engine is active, e.g.
`"textrank-tfidf-mmr+semantic-embeddings"` vs. the TF-IDF-only fallback name,
so you can confirm in production whether the accuracy boost is live.
