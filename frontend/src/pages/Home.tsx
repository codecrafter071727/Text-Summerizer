import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'

export default function Home() {
  return (
    <div className="landing">
      <Seo
        title="TextSummarizer — distill long documents into a precise brief"
        description="Turn long documents into a precise summary and the keywords that matter. Hybrid TF-IDF + semantic-embedding extraction that runs locally — no cloud LLM, no data retention."
        path="/"
      />
      <SiteHeader />

      <section className="landing-hero" id="top" aria-label="Introduction">
        <div className="landing-copy">
          <p className="landing-brand">TextSummarizer</p>
          <h1 className="landing-headline">Distill the signal.</h1>
          <p className="landing-support">
            Turn long documents into a precise brief and the keywords that matter — a hybrid
            TF-IDF + semantic-embedding engine that runs locally, not a cloud LLM.
          </p>
          <div className="landing-cta-row">
            <Link className="landing-cta" to="/app">
              Get started — it's free
            </Link>
            <a className="landing-link" href="#how">
              How it works
            </a>
          </div>
        </div>

        <div className="landing-visual" aria-hidden="true">
          <div className="preview">
            <div className="preview-top">
              <div>
                <div className="preview-label">Input</div>
                <p className="preview-meta">405 words</p>
              </div>
              <div className="preview-body">
                <p>
                  World&apos;s largest retailer Walmart today said its USD 16 billion
                  investment in Flipkart may negatively impact its earnings per share
                  by USD 0.25–0.30 in fiscal year 2019, even as it expects the deal to
                  accelerate growth in India&apos;s e-commerce market.
                </p>
              </div>
            </div>

            <div className="preview-bottom">
              <div>
                <div className="preview-label">Summary</div>
                <p className="preview-meta">98 of 405 words · 24% kept</p>
              </div>
              <div className="preview-metrics">
                <div>
                  <span>Original</span>
                  <strong>405</strong>
                </div>
                <div>
                  <span>Summary</span>
                  <strong>98</strong>
                </div>
                <div>
                  <span>Kept</span>
                  <strong>24%</strong>
                </div>
              </div>
              <p className="preview-summary">
                Walmart said its Flipkart investment may lower EPS by USD 0.25–0.30
                in FY2019, while accelerating growth in India&apos;s e-commerce market.
              </p>
              <div className="preview-keywords">
                <span>Walmart</span>
                <span>Flipkart</span>
                <span>EPS</span>
                <span>India</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-how" id="how">
        <div className="landing-section-inner">
          <div className="landing-section-head">
            <h2>How it works</h2>
            <p>Three steps from raw text to a clean extractive summary.</p>
          </div>

          <ol className="landing-steps">
            <li>
              <span className="step-num">01</span>
              <strong>Paste</strong>
              <span>Drop in an article, report, transcript, or notes.</span>
            </li>
            <li>
              <span className="step-num">02</span>
              <strong>Rank</strong>
              <span>TF-IDF and sentence embeddings score every sentence and phrase by importance.</span>
            </li>
            <li>
              <span className="step-num">03</span>
              <strong>Brief</strong>
              <span>Get a compressed summary, keywords, and the selected source lines.</span>
            </li>
          </ol>
        </div>
      </section>

      <section className="landing-why" id="why">
        <div className="landing-section-inner">
          <div className="landing-section-head">
            <h2>Why TextSummarizer</h2>
            <p>Clear summaries without sending your documents to a cloud LLM.</p>
          </div>

          <div className="why-grid">
            <article>
              <h3>Extractive, not generative</h3>
              <p>Keeps the important original sentences instead of rewriting them, so nothing is invented.</p>
            </article>
            <article>
              <h3>Semantic accuracy boost</h3>
              <p>Sentence embeddings catch paraphrases that plain keyword overlap misses.</p>
            </article>
            <article>
              <h3>Runs locally</h3>
              <p>TextRank and the embedding model run on our own servers — no third-party LLM API call.</p>
            </article>
          </div>

          <div className="landing-why-cta">
            <p>Ready to try it?</p>
            <Link className="landing-cta" to="/app">
              Open summarizer
            </Link>
          </div>
        </div>
      </section>

      <section className="landing-explore">
        <div className="landing-section-inner landing-explore-grid">
          <Link to="/features" className="explore-card">
            <h3>Features</h3>
            <p>Length presets, keyword extraction, file upload, and export options.</p>
            <span>See all features →</span>
          </Link>
          <Link to="/use-cases" className="explore-card">
            <h3>Use cases</h3>
            <p>Students, researchers, journalists, and teams reading faster every day.</p>
            <span>Browse use cases →</span>
          </Link>
          <Link to="/faq" className="explore-card">
            <h3>FAQ</h3>
            <p>Accuracy, privacy, file types, and limits — answered plainly.</p>
            <span>Read the FAQ →</span>
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
