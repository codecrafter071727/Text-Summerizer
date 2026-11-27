using System;
using System.Collections.Generic;
using System.Linq;
using PageRank.Graph;

namespace TextRank.Helpers
{
    internal sealed class GraphUtil
    {
        private GraphUtil()
        {
        }

        public static GraphUtil GraphInstance { get; } = new GraphUtil();

        /// <summary>
        /// Builds a sentence similarity graph using TextRank content overlap.
        /// </summary>
        public UnDirectedGraph<string> BuildSentenceGraph(IList<string> sentences, double minSimilarity)
        {
            var graph = new UnDirectedGraph<string>();
            if (sentences == null || sentences.Count < 2)
                return graph;

            var linked = new HashSet<string>(StringComparer.Ordinal);

            for (var i = 0; i < sentences.Count; i++)
            {
                for (var j = i + 1; j < sentences.Count; j++)
                {
                    var similarity = TextSimilarity.SentenceSimilarity(sentences[i], sentences[j]);
                    if (similarity < minSimilarity)
                        continue;

                    graph.AddEdge(sentences[i], sentences[j], similarity);
                    linked.Add(sentences[i]);
                    linked.Add(sentences[j]);
                }
            }

            // Attach isolated sentences to their most similar peer so every sentence can be ranked.
            foreach (var sentence in sentences)
            {
                if (linked.Contains(sentence))
                    continue;

                string bestPeer = null;
                var bestScore = double.NegativeInfinity;

                foreach (var other in sentences)
                {
                    if (ReferenceEquals(sentence, other) || string.Equals(sentence, other, StringComparison.Ordinal))
                        continue;

                    var score = TextSimilarity.SentenceSimilarity(sentence, other);
                    if (score > bestScore)
                    {
                        bestScore = score;
                        bestPeer = other;
                    }
                }

                if (bestPeer != null)
                {
                    graph.AddEdge(sentence, bestPeer, Math.Max(bestScore, 0.01));
                    linked.Add(sentence);
                    linked.Add(bestPeer);
                }
            }

            if (graph.IsEmpty)
            {
                for (var i = 0; i < sentences.Count - 1; i++)
                    graph.AddEdge(sentences[i], sentences[i + 1], 0.01);
            }

            return graph;
        }

        /// <summary>
        /// Builds a keyword co-occurrence graph over a sliding window (classic TextRank).
        /// </summary>
        public UnDirectedGraph<string> BuildKeywordGraph(IList<string> orderedTokens, int windowSize)
        {
            var graph = new UnDirectedGraph<string>();
            if (orderedTokens == null || orderedTokens.Count == 0)
                return graph;

            windowSize = Math.Max(2, windowSize);
            var distinct = orderedTokens
                .Where(t => !string.IsNullOrWhiteSpace(t))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();

            if (distinct.Count == 1)
                return graph;

            for (var i = 0; i < orderedTokens.Count; i++)
            {
                var left = orderedTokens[i];
                if (string.IsNullOrWhiteSpace(left))
                    continue;

                var end = Math.Min(orderedTokens.Count, i + windowSize);
                for (var j = i + 1; j < end; j++)
                {
                    var right = orderedTokens[j];
                    if (string.IsNullOrWhiteSpace(right))
                        continue;
                    if (string.Equals(left, right, StringComparison.OrdinalIgnoreCase))
                        continue;

                    graph.AddEdge(left, right, 1.0);
                }
            }

            if (graph.IsEmpty && distinct.Count >= 2)
            {
                for (var i = 0; i < distinct.Count - 1; i++)
                    graph.AddEdge(distinct[i], distinct[i + 1], 0.01);
            }

            return graph;
        }
    }
}
