using System;
using System.Collections.Generic;
using System.Linq;

namespace TextRank.Helpers
{
    internal class ExtractUtil
    {
        public static ExtractUtil instance { get; } = new ExtractUtil();

        private ExtractUtil()
        {
        }

        public IList<string> JoinAdjacentWords(IList<string> wordList, IList<string> keywordsList)
        {
            if (wordList == null || keywordsList == null || wordList.Count == 0 || keywordsList.Count == 0)
                return new List<string>();

            if (wordList.Count == keywordsList.Count)
                return keywordsList.ToList();

            var keywordSet = new HashSet<string>(keywordsList, StringComparer.OrdinalIgnoreCase);
            var modifiedPhrases = new List<string>();
            var dealtWith = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

            for (int i = 0, j = 1; j < wordList.Count; i++, j++)
            {
                var firstWord = wordList[i];
                var secondWord = wordList[j];

                if (keywordSet.Contains(firstWord) && keywordSet.Contains(secondWord))
                {
                    modifiedPhrases.Add($"{firstWord} {secondWord}");
                    dealtWith.AddMultipleElements(firstWord, secondWord);
                }
                else
                {
                    if (keywordSet.Contains(firstWord) && !dealtWith.Contains(firstWord))
                        modifiedPhrases.Add(firstWord);

                    if (j == wordList.Count - 1 && keywordSet.Contains(secondWord) && !dealtWith.Contains(secondWord))
                        modifiedPhrases.Add(secondWord);
                }
            }

            return modifiedPhrases
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();
        }

        public IList<string> GetNormalizedUniqueWordList(IList<Tuple<string, string>> keywords)
        {
            return keywords
                .Select(x => TextSimilarity.NormalizeToken(x.Item1))
                .Where(x => !string.IsNullOrWhiteSpace(x))
                .Distinct(StringComparer.OrdinalIgnoreCase)
                .ToList();
        }
    }
}
