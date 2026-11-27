using System;
using System.Collections.Generic;

namespace TextRank
{
    /// <summary>
    /// Result of extractive summarization and keyword extraction.
    /// </summary>
    public sealed class SummarizationResult
    {
        public SummarizationResult(
            string summary,
            IReadOnlyList<string> summarySentences,
            IReadOnlyList<string> keywords,
            int originalWordCount,
            int summaryWordCount)
        {
            Summary = summary ?? string.Empty;
            SummarySentences = summarySentences ?? Array.Empty<string>();
            Keywords = keywords ?? Array.Empty<string>();
            OriginalWordCount = originalWordCount;
            SummaryWordCount = summaryWordCount;
        }

        public string Summary { get; }

        public IReadOnlyList<string> SummarySentences { get; }

        public IReadOnlyList<string> Keywords { get; }

        public int OriginalWordCount { get; }

        public int SummaryWordCount { get; }

        public double CompressionRatio =>
            OriginalWordCount == 0 ? 0 : (double)SummaryWordCount / OriginalWordCount;
    }
}
