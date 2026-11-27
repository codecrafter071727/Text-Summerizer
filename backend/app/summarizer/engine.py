from __future__ import annotations

import logging
import time
from dataclasses import dataclass

from ..config import Settings, get_settings
from . import embeddings
from .nlp import (
    bootstrap_nlp,
    candidate_keyword_stream,
    count_words,
    split_sentences,
    strip_markup,
    truncate_to_words,
)
from .ranking import build_keyword_phrases, rank_keywords, rank_sentences, select_sentences

logger = logging.getLogger(__name__)


@dataclass(frozen=True)
class SummarizationResult:
    summary: str
    summary_sentences: list[str]
    keywords: list[str]
    original_word_count: int
    summary_word_count: int

    @property
    def compression_ratio(self) -> float:
        if self.original_word_count == 0:
            return 0.0
        return self.summary_word_count / self.original_word_count


class SummarizationEngine:
    """Production summarizer: TF-IDF + sentence-embedding TextRank/PageRank + MMR."""

    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        bootstrap_nlp()
        self.semantic_available = (
            self.settings.use_semantic_similarity
            and embeddings.bootstrap_embeddings(self.settings.embedding_model_name)
        )
        if self.settings.use_semantic_similarity and not self.semantic_available:
            logger.warning(
                "Semantic similarity requested but unavailable; using TF-IDF/TextRank only."
            )

    def summarize(
        self,
        text: str,
        max_words: int | None = None,
        max_keywords: int | None = None,
        use_diversity: bool = True,
    ) -> SummarizationResult:
        started = time.perf_counter()
        cleaned = strip_markup((text or "").strip())
        if not cleaned:
            return SummarizationResult("", [], [], 0, 0)

        max_words = max(1, max_words or self.settings.default_max_words)
        max_keywords = max(1, max_keywords or self.settings.default_max_keywords)
        original_word_count = count_words(cleaned)

        sentences = split_sentences(cleaned, max_sentences=self.settings.max_sentences)
        if not sentences:
            summary = truncate_to_words(cleaned, max_words)
            return SummarizationResult(
                summary=summary,
                summary_sentences=[summary] if summary else [],
                keywords=self._extract_keywords(cleaned, max_keywords),
                original_word_count=original_word_count,
                summary_word_count=count_words(summary),
            )

        if len(sentences) == 1:
            summary_sentences = [truncate_to_words(sentences[0], max_words)]
        else:
            semantic_sim = None
            if self.semantic_available:
                semantic_sim = embeddings.semantic_similarity_matrix(
                    sentences, self.settings.embedding_model_name
                )
                if semantic_sim is None:
                    self.semantic_available = False
            ranks = rank_sentences(
                sentences,
                min_similarity=self.settings.min_sentence_similarity,
                position_bias=self.settings.position_bias,
                semantic_sim=semantic_sim,
                semantic_weight=self.settings.semantic_weight,
            )
            summary_sentences = select_sentences(
                sentences=sentences,
                ranks=ranks,
                max_words=max_words,
                use_diversity=use_diversity,
                diversity_lambda=self.settings.diversity_lambda,
            )
            if not summary_sentences:
                summary_sentences = [truncate_to_words(sentences[0], max_words)]

        summary = " ".join(summary_sentences)
        # Final hard guarantee on word budget.
        if count_words(summary) > max_words:
            summary = truncate_to_words(summary, max_words)
            summary_sentences = [summary]

        keywords = self._extract_keywords(cleaned, max_keywords)
        elapsed_ms = (time.perf_counter() - started) * 1000
        logger.info(
            "summarize done words=%s->%s sentences=%s keywords=%s elapsed_ms=%.1f",
            original_word_count,
            count_words(summary),
            len(summary_sentences),
            len(keywords),
            elapsed_ms,
        )

        return SummarizationResult(
            summary=summary,
            summary_sentences=summary_sentences,
            keywords=keywords,
            original_word_count=original_word_count,
            summary_word_count=count_words(summary),
        )

    def _extract_keywords(self, text: str, max_keywords: int) -> list[str]:
        sentences = split_sentences(text, max_sentences=self.settings.max_sentences) or [text]
        sentence_streams = [candidate_keyword_stream(sentence) for sentence in sentences]
        pairs = [
            (token, tag)
            for stream in sentence_streams
            for token, tag in stream
            if token is not None and tag is not None
        ]
        if not pairs:
            return []

        unique = list(dict.fromkeys(token for token, _ in pairs))
        if len(unique) == 1:
            return unique[:max_keywords]

        ranks = rank_keywords(pairs, self.settings.keyword_window_size)
        take = max(1, min(max_keywords * 2, len(ranks)))
        top = [
            token
            for token, _ in sorted(ranks.items(), key=lambda item: item[1], reverse=True)[:take]
        ]
        phrase_limit = max(max_keywords, max_keywords * 2)
        phrases = build_keyword_phrases(sentence_streams, top, ranks, phrase_limit)
        if not phrases:
            return top[:max_keywords]

        if self.semantic_available:
            reranked = self._semantic_rerank_phrases(text, phrases, ranks)
            if reranked is not None:
                return reranked[:max_keywords]

        return phrases[:max_keywords]

    def _semantic_rerank_phrases(
        self, text: str, phrases: list[str], ranks: dict[str, float]
    ) -> list[str] | None:
        """Re-rank candidate keyphrases by relevance to the whole document.

        TextRank co-occurrence alone rewards locally-connected words; blending
        in each phrase's embedding similarity to the full document (a
        KeyBERT-style signal) favors phrases that actually summarize what the
        text is about.
        """
        sims = embeddings.centroid_similarity(text, phrases, self.settings.embedding_model_name)
        if sims is None:
            self.semantic_available = False
            return None

        textrank_scores = {
            phrase: sum(ranks.get(tok, 0.0) for tok in phrase.split()) for phrase in phrases
        }
        max_tr = max(textrank_scores.values(), default=0.0) or 1.0
        max_sem = max(sims.values(), default=0.0) or 1.0
        w = min(1.0, max(0.0, self.settings.keyword_semantic_weight))

        blended = {
            phrase: (1.0 - w) * (textrank_scores[phrase] / max_tr) + w * (sims[phrase] / max_sem)
            for phrase in phrases
        }
        return sorted(phrases, key=lambda phrase: blended[phrase], reverse=True)
