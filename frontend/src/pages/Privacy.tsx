import Seo from '../components/Seo'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'

const LAST_UPDATED = 'November 27, 2026'

export default function Privacy() {
  return (
    <div className="landing">
      <Seo
        title="Privacy policy"
        description="How TextSummarizer handles the text you submit, server logs, and your rights over your data."
        path="/privacy"
      />
      <SiteHeader />

      <section className="page-hero">
        <div className="landing-section-inner landing-section-inner--narrow">
          <p className="page-kicker">Privacy policy</p>
          <h1>Privacy policy</h1>
          <p className="page-lede">Last updated: {LAST_UPDATED}</p>
        </div>
      </section>

      <section className="feature-section">
        <div className="landing-section-inner landing-section-inner--narrow prose">
          <h2>1. What we collect</h2>
          <p>
            <strong>Text you submit.</strong> When you use the summarizer, the text you paste or
            upload is sent to our server to generate a summary and keywords. It is processed in
            memory for the duration of that request and is not written to a database or used to
            train any model.
          </p>
          <p>
            <strong>Operational logs.</strong> Like most web services, our servers record basic
            request metadata — timestamp, endpoint, response status, processing time, and a
            request ID — for debugging, reliability, and abuse prevention. These logs do not
            contain the content of your document.
          </p>
          <p>
            <strong>IP address.</strong> Your IP address is used transiently to enforce a
            per-client rate limit on the summarization endpoint. It is held in memory for
            throttling purposes and is not permanently stored or linked to your document content.
          </p>

          <h2>2. Cookies & tracking</h2>
          <p>
            This site does not set tracking or advertising cookies, and does not use third-party
            analytics scripts as of this policy's last update. If that changes, this page will be
            updated first.
          </p>

          <h2>3. How we use information</h2>
          <p>
            Submitted text is used solely to generate the response returned to you. Operational
            logs are used only to operate, secure, and troubleshoot the service.
          </p>

          <h2>4. Data retention</h2>
          <p>
            We do not intentionally retain submitted document text after a response is returned.
            Infrastructure-level logs (as described above) may be retained by our hosting
            provider for a limited period for debugging and security purposes, then rotated out.
          </p>

          <h2>5. Third parties</h2>
          <p>
            We do not sell or share your document content with third parties. The summarization
            model runs on our own infrastructure; your text is not forwarded to a third-party AI
            API to generate the summary.
          </p>

          <h2>6. Your rights</h2>
          <p>
            Since we do not create accounts or persistently store your document content, there is
            typically no stored personal data tied to you to access, export, or delete beyond
            what's described above. If you believe we hold information about you and want it
            addressed, contact us using the details below.
          </p>

          <h2>7. Children's privacy</h2>
          <p>This service is not directed at children under 13, and we do not knowingly collect personal information from them.</p>

          <h2>8. Changes to this policy</h2>
          <p>
            We may update this policy as the product changes. Material changes will be reflected
            by updating the "Last updated" date above.
          </p>

          <h2>9. Contact</h2>
          <p>
            Questions about this policy? Email{' '}
            <a href="mailto:support@textsummarizer.app">support@textsummarizer.app</a>.
          </p>

          <p className="legal-disclaimer">
            This policy is a plain-language template describing how the product currently
            behaves. It is not legal advice; have it reviewed by a qualified professional before
            relying on it for a commercial launch in your jurisdiction.
          </p>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
