using System;
using System.Linq;
using TextRank.Helpers;

namespace TextRank
{
    /// <summary>
    /// Production entry point for extractive TextRank summarization and keyword extraction.
    /// </summary>
    public static class TextSummarizer
    {
        public static SummarizationResult Summarize(string text, SummarizationOptions options = null)
        {
            options = options ?? SummarizationOptions.Default;

            if (string.IsNullOrWhiteSpace(text))
            {
                return new SummarizationResult(
                    summary: string.Empty,
                    summarySentences: Array.Empty<string>(),
                    keywords: Array.Empty<string>(),
                    originalWordCount: 0,
                    summaryWordCount: 0);
            }

            var originalWordCount = TextSimilarity.CountWords(text);
            var summarySentences = ExtractSummary.Extract.ExtractSummarySentences(text, options);
            var keywords = ExtractKeyword.Extract.GetKeyWordsList(text, options);
            var summary = string.Join(" ", summarySentences);
            var summaryWordCount = TextSimilarity.CountWords(summary);

            return new SummarizationResult(
                summary,
                summarySentences.ToList(),
                keywords,
                originalWordCount,
                summaryWordCount);
        }

        public static string SummarizeToText(string text, int maxWords = 100)
        {
            return Summarize(text, new SummarizationOptions { MaxWords = maxWords }).Summary;
        }
    }
}
