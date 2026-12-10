import { Component } from 'react'
import type { ReactNode } from 'react'
export default class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <main className="shell">
        <section className="panel">
          <h1>Workspace interrupted</h1>
          <p>Reload the page to reopen your workspace.</p>
          <button className="primary" onClick={() => location.reload()}>
            Reload workspace
          </button>
        </section>
      </main>
    ) : (
      this.props.children
    )
  }
}
