from __future__ import annotations

import logging
import time
import uuid
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from . import __version__
from .config import get_settings
from .schemas import HealthResponse, SummarizeRequest, SummarizeResponse
from .summarizer import SummarizationEngine

settings = get_settings()
logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s %(levelname)s %(name)s [%(request_id)s]: %(message)s",
)
logger = logging.getLogger("textsummarizer")


class _RequestIdFilter(logging.Filter):
    def filter(self, record: logging.LogRecord) -> bool:
        if not hasattr(record, "request_id"):
            record.request_id = "-"
        return True


# Attach to handlers (not only the logger) so propagated third-party
# records also get a default request_id and don't break the formatter.
_root = logging.getLogger()
_root.addFilter(_RequestIdFilter())
for _handler in _root.handlers:
    _handler.addFilter(_RequestIdFilter())

engine: SummarizationEngine | None = None
STATIC_DIR = Path(__file__).resolve().parents[1] / "static"

limiter = Limiter(key_func=get_remote_address, default_limits=[])


@asynccontextmanager
async def lifespan(_: FastAPI):
    global engine
    logger.info("Bootstrapping NLP resources…", extra={"request_id": "-"})
    engine = SummarizationEngine(settings)
    logger.info("TextSummarizer ready (v%s)", __version__, extra={"request_id": "-"})
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    docs_url="/api/docs" if settings.enable_docs else None,
    redoc_url="/api/redoc" if settings.enable_docs else None,
    openapi_url="/api/openapi.json" if settings.enable_docs else None,
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Browsers reject credentialed requests against a wildcard origin anyway, but
# some proxies/clients don't enforce that — so we never combine the two here.
# Credentials are only allowed once the deployer names explicit origins.
_wildcard_cors = settings.cors_origins == ["*"]
if _wildcard_cors:
    logger.warning(
        "TS_CORS_ORIGINS is '*' (default) — fine for local/dev, but set explicit "
        "origins in production so credentialed cross-origin requests can be scoped."
    )
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=not _wildcard_cors,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def request_size_guard(request: Request, call_next):
    content_length = request.headers.get("content-length")
    if content_length is not None:
        try:
            too_large = int(content_length) > settings.max_request_bytes
        except ValueError:
            too_large = False
        if too_large:
            return JSONResponse(
                status_code=413,
                content={"error": "Request body too large.", "detail": "Request body too large."},
            )
    return await call_next(request)


@app.middleware("http")
async def production_middleware(request: Request, call_next):
    request_id = request.headers.get("X-Request-Id") or uuid.uuid4().hex[:16]
    request.state.request_id = request_id
    started = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = (time.perf_counter() - started) * 1000
    response.headers["X-Process-Time-Ms"] = f"{elapsed_ms:.1f}"
    response.headers["X-Request-Id"] = request_id
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "no-referrer"
    if request.url.path.startswith("/api/"):
        logger.info(
            "%s %s -> %s (%.1f ms)",
            request.method,
            request.url.path,
            response.status_code,
            elapsed_ms,
            extra={"request_id": request_id},
        )
    return response


@app.exception_handler(HTTPException)
async def http_exception_handler(_: Request, exc: HTTPException):
    detail = exc.detail
    message = detail if isinstance(detail, str) else str(detail)
    return JSONResponse(status_code=exc.status_code, content={"error": message, "detail": message})


@app.get("/api/health", response_model=HealthResponse)
def health() -> HealthResponse:
    ready = engine is not None
    engine_name = "textrank-tfidf-mmr"
    if ready and engine.semantic_available:
        engine_name += "+semantic-embeddings"
    return HealthResponse(
        status="ok" if ready else "starting",
        service=settings.app_name,
        version=settings.app_version,
        engine=engine_name,
    )


@app.get("/api/ready")
def ready() -> dict[str, str | bool]:
    if engine is None:
        raise HTTPException(status_code=503, detail="Summarizer is not ready yet.")
    return {"ready": True, "version": settings.app_version}


@app.post("/api/summarize", response_model=SummarizeResponse)
@limiter.limit(f"{settings.rate_limit_per_minute}/minute")
def summarize(request: Request, body: SummarizeRequest) -> SummarizeResponse:
    request_id = getattr(request.state, "request_id", "-")
    if engine is None:
        raise HTTPException(status_code=503, detail="Summarizer is not ready yet.")

    text = body.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text is required.")
    if len(text) < 20:
        raise HTTPException(status_code=400, detail="Text is too short to summarize.")

    if len(text) > settings.max_text_chars:
        raise HTTPException(
            status_code=400,
            detail=f"Text exceeds the {settings.max_text_chars:,} character limit.",
        )

    try:
        result = engine.summarize(
            text=text,
            max_words=body.maxWords,
            max_keywords=body.maxKeywords,
            use_diversity=body.useDiversity,
        )
    except Exception as exc:  # noqa: BLE001
        logger.exception("Summarization failed", extra={"request_id": request_id})
        raise HTTPException(status_code=500, detail="Summarization failed. Please try again.") from exc

    if not result.summary:
        raise HTTPException(status_code=422, detail="Could not produce a summary from the given text.")

    return SummarizeResponse(
        summary=result.summary,
        summarySentences=result.summary_sentences,
        keywords=result.keywords,
        originalWordCount=result.original_word_count,
        summaryWordCount=result.summary_word_count,
        compressionRatio=round(result.compression_ratio, 4),
    )


if STATIC_DIR.exists() and (STATIC_DIR / "index.html").exists():
    _ASSETS_DIR = STATIC_DIR / "assets"
    if _ASSETS_DIR.is_dir():
        app.mount("/assets", StaticFiles(directory=_ASSETS_DIR), name="frontend-assets")

    _INDEX_HTML = STATIC_DIR / "index.html"

    @app.get("/{full_path:path}", include_in_schema=False)
    def spa_fallback(full_path: str):
        """Serve any other static file as-is, else fall back to index.html.

        The frontend is a client-side-routed SPA (react-router): a direct
        request to e.g. /features has no matching file on disk, and must
        still return index.html so the client router can render that route.

        Paths under /api/ are never part of the SPA and must stay real 404s
        (a JSON error, not an HTML page returned with a misleading 200) — any
        real API route is already matched before this catch-all runs, so
        reaching here means the API path genuinely doesn't exist.
        """
        if full_path == "api" or full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="Not found.")

        candidate = (STATIC_DIR / full_path).resolve()
        if (
            full_path
            and candidate.is_file()
            and STATIC_DIR.resolve() in candidate.parents
        ):
            return FileResponse(candidate)
        return FileResponse(_INDEX_HTML)
