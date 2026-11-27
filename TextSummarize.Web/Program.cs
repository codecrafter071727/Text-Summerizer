using System.ComponentModel.DataAnnotations;
using TextRank;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyHeader().AllowAnyMethod().AllowAnyOrigin());
});

builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
});

var app = builder.Build();

app.UseCors();
app.UseDefaultFiles();
app.UseStaticFiles();

app.MapGet("/api/health", () => Results.Ok(new
{
    status = "ok",
    service = "TextSummarizer",
    version = "1.0.0"
}));

app.MapPost("/api/summarize", (SummarizeRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.Text))
    {
        return Results.BadRequest(new { error = "Text is required." });
    }

    if (request.Text.Length > 100_000)
    {
        return Results.BadRequest(new { error = "Text exceeds the 100,000 character limit." });
    }

    var maxWords = request.MaxWords is > 0 and <= 2000 ? request.MaxWords.Value : 100;
    var maxKeywords = request.MaxKeywords is > 0 and <= 50 ? request.MaxKeywords.Value : 12;

    try
    {
        var result = TextSummarizer.Summarize(request.Text, new SummarizationOptions
        {
            MaxWords = maxWords,
            MaxKeywords = maxKeywords,
            UseDiversity = request.UseDiversity ?? true
        });

        return Results.Ok(new SummarizeResponse(
            result.Summary,
            result.SummarySentences.ToList(),
            result.Keywords.ToList(),
            result.OriginalWordCount,
            result.SummaryWordCount,
            Math.Round(result.CompressionRatio, 4)
        ));
    }
    catch (Exception ex)
    {
        return Results.Problem(
            detail: ex.Message,
            title: "Summarization failed",
            statusCode: StatusCodes.Status500InternalServerError);
    }
});

app.MapFallbackToFile("index.html");

app.Run();

internal sealed record SummarizeRequest(
    [property: Required] string Text,
    int? MaxWords = 100,
    int? MaxKeywords = 12,
    bool? UseDiversity = true);

internal sealed record SummarizeResponse(
    string Summary,
    IReadOnlyList<string> SummarySentences,
    IReadOnlyList<string> Keywords,
    int OriginalWordCount,
    int SummaryWordCount,
    double CompressionRatio);
