import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Something unexpected interrupted the app.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Abbadon ErrorBoundary]', error, info.componentStack);
    try {
      (window as unknown as { __abbadonSplashDone?: () => void }).__abbadonSplashDone?.();
    } catch {
      // ignore
    }
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="ab-err-screen" role="alert">
        <div className="ab-err-card">
          <div className="ab-err-badge">Abbadon</div>
          <h1>Let’s reload this screen</h1>
          <p>{this.state.message}</p>
          <button
            type="button"
            className="ab-err-btn"
            onClick={() => window.location.reload()}
          >
            Reload Abbadon
          </button>
        </div>
      </div>
    );
  }
}
