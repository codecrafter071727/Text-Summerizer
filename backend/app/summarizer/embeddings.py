from __future__ import annotations

import logging
import threading
from functools import lru_cache

import numpy as np

logger = logging.getLogger(__name__)

_lock = threading.Lock()
_load_failed = False


@lru_cache(maxsize=4)
def _load_model(model_name: str):
    """Load and cache a SentenceTransformer model by name.

    Import is deferred so the (optional, heavy) dependency is only paid for
    when semantic similarity is actually enabled, and so the whole service
    keeps working if the package or model is unavailable (e.g. no network
    access on first boot).
    """
    from sentence_transformers import SentenceTransformer

    return SentenceTransformer(model_name)


def bootstrap_embeddings(model_name: str) -> bool:
    """Warm up the embedding model once at process startup.

    Returns True if the model is ready to use, False if semantic similarity
    should be skipped for this process (degrades gracefully to TF-IDF only).
    """
    global _load_failed
    with _lock:
        if _load_failed:
            return False
        try:
            model = _load_model(model_name)
            model.encode(["warm up"], show_progress_bar=False)
            return True
        except Exception:  # noqa: BLE001
            logger.warning(
                "Semantic embedding model unavailable (%s); falling back to TF-IDF-only ranking.",
                model_name,
                exc_info=True,
            )
            _load_failed = True
            return False


def embeddings_ready() -> bool:
    return not _load_failed


def encode(texts: list[str], model_name: str) -> np.ndarray | None:
    """Encode a batch of texts to normalized embedding vectors, or None on failure."""
    global _load_failed
    if _load_failed or not texts:
        return None
    try:
        model = _load_model(model_name)
        vectors = model.encode(
            texts,
            show_progress_bar=False,
            convert_to_numpy=True,
            normalize_embeddings=True,
        )
        return np.asarray(vectors, dtype=np.float32)
    except Exception:  # noqa: BLE001
        logger.warning("Embedding encode failed; disabling semantic similarity for this process.", exc_info=True)
        _load_failed = True
        return None


def semantic_similarity_matrix(sentences: list[str], model_name: str) -> np.ndarray | None:
    """Pairwise cosine similarity matrix for sentence embeddings, or None if unavailable."""
    vectors = encode(sentences, model_name)
    if vectors is None:
        return None
    sim = vectors @ vectors.T
    np.clip(sim, -1.0, 1.0, out=sim)
    return sim


def centroid_similarity(document_text: str, phrases: list[str], model_name: str) -> dict[str, float] | None:
    """Cosine similarity of each phrase embedding to the whole document's embedding."""
    if not phrases:
        return None
    vectors = encode([document_text, *phrases], model_name)
    if vectors is None:
        return None
    doc_vec, phrase_vecs = vectors[0], vectors[1:]
    sims = phrase_vecs @ doc_vec
    return {phrase: float(score) for phrase, score in zip(phrases, sims, strict=False)}
