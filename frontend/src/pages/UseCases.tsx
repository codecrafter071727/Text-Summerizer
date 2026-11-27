import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'

const USE_CASES = [
  {
    title: 'Students & researchers',
    body:
      'Get the gist of a long paper or chapter before deciding whether to read it in full. Keywords double as a quick index of the topics covered.',
  },
  {
    title: 'Journalists & analysts',
    body:
      'Skim wire copy, press releases, and reports for the sentences that actually carry the news, instead of re-reading the whole document for one fact.',
  },
  {
    title: 'Knowledge & operations teams',
    body:
      'Turn long meeting notes, support tickets, or internal reports into a short brief that is easy to forward or paste into a status update.',
  },
  {
    title: 'Legal & compliance readers',
    body:
      'Extractive summaries never invent language that was not in the source — useful when every sentence in the output needs to be traceable back to the document.',
  },
  {
    title: 'Content & SEO teams',
    body:
      'Pull keyword candidates straight from long-form content drafts to sanity-check topical coverage before publishing.',
  },
  {
    title: 'Developers',
    body:
      'Call the same summarization engine from your own app through the documented REST API, instead of building sentence ranking from scratch.',
  },
]

export default function UseCases() {
  return (
    <div className="landing">
      <Seo
        title="Use cases"
        description="How students, journalists, operations teams, legal readers, and developers use TextSummarizer to read long documents faster."
        path="/use-cases"
      />
      <SiteHeader />

      <section className="page-hero">
        <div className="landing-section-inner">
          <p className="page-kicker">Use cases</p>
          <h1>Built for anyone who reads more than they'd like to.</h1>
          <p className="page-lede">
            The same extractive engine works for a research paper, a press release, or a pile of
            meeting notes — it never needs to be told what kind of document it is.
          </p>
        </div>
      </section>

      <section className="feature-section">
        <div className="landing-section-inner">
          <div className="feature-grid">
            {USE_CASES.map((useCase) => (
              <article key={useCase.title} className="feature-card">
                <h3>{useCase.title}</h3>
                <p>{useCase.body}</p>
              </article>
            ))}
          </div>

          <div className="landing-why-cta">
            <p>Try it on your own document.</p>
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
