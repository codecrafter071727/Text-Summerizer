import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'

export default function About() {
  return (
    <div className="landing">
      <Seo
        title="About"
        description="Why TextSummarizer is built as an extractive, locally-run summarization engine instead of a cloud LLM wrapper."
        path="/about"
      />
      <SiteHeader />

      <section className="page-hero">
        <div className="landing-section-inner landing-section-inner--narrow">
          <p className="page-kicker">About</p>
          <h1>A summarizer that shows its work.</h1>
          <p className="page-lede">
            Most "AI summarizers" are a thin wrapper around a general-purpose chatbot: your text
            goes to a third-party API, and you get back a paragraph the model decided to write.
            That paragraph can be fluent and still get details wrong.
          </p>
        </div>
      </section>

      <section className="feature-section">
        <div className="landing-section-inner landing-section-inner--narrow prose">
          <h2>Extractive by design</h2>
          <p>
            TextSummarizer takes the opposite approach: it ranks the sentences and phrases
            already in your document — using TF-IDF, graph-based TextRank/PageRank centrality,
            and sentence embeddings for semantic similarity — and selects the strongest,
            least-redundant ones. Nothing is rewritten or invented. Every sentence in the output
            exists verbatim in your input, so you can trust it as a faithful compression rather
            than a retelling.
          </p>

          <h2>Local, not a cloud LLM</h2>
          <p>
            The ranking and embedding models run on our own infrastructure as part of this
            service — your document is never forwarded to a third-party AI provider's API to
            generate the summary.
          </p>

          <h2>Built in the open about its limits</h2>
          <p>
            The <Link to="/faq">FAQ</Link> and <Link to="/features">Features</Link> pages say
            plainly what this does and doesn't do well: it's tuned for English, it occasionally
            produces an awkward keyword phrase on long multi-topic text, and it has a request
            size limit. We'd rather you know that upfront than discover it mid-task.
          </p>
        </div>
      </section>

      <section className="feature-section">
        <div className="landing-section-inner">
          <div className="landing-why-cta">
            <p>See it on your own document.</p>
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
