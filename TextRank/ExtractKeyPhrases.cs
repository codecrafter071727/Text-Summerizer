using System;
using System.Collections.Generic;
using System.Linq;

namespace TextRank
{
    public static class ExtractKeyPhrases
    {
        /// <summary>
        /// Backward-compatible helper. Item1 is the summary text; Item2 is the keyword list.
        /// Prefer <see cref="TextSummarizer.Summarize"/> for new code.
        /// </summary>
        public static Tuple<string, List<string>> KeyPhrases(this string sentence, int wordLength = 100)
        {
            var result = TextSummarizer.Summarize(sentence, new SummarizationOptions { MaxWords = wordLength });
            return Tuple.Create(result.Summary, result.Keywords.ToList());
        }
    }
}
