import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'

const FAQS = [
  {
    q: 'Is this an AI chatbot, like ChatGPT?',
    a: 'No. TextSummarizer is extractive — it selects and ranks the most important sentences already in your document, using TF-IDF, TextRank/PageRank, and sentence embeddings for semantic similarity. It never rewrites or invents sentences, so every line in the summary is traceable back to your source text.',
  },
  {
    q: 'Is my text stored or used to train anything?',
    a: 'No. Your text is processed in memory to produce a summary and sent back in the response. Server logs record request timing and status codes, not document content, and nothing is written to a database.',
  },
  {
    q: 'What does it cost?',
    a: 'Nothing. There is no account, no payment, and no usage tier — open the app and paste text.',
  },
  {
    q: "What's the maximum length it can summarize?",
    a: 'Up to 100,000 characters per request (roughly a long report or a short book chapter). Longer documents should be split into sections.',
  },
  {
    q: 'What file types can I upload?',
    a: 'Plain text and Markdown files (.txt, .md, .markdown). You can also just paste text directly, or drag a file onto the input panel.',
  },
  {
    q: 'Does it work on non-English text?',
    a: "The underlying sentence and keyword models are tuned for English. Other languages may still produce a result, since the ranking math is language-agnostic, but sentence splitting and keyword quality are only validated for English today.",
  },
  {
    q: 'Why did my keywords include an odd phrase?',
    a: 'Keyword extraction ranks candidate phrases by co-occurrence and relevance to the whole document. On long, multi-topic text it can occasionally chain two unrelated-but-adjacent words into one phrase. The summary sentences themselves are unaffected.',
  },
  {
    q: 'Is there a rate limit?',
    a: "Yes — a per-IP request limit on the summarize endpoint keeps the service responsive for everyone. You'll see a clear error message if you hit it; normal interactive use shouldn't come close.",
  },
  {
    q: 'Can I use this from my own app?',
    a: 'Yes. The same engine is exposed as a documented REST API at /api/docs, so you can call it directly instead of scraping the web UI.',
  },
]

export default function Faq() {
  return (
    <div className="landing">
      <Seo
        title="FAQ"
        description="Answers about accuracy, privacy, file types, limits, and pricing for TextSummarizer's extractive summarization engine."
        path="/faq"
      />
      <SiteHeader />

      <section className="page-hero">
        <div className="landing-section-inner">
          <p className="page-kicker">FAQ</p>
          <h1>Questions, answered plainly.</h1>
          <p className="page-lede">No marketing hand-waving — if we're not sure, we say so.</p>
        </div>
      </section>

      <section className="feature-section">
        <div className="landing-section-inner landing-section-inner--narrow">
          <div className="faq-list">
            {FAQS.map((item) => (
              <details key={item.q} className="faq-item">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>

          <div className="landing-why-cta">
            <p>Still have a question?</p>
            <Link className="landing-cta" to="/contact">
              Contact us
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
