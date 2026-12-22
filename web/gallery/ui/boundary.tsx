import { Component, type ReactNode } from 'react'

/** Keeps one broken preview from taking the page down. */
export class Boundary extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {}
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  render() {
    return this.state.error ? <p role="alert" className="text-sm text-[var(--fu-danger-fg)]">预览出错：{this.state.error.message}</p> : this.props.children
  }
}
