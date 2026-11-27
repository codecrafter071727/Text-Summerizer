import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'

export default function NotFound() {
  return (
    <div className="landing">
      <Seo title="Page not found" description="This page doesn't exist." path="/404" />
      <SiteHeader />

      <section className="page-hero notfound-hero">
        <div className="landing-section-inner landing-section-inner--narrow">
          <p className="page-kicker">404</p>
          <h1>That page got lost in compression.</h1>
          <p className="page-lede">The link may be broken, or the page may have moved.</p>
          <div className="landing-cta-row">
            <Link className="landing-cta" to="/">
              Back to home
            </Link>
            <Link className="landing-link" to="/app">
              Open summarizer
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
