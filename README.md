# TextSummarizer

Extractive text summarization and keyword extraction based on the TextRank algorithm [1],
with three ways to use it:

- **A production web app** — a Python/FastAPI backend (hybrid TF-IDF + TextRank/PageRank +
  sentence-embedding ranking) behind a full React site. This is the recommended way to run
  the project today.
- **A .NET library** (`TextRank`) — the original C# implementation, usable as a CLI or
  embedded in your own .NET app.
- **A minimal .NET web host** (`TextSummarize.Web`) — the same C# library exposed over HTTP,
  as an alternative to the Python backend.

Summaries are **extractive**: the output is built entirely from sentences that already exist
in your input text, ranked and selected by relevance, diversity, and semantic similarity —
nothing is rewritten or invented, and no text is sent to a third-party LLM API.

## Repository layout

```
backend/              Python/FastAPI summarization service (recommended)
frontend/             React site: marketing pages + the summarizer app
TextRank/             Core C# TextRank/PageRank library + TextSummarizer.Summarize() API
TextRank.Tests/       xunit tests for the TextRank library
TextSummarize/        C# console app wrapping TextRank
TextSummarize.Web/    Minimal ASP.NET Core API wrapping TextRank
PageRank/             Generic PageRank graph-ranking implementation used by TextRank
```

## Quick start: the web app (Python + React)

This is the actively developed, production-hardened path — see
[`backend/README.md`](backend/README.md) for full details (configuration, Docker, production
checklist).

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install torch==2.15.0 --extra-index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt
./run.sh
```

This builds the frontend into `backend/static` on first run and serves everything from
`http://localhost:8000`. API docs are at `http://localhost:8000/api/docs`.

To work on the frontend with hot reload instead:

```bash
cd frontend
npm install
npm run dev
```

See [`frontend/README.md`](frontend/README.md) for the site's page structure.

### How the engine ranks text

- **TF-IDF** sentence similarity catches exact lexical/entity overlap.
- **Sentence embeddings** are blended in to also catch paraphrases and synonyms that pure
  keyword overlap misses (degrades gracefully to TF-IDF-only if the embedding model can't
  load, e.g. offline).
- **PageRank/TextRank** centrality scores sentences over that similarity graph.
- **MMR (Maximal Marginal Relevance)** selection avoids picking several sentences that all
  say the same thing.
- **POS-aware keyword extraction** pulls out representative phrases, re-ranked by relevance
  to the whole document (KeyBERT-style).

## Quick start: the .NET library

Requires the [.NET SDK](https://dotnet.microsoft.com/download).

```bash
dotnet build TextSummarize.sln
dotnet test TextRank.Tests
```

Summarize text from the console app (first argument is the max word count, second is an
optional path to a text file — without it, a built-in sample article is used):

```bash
dotnet run --project TextSummarize -- 100 article.txt
```

Or call the library directly:

```csharp
using TextRank;

var result = TextSummarizer.Summarize(text, new SummarizationOptions
{
    MaxWords = 100,
});

Console.WriteLine(result.Summary);
Console.WriteLine(string.Join(", ", result.Keywords));
```

Or run the ASP.NET Core host, which exposes the same library over HTTP:

```bash
dotnet run --project TextSummarize.Web
```

## Testing

```bash
# Python backend
cd backend && source .venv/bin/activate && pytest -q

# .NET library
dotnet test TextRank.Tests

# Frontend
cd frontend && npm run build && npx oxlint
```

## References

[1] R. Mihalcea, P. Tarau. *TextRank: Bringing Order into Text*. Proceedings of the 2004
Conference on Empirical Methods in Natural Language Processing, 2004.
[[PDF](https://web.eecs.umich.edu/~mihalcea/papers/mihalcea.emnlp04.pdf)]

## License

MIT — see [LICENSE](LICENSE).
