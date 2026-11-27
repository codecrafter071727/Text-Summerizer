from app.config import Settings
from app.summarizer import SummarizationEngine

SAMPLE = (
    "World's largest retailer Walmart today said its USD 16 billion investment in Flipkart "
    "may negatively impact its earnings per share (EPS) by USD 0.25-0.30 in fiscal year 2019, "
    "even though the company expects the deal to accelerate growth in India's booming e-commerce market. "
    "Walmart completed the acquisition of a majority stake in Flipkart earlier this year. "
    "Executives said the investment strengthens Walmart's long-term strategy across grocery and retail. "
    "Analysts noted competitive pressure from Amazon India remains intense. "
    "The company still expects Flipkart to contribute meaningfully over time."
)


def test_summary_is_shorter_and_non_empty():
    engine = SummarizationEngine()
    result = engine.summarize(SAMPLE, max_words=70, max_keywords=8, use_diversity=True)
    assert result.summary
    assert result.summary_word_count <= 70
    assert result.summary_word_count < result.original_word_count
    assert len(result.summary_sentences) >= 1
    assert 1 <= len(result.keywords) <= 8


def test_keywords_avoid_weak_generics():
    engine = SummarizationEngine()
    result = engine.summarize(SAMPLE, max_words=70, max_keywords=8, use_diversity=True)
    weak = {"year", "company", "usd", "today", "future", "deal", "share"}
    singles = {k.lower() for k in result.keywords if " " not in k}
    assert not weak.intersection(singles)
    assert "walmart" in singles or any("walmart" in k for k in result.keywords)


def test_short_sentences_are_kept():
    engine = SummarizationEngine()
    text = "Walmart bought Flipkart. Growth is expected in India."
    result = engine.summarize(text, max_words=40, max_keywords=6)
    assert "Walmart" in result.summary or "Flipkart" in result.summary
    assert result.summary_word_count <= 40


def test_empty_input():
    engine = SummarizationEngine()
    result = engine.summarize("   ")
    assert result.summary == ""
    assert result.keywords == []


def test_word_budget_hard_cap():
    engine = SummarizationEngine()
    result = engine.summarize(SAMPLE, max_words=25, max_keywords=5)
    assert result.summary_word_count <= 25


def test_semantic_similarity_enabled_by_default():
    engine = SummarizationEngine()
    # In this environment the model downloads successfully; this asserts the
    # engine actually turns semantic blending on rather than silently no-op'ing.
    assert engine.semantic_available is True


def test_falls_back_to_tfidf_when_semantic_disabled():
    engine = SummarizationEngine(Settings(use_semantic_similarity=False))
    assert engine.semantic_available is False
    result = engine.summarize(SAMPLE, max_words=70, max_keywords=8, use_diversity=True)
    assert result.summary
    assert result.summary_word_count <= 70


def test_strips_html_markup_from_summary():
    engine = SummarizationEngine()
    text = (
        "<p>Breaking news!</p> The stock market <b>surged</b> today after the Fed "
        "announced a rate cut. Investors cheered the move, with major indices "
        "climbing steadily through the afternoon session."
    )
    result = engine.summarize(text, max_words=40, max_keywords=5)
    assert "<p>" not in result.summary
    assert "<b>" not in result.summary
    assert "surged" in result.summary


def test_degrades_gracefully_when_model_unavailable(monkeypatch):
    from app.summarizer import embeddings

    monkeypatch.setattr(embeddings, "bootstrap_embeddings", lambda _model: False)
    engine = SummarizationEngine()
    assert engine.semantic_available is False
    result = engine.summarize(SAMPLE, max_words=70, max_keywords=8, use_diversity=True)
    assert result.summary
    assert result.summary_word_count <= 70
