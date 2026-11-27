import { Component, type ErrorInfo, type ReactNode } from 'react'

type ErrorBoundaryProps = {
  children: ReactNode
}

type ErrorBoundaryState = {
  error: Error | null
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled UI error', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="crash">
          <div className="crash-card">
            <h1>Something went wrong</h1>
            <p>
              This page hit an unexpected error. Nothing you entered is sent to a server until
              you click Summarize, so no data was lost on our end — but any unsaved text in this
              tab will be gone after reloading.
            </p>
            <button type="button" className="landing-cta" onClick={() => window.location.assign('/')}>
              Back to home
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
