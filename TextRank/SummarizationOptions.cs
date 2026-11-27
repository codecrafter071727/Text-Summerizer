namespace TextRank
{
    /// <summary>
    /// Configuration for extractive TextRank summarization and keyword extraction.
    /// </summary>
    public sealed class SummarizationOptions
    {
        /// <summary>Maximum number of words allowed in the summary.</summary>
        public int MaxWords { get; set; } = 100;

        /// <summary>Minimum sentence similarity required to create a graph edge (0–1).</summary>
        public double MinSentenceSimilarity { get; set; } = 0.08;

        /// <summary>
        /// When true, selects sentences with Maximal Marginal Relevance style diversity
        /// to reduce near-duplicate content in the summary.
        /// </summary>
        public bool UseDiversity { get; set; } = true;

        /// <summary>Balance between relevance (1.0) and diversity (0.0) during selection.</summary>
        public double DiversityLambda { get; set; } = 0.7;

        /// <summary>Maximum number of keywords / key phrases to return.</summary>
        public int MaxKeywords { get; set; } = 12;

        /// <summary>Co-occurrence window size used when building the keyword graph.</summary>
        public int KeywordWindowSize { get; set; } = 4;

        public static SummarizationOptions Default => new SummarizationOptions();
    }
}
