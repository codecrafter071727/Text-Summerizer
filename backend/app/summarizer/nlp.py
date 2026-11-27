from __future__ import annotations

import logging
import re
from functools import lru_cache

import nltk
from nltk import pos_tag, word_tokenize
from nltk.corpus import stopwords
from nltk.tokenize import sent_tokenize

logger = logging.getLogger(__name__)

_WORD_RE = re.compile(r"[A-Za-z][A-Za-z'-]+")
_CONTENT_POS = {"NN", "NNS", "NNP", "NNPS", "JJ", "JJR", "JJS"}
_PROPER_POS = {"NNP", "NNPS"}

# Weak/generic tokens that reduce keyword quality.
_GENERIC_KEYWORDS = frozenset(
    {
        "year",
        "years",
        "today",
        "company",
        "companies",
        "percent",
        "percentage",
        "number",
        "numbers",
        "time",
        "times",
        "people",
        "person",
        "thing",
        "things",
        "way",
        "ways",
        "part",
        "parts",
        "day",
        "days",
        "week",
        "weeks",
        "month",
        "months",
        "report",
        "reports",
        "statement",
        "statements",
        "according",
        "also",
        "said",
        "say",
        "says",
        "usd",
        "u.s",
        "us",
        "cent",
        "cents",
        "future",
        "deal",
        "share",
        "shares",
        "area",
        "areas",
        "portion",
        "portions",
        "presence",
        "segment",
        "segments",
        "rate",
        "rates",
        "country",
        "countries",
        "mr",
        "mrs",
        "ms",
    }
)


def _ensure_nltk_data() -> None:
    resources = {
        "tokenizers/punkt": "punkt",
        "tokenizers/punkt_tab": "punkt_tab",
        "taggers/averaged_perceptron_tagger": "averaged_perceptron_tagger",
        "taggers/averaged_perceptron_tagger_eng": "averaged_perceptron_tagger_eng",
        "corpora/stopwords": "stopwords",
    }
    for path, name in resources.items():
        try:
            nltk.data.find(path)
        except LookupError:
            logger.info("Downloading NLTK resource: %s", name)
            nltk.download(name, quiet=True)


@lru_cache(maxsize=1)
def bootstrap_nlp() -> bool:
    _ensure_nltk_data()
    _ = get_stopwords()
    _ = sent_tokenize("Warm up. Second sentence.")
    _ = pos_tag(word_tokenize("Warm up models for production."))
    return True


@lru_cache(maxsize=1)
def get_stopwords() -> frozenset[str]:
    return frozenset(stopwords.words("english")) | _GENERIC_KEYWORDS


_TAG_RE = re.compile(r"<[^>]+>")
_ENTITY_RE = re.compile(r"&(amp|lt|gt|quot|#39|nbsp);")
_ENTITY_MAP = {"amp": "&", "lt": "<", "gt": ">", "quot": '"', "#39": "'", "nbsp": " "}


def strip_markup(text: str) -> str:
    """Strip HTML/XML tags and decode common entities before summarizing.

    Source text pasted from web pages often carries markup; leaving it in
    would surface raw tags like `<p>`/`<b>` inside the extracted summary.
    """
    if not text or "<" not in text and "&" not in text:
        return text
    without_tags = _TAG_RE.sub(" ", text)
    decoded = _ENTITY_RE.sub(lambda m: _ENTITY_MAP[m.group(1)], without_tags)
    return re.sub(r"[ \t]+", " ", decoded).strip()


def count_words(text: str) -> int:
    if not text or not text.strip():
        return 0
    return len(text.split())


def truncate_to_words(text: str, max_words: int) -> str:
    words = text.split()
    if max_words <= 0 or len(words) <= max_words:
        return text.strip()
    clipped = " ".join(words[:max_words]).rstrip(" ,;:")
    if not clipped.endswith((".", "!", "?", '"', "'")):
        clipped += "..."
    return clipped


def split_sentences(text: str, max_sentences: int | None = None) -> list[str]:
    raw = sent_tokenize(text.strip())
    sentences: list[str] = []
    seen: set[str] = set()
    for sentence in raw:
        cleaned = re.sub(r"\s+", " ", sentence).strip()
        if len(cleaned) < 8:
            continue
        words = count_words(cleaned)
        if words < 3:
            continue
        key = cleaned.lower()
        if key in seen:
            continue
        seen.add(key)
        sentences.append(cleaned)
        if max_sentences and len(sentences) >= max_sentences:
            break
    return sentences


def normalize_token(token: str) -> str:
    return re.sub(r"[^a-z0-9'-]", "", token.lower()).strip("-'")


def content_tokens(text: str) -> list[str]:
    stops = get_stopwords()
    tokens: list[str] = []
    for match in _WORD_RE.finditer(text):
        token = normalize_token(match.group(0))
        if len(token) > 2 and token not in stops:
            tokens.append(token)
    return tokens


def content_ngrams(text: str) -> list[str]:
    """Unigrams + bigrams for stronger TF-IDF sentence similarity."""
    tokens = content_tokens(text)
    if not tokens:
        return []
    features = list(tokens)
    features.extend(f"{left}_{right}" for left, right in zip(tokens, tokens[1:], strict=False))
    return features


def token_set(text: str) -> set[str]:
    return set(content_tokens(text))


def jaccard(a: set[str], b: set[str]) -> float:
    if not a or not b:
        return 0.0
    inter = len(a & b)
    union = len(a | b)
    return inter / union if union else 0.0


def sentence_informativeness(text: str) -> float:
    """Soft preference for medium-length informative sentences."""
    words = count_words(text)
    if words <= 0:
        return 0.0
    ideal = 22.0
    return max(0.35, 1.0 - abs(words - ideal) / 40.0)


def candidate_keyword_stream(text: str) -> list[tuple[str | None, str | None]]:
    """
    Stream of (token, pos) for keyphrase building.
    Non-candidates are (None, None) so stopwords/punctuation break adjacency.
    """
    stops = get_stopwords()
    tagged = pos_tag(word_tokenize(text))
    stream: list[tuple[str | None, str | None]] = []
    for word, tag in tagged:
        token = normalize_token(word)
        if tag in _CONTENT_POS and len(token) > 2 and token not in stops:
            stream.append((token, tag))
        else:
            stream.append((None, None))
    return stream


def is_proper(tag: str | None) -> bool:
    return bool(tag and tag in _PROPER_POS)
