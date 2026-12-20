import React from 'react';

interface State { hasError: boolean; }

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 rounded-xl bg-white dark:bg-[#1b221f] border border-[#dce3d9] dark:border-[#2e3a35] text-center">
          <p className="font-semibold mb-2">Something glitched calmly.</p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 rounded-lg bg-[#4a7362] text-white text-sm font-semibold"
          >
            Reset View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
