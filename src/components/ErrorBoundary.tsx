import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center h-screen bg-gray-900 text-white p-8">
          <div className="text-center max-w-2xl">
            <h1 className="text-3xl font-bold mb-4 text-red-400">Something went wrong</h1>
            <p className="text-gray-300 mb-4">
              {this.state.error?.message || 'An unexpected error occurred'}
            </p>
            <details className="text-left bg-gray-800 p-4 rounded mb-4">
              <summary className="cursor-pointer text-yellow-400 mb-2">Error Details</summary>
              <pre className="text-xs overflow-auto text-gray-400">
                {this.state.error?.stack}
              </pre>
            </details>
            <button
              onClick={() => window.location.reload()}
              className="bg-primary-600 hover:bg-primary-700 px-6 py-2 rounded-lg transition-colors"
            >
              Reload Page
            </button>
            <div className="mt-6 text-sm text-gray-500">
              <p>Common issues:</p>
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Missing Cesium Ion token - Add VITE_CESIUM_ION_TOKEN to .env</li>
                <li>Check browser console for more details</li>
                <li>Ensure all dependencies are installed: npm install</li>
              </ul>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

