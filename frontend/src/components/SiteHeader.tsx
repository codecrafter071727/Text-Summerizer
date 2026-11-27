import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

const LINKS = [
  { to: '/features', label: 'Features' },
  { to: '/use-cases', label: 'Use cases' },
  { to: '/faq', label: 'FAQ' },
  { to: '/about', label: 'About' },
]

export default function SiteHeader() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const [lastPath, setLastPath] = useState(location.pathname)

  if (location.pathname !== lastPath) {
    setLastPath(location.pathname)
    setOpen(false)
  }

  return (
    <header className="landing-header">
      <div className="landing-header-inner">
        <Link className="landing-logo" to="/">
          TextSummarizer
        </Link>

        <nav className="landing-nav" aria-label="Primary">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={({ isActive }) => (isActive ? 'is-active' : '')}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="landing-header-actions">
          <Link className="landing-header-cta" to="/app">
            Open app
          </Link>
          <button
            type="button"
            className="landing-menu-btn"
            aria-expanded={open}
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      {open && (
        <nav className="landing-nav-mobile" aria-label="Primary mobile">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)}>
              {link.label}
            </NavLink>
          ))}
          <Link to="/app" className="landing-nav-mobile-cta" onClick={() => setOpen(false)}>
            Open app
          </Link>
        </nav>
      )}
    </header>
  )
}
