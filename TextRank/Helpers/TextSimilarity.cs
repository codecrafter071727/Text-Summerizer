using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;

namespace TextRank.Helpers
{
    internal static class TextSimilarity
    {
        private static readonly Regex TokenRegex = new Regex(@"[A-Za-z0-9]+(?:'[A-Za-z]+)?", RegexOptions.Compiled);

        private static readonly HashSet<string> StopWords = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
        {
            "a", "an", "the", "and", "or", "but", "if", "then", "else", "when", "at", "by", "for",
            "with", "about", "against", "between", "into", "through", "during", "before", "after",
            "above", "below", "to", "from", "up", "down", "in", "out", "on", "off", "over", "under",
            "again", "further", "once", "here", "there", "all", "any", "both", "each", "few", "more",
            "most", "other", "some", "such", "no", "nor", "not", "only", "own", "same", "so", "than",
            "too", "very", "can", "will", "just", "don", "should", "now", "is", "am", "are", "was",
            "were", "be", "been", "being", "have", "has", "had", "do", "does", "did", "of", "as",
            "its", "it", "this", "that", "these", "those", "i", "you", "he", "she", "we", "they",
            "me", "him", "her", "us", "them", "my", "your", "his", "our", "their", "what", "which",
            "who", "whom", "whose", "where", "why", "how", "also", "said", "says", "may", "would",
            "could", "shall", "might", "must", "per", "via", "etc"
        };

        public static IList<string> Tokenize(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return Array.Empty<string>();

            return TokenRegex.Matches(text)
                .Cast<Match>()
                .Select(m => m.Value.ToLowerInvariant())
                .Where(t => t.Length > 1 && !StopWords.Contains(t))
                .ToList();
        }

        public static HashSet<string> TokenSet(string text)
        {
            return new HashSet<string>(Tokenize(text), StringComparer.OrdinalIgnoreCase);
        }

        public static int CountWords(string text)
        {
            if (string.IsNullOrWhiteSpace(text))
                return 0;

            return text.Split((char[])null, StringSplitOptions.RemoveEmptyEntries).Length;
        }

        /// <summary>
        /// Content overlap similarity from the TextRank paper:
        /// sim(Si, Sj) = |intersection| / (log(|Si|) + log(|Sj|))
        /// Normalized to roughly 0–1 for thresholding.
        /// </summary>
        public static double SentenceSimilarity(string sentenceA, string sentenceB)
        {
            var tokensA = Tokenize(sentenceA);
            var tokensB = Tokenize(sentenceB);

            if (tokensA.Count == 0 || tokensB.Count == 0)
                return 0;

            var setA = new HashSet<string>(tokensA, StringComparer.OrdinalIgnoreCase);
            var setB = new HashSet<string>(tokensB, StringComparer.OrdinalIgnoreCase);

            var intersection = setA.Count(t => setB.Contains(t));
            if (intersection == 0)
                return 0;

            var denom = Math.Log(setA.Count) + Math.Log(setB.Count);
            if (denom <= 0)
                return 0;

            // Paper score can exceed 1; clamp for practical thresholds.
            return Math.Min(1.0, intersection / denom);
        }

        public static double Jaccard(IEnumerable<string> a, IEnumerable<string> b)
        {
            var setA = new HashSet<string>(a, StringComparer.OrdinalIgnoreCase);
            var setB = new HashSet<string>(b, StringComparer.OrdinalIgnoreCase);
            if (setA.Count == 0 && setB.Count == 0)
                return 0;

            var intersection = setA.Count(x => setB.Contains(x));
            var union = setA.Count;
            foreach (var item in setB)
                setA.Add(item);
            union = setA.Count;

            return union == 0 ? 0 : (double)intersection / union;
        }

        public static string NormalizeToken(string token)
        {
            if (string.IsNullOrWhiteSpace(token))
                return string.Empty;

            return token.Trim().Trim('.', ',', ';', ':', '!', '?', '"', '\'', '(', ')', '[', ']', '{', '}').ToLowerInvariant();
        }
    }
}
