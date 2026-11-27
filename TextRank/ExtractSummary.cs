using System;
using System.Collections.Generic;
using System.Linq;
using PageRank.Rank;
using TextRank.Helpers;
using TextRank.POSTagger;

namespace TextRank
{
    internal sealed class ExtractSummary
    {
        public static ExtractSummary Extract { get; } = new ExtractSummary();

        public IReadOnlyList<string> ExtractSummarySentences(string paragraph, SummarizationOptions options)
        {
            options = options ?? SummarizationOptions.Default;

            if (string.IsNullOrWhiteSpace(paragraph))
                return Array.Empty<string>();

            var maxWords = Math.Max(1, options.MaxWords);
            var sentences = SentencePOSTagger.GetTaggedSentences(paragraph)
                .Select(s => s?.Trim())
                .Where(s => !string.IsNullOrWhiteSpace(s))
                .Distinct(StringComparer.Ordinal)
                .ToList();

            if (sentences.Count == 0)
                return Array.Empty<string>();

            if (sentences.Count == 1)
                return new[] { sentences[0] };

            var ranks = RankSentences(sentences, options.MinSentenceSimilarity);
            return SelectSentences(sentences, ranks, maxWords, options);
        }

        public string ExtractParagraphSummary(string paragraph, int wordLength = 100)
        {
            var options = new SummarizationOptions { MaxWords = wordLength };
            var sentences = ExtractSummarySentences(paragraph, options);
            return string.Join(" ", sentences);
        }

        private static Dictionary<string, double> RankSentences(IList<string> sentences, double minSimilarity)
        {
            var graph = GraphUtil.GraphInstance.BuildSentenceGraph(sentences, minSimilarity);
            var ranked = new PageRank<string>().Rank(graph);

            if (ranked != null && ranked.Count > 0)
                return ranked;

            return sentences
                .Select((sentence, index) => new { sentence, score = 1.0 / (index + 1) })
                .ToDictionary(x => x.sentence, x => x.score);
        }

        private static IReadOnlyList<string> SelectSentences(
            IList<string> originalOrder,
            Dictionary<string, double> ranks,
            int maxWords,
            SummarizationOptions options)
        {
            var remaining = new HashSet<string>(originalOrder, StringComparer.Ordinal);
            var selected = new List<string>();
            var selectedTokens = new List<HashSet<string>>();
            var wordCount = 0;
            var lambda = Clamp(options.DiversityLambda, 0, 1);

            while (remaining.Count > 0)
            {
                var candidates = remaining
                    .Where(s => selected.Count == 0 || wordCount + TextSimilarity.CountWords(s) <= maxWords)
                    .ToList();

                if (candidates.Count == 0)
                    break;

                string best = null;
                var bestScore = double.NegativeInfinity;

                foreach (var candidate in candidates)
                {
                    var relevance = ranks.TryGetValue(candidate, out var rank) ? rank : 0;
                    var score = relevance;

                    if (options.UseDiversity && selectedTokens.Count > 0)
                    {
                        var candidateTokens = TextSimilarity.TokenSet(candidate);
                        var maxOverlap = selectedTokens.Max(existing => TextSimilarity.Jaccard(candidateTokens, existing));
                        score = lambda * relevance - (1 - lambda) * maxOverlap;
                    }

                    if (score > bestScore)
                    {
                        bestScore = score;
                        best = candidate;
                    }
                }

                if (best == null)
                    break;

                selected.Add(best);
                selectedTokens.Add(TextSimilarity.TokenSet(best));
                remaining.Remove(best);
                wordCount += TextSimilarity.CountWords(best);

                if (wordCount >= maxWords)
                    break;
            }

            return originalOrder.Where(selected.Contains).ToList();
        }

        private static double Clamp(double value, double min, double max)
        {
            if (value < min) return min;
            if (value > max) return max;
            return value;
        }
    }
}
