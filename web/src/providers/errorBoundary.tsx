import { Component, ReactNode, ErrorInfo } from 'react';

class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(err: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Log only. Do NOT reset hasError back to false here: if a child throws on
    // every render, resetting re-renders it immediately and it throws again,
    // turning one render error into an infinite loop (React #185). Stay on the
    // fallback until the page reloads.
    console.error(error, info);
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

export default ErrorBoundary;
