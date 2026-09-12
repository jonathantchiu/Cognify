import { Component } from 'react'

// Last line of defence: a render error in one view shouldn't blank the app.
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Unhandled render error', error, info)
  }

  reset = () => this.setState({ error: null })

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="section error-fallback" role="alert">
        <h2>Something went wrong</h2>
        <p className="empty">{this.state.error.message}</p>
        <button className="btn btn-primary" onClick={this.reset}>
          Try again
        </button>
      </div>
    )
  }
}
