import { Link } from 'react-router-dom'

const CURRENT_YEAR = new Date().getFullYear()

export default function SiteFooter() {
  return (
    <footer className="landing-foot">
      <div className="landing-section-inner">
        <div className="landing-foot-top">
          <div className="landing-foot-brand">
            <strong>TextSummarizer</strong>
            <p>Hybrid TF-IDF + semantic-embedding summarization that runs locally — no cloud LLM required.</p>
          </div>
          <div className="landing-foot-links">
            <Link to="/app" className="landing-foot-cta">
              Open app
            </Link>
          </div>
        </div>

        <div className="landing-foot-grid">
          <div>
            <span className="landing-foot-heading">Product</span>
            <Link to="/features">Features</Link>
            <Link to="/use-cases">Use cases</Link>
            <Link to="/app">Summarizer</Link>
          </div>
          <div>
            <span className="landing-foot-heading">Company</span>
            <Link to="/about">About</Link>
            <Link to="/faq">FAQ</Link>
            <Link to="/contact">Contact</Link>
          </div>
          <div>
            <span className="landing-foot-heading">Legal</span>
            <Link to="/privacy">Privacy policy</Link>
            <Link to="/terms">Terms of service</Link>
          </div>
        </div>

        <div className="landing-foot-bottom">
          <span>© {CURRENT_YEAR} TextSummarizer</span>
          <span>Local NLP · TextRank + semantic embeddings · No cloud LLM</span>
        </div>
      </div>
    </footer>
  )
}
