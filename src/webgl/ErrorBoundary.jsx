import { Component } from 'react'

// Any WebGL/shader failure drops to the supplied static fallback.
export default class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err) {
    console.warn('[webgl] falling back:', err?.message || err)
    this.props.onError?.(err)
  }
  render() {
    return this.state.failed ? this.props.fallback ?? null : this.props.children
  }
}
