using System;
using System.IO;
using OpenNLP.Tools.SentenceDetect;

namespace TextRank.POSTagger
{
    internal static class SentencePOSTagger
    {
        private static readonly object Sync = new object();
        private static EnglishMaximumEntropySentenceDetector _detector;

        private static EnglishMaximumEntropySentenceDetector Detector
        {
            get
            {
                if (_detector != null)
                    return _detector;

                lock (Sync)
                {
                    if (_detector != null)
                        return _detector;

                    var modelPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Resources", "Models", "EnglishSD.nbin");
                    if (!File.Exists(modelPath))
                        throw new FileNotFoundException("Sentence detection model not found.", modelPath);

                    _detector = new EnglishMaximumEntropySentenceDetector(modelPath);
                    return _detector;
                }
            }
        }

        public static string[] GetTaggedSentences(string paragraph)
        {
            if (string.IsNullOrWhiteSpace(paragraph))
                return Array.Empty<string>();

            return Detector.SentenceDetect(paragraph.Trim());
        }
    }
}
