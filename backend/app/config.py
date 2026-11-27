from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "TextSummarizer"
    app_version: str = "2.3.0"
    max_text_chars: int = 100_000
    max_sentences: int = 180
    default_max_words: int = 100
    default_max_keywords: int = 12
    min_sentence_similarity: float = 0.06
    diversity_lambda: float = 0.72
    keyword_window_size: int = 4
    position_bias: float = 0.12
    cors_origins: list[str] = ["*"]
    log_level: str = "INFO"
    enable_docs: bool = True
    max_request_bytes: int = 2_000_000

    # Semantic (sentence-embedding) accuracy boost. Degrades gracefully to
    # pure TF-IDF/TextRank if the model can't be loaded (e.g. offline).
    use_semantic_similarity: bool = True
    embedding_model_name: str = "sentence-transformers/all-MiniLM-L6-v2"
    semantic_weight: float = 0.55
    keyword_semantic_weight: float = 0.35

    # Request throughput guardrails.
    rate_limit_per_minute: int = 60

    model_config = SettingsConfigDict(env_prefix="TS_", env_file=".env", extra="ignore")


@lru_cache
def get_settings() -> Settings:
    return Settings()
