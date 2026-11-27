import { type FormEvent, useState } from 'react'
import Seo from '../components/Seo'
import SiteHeader from '../components/SiteHeader'
import SiteFooter from '../components/SiteFooter'

const CONTACT_EMAIL = 'support@textsummarizer.app'

export default function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    const subject = encodeURIComponent(`Message from ${name || 'the contact form'}`)
    const body = encodeURIComponent(`${message}\n\n— ${name || 'Anonymous'} (${email || 'no email given'})`)
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`
  }

  return (
    <div className="landing">
      <Seo
        title="Contact"
        description="Get in touch with the TextSummarizer team about support, feedback, or API access."
        path="/contact"
      />
      <SiteHeader />

      <section className="page-hero">
        <div className="landing-section-inner landing-section-inner--narrow">
          <p className="page-kicker">Contact</p>
          <h1>Questions, bug reports, feedback — all welcome.</h1>
          <p className="page-lede">
            This form opens your email client with the message pre-filled; nothing is sent
            through our servers. You can also just email{' '}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> directly.
          </p>
        </div>
      </section>

      <section className="feature-section">
        <div className="landing-section-inner landing-section-inner--narrow">
          <form className="contact-form" onSubmit={onSubmit}>
            <label className="control">
              <span>Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
              />
            </label>
            <label className="control">
              <span>Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </label>
            <label className="control">
              <span>Message</span>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What's up?"
                rows={6}
                required
              />
            </label>
            <button type="submit" className="cta">
              Open email to send
            </button>
          </form>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
