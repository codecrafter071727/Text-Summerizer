using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using OpenNLP.Tools.PosTagger;
using OpenNLP.Tools.Tokenize;

namespace TextRank.POSTagger
{
    internal static class WordPOSTagger
    {
        private static readonly object Sync = new object();
        private static readonly EnglishRuleBasedTokenizer Tokenizer = new EnglishRuleBasedTokenizer(false);
        private static readonly HashSet<string> RequiredTags = new HashSet<string> { "NN", "JJ", "NNP", "NNS", "NNPS" };

        private static EnglishMaximumEntropyPosTagger _posTagger;

        private static EnglishMaximumEntropyPosTagger PosTagger
        {
            get
            {
                if (_posTagger != null)
                    return _posTagger;

                lock (Sync)
                {
                    if (_posTagger != null)
                        return _posTagger;

                    var modelDir = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Resources", "Models");
                    var modelPath = Path.Combine(modelDir, "EnglishPOS.nbin");
                    var tagDictPath = Path.Combine(modelDir, "Parser", "tagdict");

                    if (!File.Exists(modelPath))
                        throw new FileNotFoundException("POS tagger model not found.", modelPath);

                    _posTagger = File.Exists(tagDictPath)
                        ? new EnglishMaximumEntropyPosTagger(modelPath, tagDictPath)
                        : new EnglishMaximumEntropyPosTagger(modelPath);

                    return _posTagger;
                }
            }
        }

        public static IList<Tuple<string, string>> GetPosTaggedTokens(string sentence)
        {
            if (string.IsNullOrWhiteSpace(sentence))
                return new List<Tuple<string, string>>();

            var tokens = Tokenizer.Tokenize(sentence);
            if (tokens == null || tokens.Length == 0)
                return new List<Tuple<string, string>>();

            var taggedList = PosTagger.Tag(tokens);
            var tagged = new List<Tuple<string, string>>(tokens.Length);

            for (var i = 0; i < tokens.Length; i++)
                tagged.Add(Tuple.Create(tokens[i], taggedList[i]));

            return tagged.Where(t => RequiredTags.Contains(t.Item2)).ToList();
        }
    }
}
