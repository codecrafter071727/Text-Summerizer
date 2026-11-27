using System;
using System.Collections.Generic;
using System.Linq;
using PageRank.Rank;
using TextRank.Helpers;
using TextRank.POSTagger;

namespace TextRank
{
    internal sealed class ExtractKeyword
    {
        public static ExtractKeyword Extract { get; } = new ExtractKeyword();

        public List<string> GetKeyWordsList(string text, SummarizationOptions options = null)
        {
            options = options ?? SummarizationOptions.Default;

            if (string.IsNullOrWhiteSpace(text))
                return new List<string>();

            var taggedList = WordPOSTagger.GetPosTaggedTokens(text);
            if (taggedList == null || taggedList.Count == 0)
                return new List<string>();

            var orderedTokens = taggedList
                .Select(t => TextSimilarity.NormalizeToken(t.Item1))
                .Where(t => !string.IsNullOrWhiteSpace(t) && t.Length > 1)
                .ToList();

            if (orderedTokens.Count == 0)
                return new List<string>();

            var uniqueOrdered = orderedTokens
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();

            if (uniqueOrdered.Count == 1)
                return new List<string> { uniqueOrdered[0] };

            var graph = GraphUtil.GraphInstance.BuildKeywordGraph(orderedTokens, options.KeywordWindowSize);
            var rankedDictionary = new PageRank<string>().Rank(graph);

            List<string> keywords;
            if (rankedDictionary == null || rankedDictionary.Count == 0)
            {
                keywords = uniqueOrdered.Take(Math.Max(1, options.MaxKeywords)).ToList();
            }
            else
            {
                var takeCount = Math.Max(1, Math.Min(options.MaxKeywords, Math.Max(1, rankedDictionary.Count / 3)));
                keywords = rankedDictionary
                    .OrderByDescending(p => p.Value)
                    .Take(takeCount)
                    .Select(p => p.Key)
                    .ToList();
            }

            var joined = ExtractUtil.instance.JoinAdjacentWords(uniqueOrdered, keywords);
            if (joined == null || joined.Count == 0)
                return keywords.Take(options.MaxKeywords).ToList();

            return joined.Take(options.MaxKeywords).ToList();
        }
    }
}
