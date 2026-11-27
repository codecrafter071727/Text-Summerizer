from pydantic import BaseModel, Field


class SummarizeRequest(BaseModel):
    text: str = Field(..., min_length=1, description="Source document to summarize")
    maxWords: int = Field(100, ge=1, le=2000, description="Maximum summary word budget")
    maxKeywords: int = Field(12, ge=1, le=50, description="Maximum keywords to return")
    useDiversity: bool = Field(True, description="Use MMR-style diverse sentence selection")


class SummarizeResponse(BaseModel):
    summary: str
    summarySentences: list[str]
    keywords: list[str]
    originalWordCount: int
    summaryWordCount: int
    compressionRatio: float


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    engine: str
