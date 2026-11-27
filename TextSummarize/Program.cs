using System;
using Serilog;
using TextRank;

namespace TextSummarize
{
    class Program
    {
        static int Main(string[] args)
        {
            Log.Logger = new LoggerConfiguration()
                .WriteTo.File("log.txt", rollingInterval: RollingInterval.Day)
                .WriteTo.Console()
                .CreateLogger();

            try
            {
                var text = GetInputText(args);
                if (string.IsNullOrWhiteSpace(text))
                {
                    Log.Error("No input text provided.");
                    return 1;
                }

                var maxWords = 100;
                if (args.Length > 0 && int.TryParse(args[0], out var parsed) && parsed > 0)
                    maxWords = parsed;

                var result = TextSummarizer.Summarize(text, new SummarizationOptions
                {
                    MaxWords = maxWords,
                    UseDiversity = true,
                    MaxKeywords = 12
                });

                Log.Information("Original words : {OriginalWords}", result.OriginalWordCount);
                Log.Information("Summary words  : {SummaryWords}", result.SummaryWordCount);
                Log.Information("Compression    : {Compression:P1}", result.CompressionRatio);
                Log.Information("Summary:");
                Log.Information("{Summary}", result.Summary);
                Log.Information("Keywords: {Keywords}", string.Join(", ", result.Keywords));

                if (!Console.IsInputRedirected)
                    Console.ReadLine();

                return 0;
            }
            catch (Exception ex)
            {
                Log.Fatal(ex, "Summarization failed");
                return 1;
            }
            finally
            {
                Log.CloseAndFlush();
            }
        }

        private static string GetInputText(string[] args)
        {
            // Optional: pass a file path as second argument.
            if (args.Length > 1 && System.IO.File.Exists(args[1]))
                return System.IO.File.ReadAllText(args[1]);

            return SampleArticle;
        }

        private const string SampleArticle =
            @"World's largest retailer Walmart today said its USD 16 billion investment in Flipkart may negatively impact its earnings per share (EPS) by USD 0.25-0.30 in fiscal year 2019, even though it remains ""excited about what the future holds"" in the fast growing Indian e-commerce space. ""The company's investment in Flipkart... is expected to negatively impact fiscal year 2019 EPS by approximately USD 0.25 to USD 0.30 if the transaction closes at the end of the second quarter,"" Walmart said in its earnings statement.
The US-based company has reported better-than-expected revenue numbers in the first quarter with total revenue growing 4.4 per cent to USD 122.7 billion. Its online sales grew 33 per cent in the said quarter and expects it to grow about 40 per cent for the full year.
Walmart's net sales from international business grew 11.7 per cent to USD 30.3 billion in the said quarter. The diluted EPS stood at USD 0.72, while the adjusted EPS was at USD 1.14, the statement added.
The statement also noted the steps taken by the company during the quarter to reposition its portfolio of businesses. These include Walmart's investment in Flipkart, combining Sainsbury and Asda in the UK and divestment of banking operations in Walmart Canada and Walmart Chile.
On the deal with Flipkart in India, Walmart President and CEO Doug McMillon said e-commerce in India is growing rapidly and it expects the segment to grow at four times the rate of overall retail.
""Flipkart is already capturing a large portion of this growth and is well-positioned to accelerate into the future. So, this is an investment in a large, fast-growing country, with an innovative business positioned in the growth area of e-commerce... We're excited about what the future holds,"" he added.
After months of discussions, Walmart had announced the mega deal to pick up 77 per cent stake in Flipkart Group holding company that is registered in Singapore. The transaction is subject to statutory approvals, including that of Competition Commission of India (CCI).
The deal, which valued the Bengaluru-based company at USD 20.8 billion, is believed to be part of Walmart's strategy to strengthen presence in the Indian market and also compete head-on with global rival, Amazon.
Amazon is also a rival to Flipkart and the two are locked in an intense battle for leadership in the booming Indian e-commerce market that is forecast to touch USD 200 billion in the next few years.";
    }
}
