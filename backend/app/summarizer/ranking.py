from __future__ import annotations

import networkx as nx
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from .nlp import (
    content_ngrams,
    count_words,
    is_proper,
    jaccard,
    sentence_informativeness,
    token_set,
    truncate_to_words,
)


def rank_sentences(
    sentences: list[str],
    min_similarity: float = 0.06,
    position_bias: float = 0.12,
    semantic_sim: np.ndarray | None = None,
    semantic_weight: float = 0.55,
) -> dict[str, float]:
    n = len(sentences)
    if n == 1:
        return {sentences[0]: 1.0}

    vectorizer = TfidfVectorizer(
        analyzer=content_ngrams,
        min_df=1,
        sublinear_tf=True,
        norm="l2",
    )
    try:
        matrix = vectorizer.fit_transform(sentences)
    except ValueError:
        return {s: 1.0 / (i + 1) for i, s in enumerate(sentences)}

    if matrix.shape[1] == 0:
        return {s: 1.0 / (i + 1) for i, s in enumerate(sentences)}

    sim = cosine_similarity(matrix)

    # Blend in dense semantic (sentence-embedding) similarity when available:
    # TF-IDF alone misses synonyms/paraphrases, embeddings miss exact lexical
    # overlap (names, numbers) — combining both ranks sentences more accurately
    # than either signal on its own.
    if semantic_sim is not None and semantic_sim.shape == sim.shape:
        w = min(1.0, max(0.0, semantic_weight))
        semantic_scaled = (semantic_sim + 1.0) / 2.0  # cosine [-1,1] -> [0,1]
        sim = (1.0 - w) * sim + w * semantic_scaled

    np.fill_diagonal(sim, 0.0)

    graph = nx.Graph()
    graph.add_nodes_from(range(n))

    upper = np.triu(sim, k=1)
    rows, cols = np.where(upper >= min_similarity)
    for i, j in zip(rows.tolist(), cols.tolist(), strict=False):
        graph.add_edge(i, j, weight=float(sim[i, j]))

    if graph.number_of_edges() == 0:
        for i in range(n):
            for j in np.argsort(sim[i])[::-1][:3]:
                j = int(j)
                if i == j:
                    continue
                score = float(sim[i, j])
                if score > 0:
                    graph.add_edge(i, j, weight=score)

    if graph.number_of_edges() == 0:
        return {s: 1.0 / (i + 1) for i, s in enumerate(sentences)}

    raw_ranks = nx.pagerank(graph, weight="weight", alpha=0.85, tol=1e-6, max_iter=100)

    scored: dict[str, float] = {}
    for idx, sentence in enumerate(sentences):
        base = float(raw_ranks.get(idx, 0.0))
        lead = 1.0 - (idx / max(1, n - 1))
        info = sentence_informativeness(sentence)
        # Entity-ish density: more content tokens => usually more informative.
        density = min(1.0, len(token_set(sentence)) / 12.0)
        scored[sentence] = (
            base
            * (1.0 + position_bias * lead)
            * (0.82 + 0.18 * info)
            * (0.9 + 0.1 * density)
        )
    return scored


def select_sentences(
    sentences: list[str],
    ranks: dict[str, float],
    max_words: int,
    use_diversity: bool = True,
    diversity_lambda: float = 0.72,
) -> list[str]:
    token_cache = {s: token_set(s) for s in sentences}
    word_cache = {s: count_words(s) for s in sentences}
    lam = min(1.0, max(0.0, diversity_lambda))

    # Prefer the strongest sentence. If it alone exceeds the budget, trim it.
    top = max(sentences, key=lambda s: ranks.get(s, 0.0))
    if word_cache[top] > max_words:
        trimmed = truncate_to_words(top, max_words)
        return [trimmed] if trimmed else []

    remaining = set(sentences)
    selected: list[str] = []
    selected_tokens: list[set[str]] = []
    word_count = 0

    while remaining:
        candidates = [s for s in remaining if word_count + word_cache[s] <= max_words]
        if not candidates:
            break

        best = None
        best_score = float("-inf")
        for candidate in candidates:
            relevance = ranks.get(candidate, 0.0)
            score = relevance
            if use_diversity and selected_tokens:
                cand_tokens = token_cache[candidate]
                overlap = max(
                    (jaccard(cand_tokens, existing) for existing in selected_tokens),
                    default=0.0,
                )
                score = lam * relevance - (1.0 - lam) * overlap
            if score > best_score:
                best_score = score
                best = candidate

        if best is None:
            break

        selected.append(best)
        selected_tokens.append(token_cache[best])
        remaining.remove(best)
        word_count += word_cache[best]
        if word_count >= max_words:
            break

    selected_set = set(selected)
    return [s for s in sentences if s in selected_set]


