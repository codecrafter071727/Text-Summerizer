using System;
using System.Linq;
using TextRank;
using Xunit;

namespace TextRank.Tests
{
    public class SummarizerTests
    {
        private const string Article =
            @"World's largest retailer Walmart today said its USD 16 billion investment in Flipkart may negatively impact its earnings per share (EPS) by USD 0.25-0.30 in fiscal year 2019, even though it remains excited about what the future holds in the fast growing Indian e-commerce space. The company's investment in Flipkart is expected to negatively impact fiscal year 2019 EPS by approximately USD 0.25 to USD 0.30 if the transaction closes at the end of the second quarter, Walmart said in its earnings statement.
The US-based company has reported better-than-expected revenue numbers in the first quarter with total revenue growing 4.4 per cent to USD 122.7 billion. Its online sales grew 33 per cent in the said quarter and expects it to grow about 40 per cent for the full year.
Walmart's net sales from international business grew 11.7 per cent to USD 30.3 billion in the said quarter. The diluted EPS stood at USD 0.72, while the adjusted EPS was at USD 1.14, the statement added.
On the deal with Flipkart in India, Walmart President and CEO Doug McMillon said e-commerce in India is growing rapidly and it expects the segment to grow at four times the rate of overall retail.
After months of discussions, Walmart had announced the mega deal to pick up 77 per cent stake in Flipkart Group holding company that is registered in Singapore.
The deal, which valued the Bengaluru-based company at USD 20.8 billion, is believed to be part of Walmart's strategy to strengthen presence in the Indian market and also compete head-on with global rival, Amazon.
Amazon is also a rival to Flipkart and the two are locked in an intense battle for leadership in the booming Indian e-commerce market that is forecast to touch USD 200 billion in the next few years.";

        [Fact]
        public void Summarize_EmptyInput_ReturnsEmptyResult()
        {
            var result = TextSummarizer.Summarize("   ");

            Assert.Equal(string.Empty, result.Summary);
            Assert.Empty(result.Keywords);
            Assert.Equal(0, result.OriginalWordCount);
        }

        [Fact]
        public void Summarize_LongArticle_CompressesAndKeepsKeywords()
        {
            var result = TextSummarizer.Summarize(Article, new SummarizationOptions { MaxWords = 80 });

            Assert.False(string.IsNullOrWhiteSpace(result.Summary));
            Assert.True(result.SummaryWordCount <= 80 || result.SummarySentences.Count == 1);
            Assert.True(result.SummaryWordCount < result.OriginalWordCount);
            Assert.DoesNotContain("<br/>", result.Summary);
            Assert.NotEmpty(result.Keywords);
            Assert.Contains(result.Keywords, k => k.IndexOf("flipkart", StringComparison.OrdinalIgnoreCase) >= 0
                                                  || k.IndexOf("walmart", StringComparison.OrdinalIgnoreCase) >= 0
                                                  || k.IndexOf("amazon", StringComparison.OrdinalIgnoreCase) >= 0);
        }

        [Fact]
        public void Summarize_ShortText_KeepsAllMeaningfulSentences()
        {
            var text = "Artificial intelligence is transforming healthcare. Hospitals use AI to diagnose diseases faster. Patients benefit from earlier treatment. Researchers continue improving medical algorithms.";

            var result = TextSummarizer.Summarize(text, new SummarizationOptions { MaxWords = 100, UseDiversity = false });

            Assert.Equal(4, result.SummarySentences.Count);
            Assert.Contains("Patients benefit from earlier treatment.", result.Summary);
        }

        [Fact]
        public void KeyPhrases_Extension_StillWorks()
        {
            var tuple = Article.KeyPhrases(60);

            Assert.False(string.IsNullOrWhiteSpace(tuple.Item1));
            Assert.NotNull(tuple.Item2);
            Assert.NotEmpty(tuple.Item2);
        }
    }
}
