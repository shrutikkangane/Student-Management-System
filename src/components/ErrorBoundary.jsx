import { Component } from 'react'
import { RefreshCw } from 'lucide-react'

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() { return { failed: true } }

  componentDidCatch(error) { console.error('Application rendering failed:', error) }

  render() {
    if (this.state.failed) {
      return <main className="status-state error-state" role="alert">
        <h1>Something went wrong</h1>
        <p>The page could not be displayed. Reload the app to try again.</p>
        <button className="btn btn-primary" onClick={() => window.location.reload()}><RefreshCw size={15}/> Reload app</button>
      </main>
    }
    return this.props.children
  }
}
