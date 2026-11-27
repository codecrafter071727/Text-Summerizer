import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'

const FEATURES = [
  {
    title: 'Hybrid accuracy engine',
    body:
      'TF-IDF and PageRank-based TextRank find sentences with strong lexical overlap; sentence embeddings are blended in to also catch paraphrases and synonyms that pure keyword matching misses.',
  },
  {
    title: 'Diverse sentence selection',
    body:
      'An MMR (maximal marginal relevance) pass avoids picking several sentences that all say the same thing, so a short summary still covers more of the document.',
  },
  {
    title: 'Keyword & keyphrase extraction',
    body:
      'POS-aware TextRank pulls out the phrases that define the document, re-ranked by how well each one represents the whole text — not just how often it repeats.',
  },
  {
    title: 'Length presets or exact control',
    body:
      'Pick Short, Medium, or Long, or dial in an exact word budget. The summary is hard-capped at your limit, never a surprise paragraph longer than you asked for.',
  },
  {
    title: 'Paste, type, or drop a file',
    body:
      'Paste text directly, or drag-and-drop a .txt or .md file onto the input panel. There is no account or upload queue — it is summarized the moment you ask.',
  },
  {
    title: 'Copy and export in one click',
    body:
      'Copy just the summary, just the keywords, or a formatted report with stats — or download it as a .txt file to keep.',
  },
  {
    title: 'No markup leaking into results',
    body:
      'Text pasted from a webpage often carries stray HTML. It is stripped before summarizing, so your result reads cleanly.',
  },
  {
    title: 'Built for integration',
    body:
      'A documented REST API (/api/docs) backs the app, so teams can call the same summarization endpoint from their own tools.',
  },
]

export default function Features() {
  return (
    <div className="landing">
      <Seo
        title="Features"
        description="Hybrid TF-IDF + semantic-embedding summarization, keyword extraction, length presets, file upload, and export — see everything TextSummarizer does."
        path="/features"
      />
      <SiteHeader />

      <section className="page-hero">
        <div className="landing-section-inner">
          <p className="page-kicker">Features</p>
          <h1>Everything the summarizer does, in plain terms.</h1>
          <p className="page-lede">
            No feature here requires an account, a credit card, or sending your document to a
            third-party LLM API.
          </p>
        </div>
      </section>

      <section className="feature-section">
        <div className="landing-section-inner">
          <div className="feature-grid">
            {FEATURES.map((feature) => (
              <article key={feature.title} className="feature-card">
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            ))}
          </div>

          <div className="landing-why-cta">
            <p>See it on your own text.</p>
            <Link className="landing-cta" to="/app">
              Open summarizer
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
