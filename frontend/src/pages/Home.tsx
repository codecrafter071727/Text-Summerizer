import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Seo from '../components/Seo'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'
import Reveal from '../components/Reveal'
import { ArrowRightIcon, DocCheckIcon, OrbitIcon, ServerLockIcon } from '../components/icons'

export default function Home() {
  const [heroText, setHeroText] = useState('')
  const navigate = useNavigate()

  function openSummarizer() {
    const text = heroText.trim()
    navigate('/app', text ? { state: { text, autoRun: true } } : undefined)
  }

  return (
    <div className="landing">
      <Seo
        title="TextSummarizer — distill long documents into a precise brief"
        description="Turn long documents into a precise summary and the keywords that matter. Hybrid TF-IDF + semantic-embedding extraction that runs locally — no cloud LLM, no data retention."
        path="/"
      />

      <div className="hero-shell">
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-grain" aria-hidden="true" />

        <SiteHeader />

        <section className="hero-content" aria-label="Introduction">
          <p className="hero-eyebrow">Free · No account · Runs without a cloud LLM</p>

          <h1 className="hero-headline">
            Distill the signal,
            <br />
            keep the source.
          </h1>

          <div className="hero-badges">
            <span className="hero-badge">
              <i>1</i> TF-IDF + semantic embeddings
            </span>
            <span className="hero-badge">
              <i>2</i> MMR diverse selection
            </span>
            <span className="hero-badge">
              <i>3</i> Keyword extraction
            </span>
          </div>

          <div className="hero-glass">
            <textarea
              className="hero-glass-input"
              value={heroText}
              onChange={(e) => setHeroText(e.target.value)}
              placeholder="Paste an article, report, transcript, or notes…"
              rows={3}
              aria-label="Text to summarize"
            />
            <button type="button" className="hero-glass-cta" onClick={openSummarizer}>
              Open summarizer
            </button>
          </div>
        </section>
      </div>

      <section className="preview-section">
        <div className="landing-section-inner">
          <Reveal>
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
          </Reveal>
        </div>
      </section>

      <section className="stats-band">
        <div className="landing-section-inner stats-band-grid">
          <Reveal className="stat" delay={0}>
            <strong>100%</strong>
            <span>Extractive — every sentence exists in your source</span>
          </Reveal>
          <Reveal className="stat" delay={60}>
            <strong>$0</strong>
            <span>Free, no account, no usage tier</span>
          </Reveal>
          <Reveal className="stat" delay={120}>
            <strong>0</strong>
            <span>Documents stored after the response is sent</span>
          </Reveal>
          <Reveal className="stat" delay={180}>
            <strong>2</strong>
            <span>Ranking signals blended: TF-IDF and embeddings</span>
          </Reveal>
        </div>
      </section>

      <section className="landing-how" id="how">
        <div className="landing-section-inner">
          <Reveal>
            <div className="landing-section-head">
              <h2>How it works</h2>
              <p>Three steps from raw text to a clean extractive summary.</p>
            </div>
          </Reveal>

          <Reveal>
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
          </Reveal>
        </div>
      </section>

      <section className="landing-why" id="why">
        <div className="landing-section-inner">
          <Reveal>
            <div className="landing-section-head">
              <h2>Why TextSummarizer</h2>
              <p>Clear summaries without sending your documents to a cloud LLM.</p>
            </div>
          </Reveal>

          <Reveal>
            <div className="why-grid">
              <article>
                <div className="why-icon">
                  <DocCheckIcon />
                </div>
                <h3>Extractive, not generative</h3>
                <p>Keeps the important original sentences instead of rewriting them, so nothing is invented.</p>
              </article>
              <article>
                <div className="why-icon">
                  <OrbitIcon />
                </div>
                <h3>Semantic accuracy boost</h3>
                <p>Sentence embeddings catch paraphrases that plain keyword overlap misses.</p>
              </article>
              <article>
                <div className="why-icon">
                  <ServerLockIcon />
                </div>
                <h3>Runs locally</h3>
                <p>TextRank and the embedding model run on our own servers — no third-party LLM API call.</p>
              </article>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="landing-explore">
        <div className="landing-section-inner">
          <Reveal>
            <div className="landing-explore-grid">
              <Link to="/features" className="explore-card">
                <span className="explore-num">01</span>
                <h3>Features</h3>
                <p>Length presets, keyword extraction, file upload, and export options.</p>
                <span className="explore-link">
                  See all features <ArrowRightIcon />
                </span>
              </Link>
              <Link to="/use-cases" className="explore-card">
                <span className="explore-num">02</span>
                <h3>Use cases</h3>
                <p>Students, researchers, journalists, and teams reading faster every day.</p>
                <span className="explore-link">
                  Browse use cases <ArrowRightIcon />
                </span>
              </Link>
              <Link to="/faq" className="explore-card">
                <span className="explore-num">03</span>
                <h3>FAQ</h3>
                <p>Accuracy, privacy, file types, and limits — answered plainly.</p>
                <span className="explore-link">
                  Read the FAQ <ArrowRightIcon />
                </span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="closing-cta">
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-grain" aria-hidden="true" />
        <Reveal className="closing-cta-inner">
          <h2>Paste something long. See what survives.</h2>
          <Link className="landing-cta" to="/app">
            Open summarizer
          </Link>
        </Reveal>
      </section>

      <SiteFooter />
    </div>
  )
}