def rank_keywords(
    token_pos_pairs: list[tuple[str, str]],
    window_size: int = 4,
) -> dict[str, float]:
    tokens = [token for token, _ in token_pos_pairs]
    if not tokens:
        return {}
    if len(set(tokens)) == 1:
        return {tokens[0]: 1.0}

    graph = nx.Graph()
    size = max(2, window_size)
    for i, token in enumerate(tokens):
        graph.add_node(token)
        for j in range(i + 1, min(i + size, len(tokens))):
            other = tokens[j]
            if token == other:
                continue
            if graph.has_edge(token, other):
                graph[token][other]["weight"] += 1.0
            else:
                graph.add_edge(token, other, weight=1.0)

    if graph.number_of_edges() == 0:
        unique = list(dict.fromkeys(tokens))
        return {t: 1.0 / (i + 1) for i, t in enumerate(unique)}

    ranks = {node: float(score) for node, score in nx.pagerank(graph, weight="weight").items()}

    proper_counts: dict[str, int] = {}
    total_counts: dict[str, int] = {}
    for token, tag in token_pos_pairs:
        total_counts[token] = total_counts.get(token, 0) + 1
        if is_proper(tag):
            proper_counts[token] = proper_counts.get(token, 0) + 1

    for token, score in list(ranks.items()):
        proper_ratio = proper_counts.get(token, 0) / max(1, total_counts.get(token, 1))
        freq_boost = min(0.2, 0.03 * total_counts.get(token, 1))
        ranks[token] = score * (1.0 + 0.3 * proper_ratio + freq_boost)

    return ranks


def build_keyword_phrases(
    sentence_streams: list[list[tuple[str | None, str | None]]],
    ranked_keywords: list[str],
    ranks: dict[str, float],
    limit: int,
) -> list[str]:
    """Build keyphrases only from adjacent candidate tokens within a sentence."""
    top = ranked_keywords[: max(limit, 8)]
    keyword_set = set(top)

    scored: list[tuple[float, str]] = []
    seen: set[str] = set()

    for stream in sentence_streams:
        i = 0
        while i < len(stream):
            token, _tag = stream[i]
            if token is None or token not in keyword_set:
                i += 1
                continue
            chunk = [token]
            j = i + 1
            while (
                j < len(stream)
                and stream[j][0] is not None
                and stream[j][0] in keyword_set
                and len(chunk) < 3
            ):
                chunk.append(stream[j][0])  # type: ignore[arg-type]
                j += 1
            phrase = " ".join(chunk)
            key = phrase.lower()
            if key not in seen:
                seen.add(key)
                score = sum(ranks.get(tok, 0.0) for tok in chunk)
                if len(chunk) > 1:
                    score *= 1.3
                scored.append((score, phrase))
            i = j

    scored.sort(key=lambda item: item[0], reverse=True)
    phrases = [phrase for _, phrase in scored]

    covered: set[str] = set()
    filtered: list[str] = []
    for phrase in phrases:
        parts = phrase.split()
        if len(parts) == 1 and parts[0] in covered:
            continue
        filtered.append(phrase)
        if len(parts) > 1:
            covered.update(parts)
        if len(filtered) >= limit:
            break
    return filtered
