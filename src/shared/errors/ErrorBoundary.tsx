/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * React Error Boundary - Graceful error handling in React components
 */

import React, { ReactNode, ReactElement } from 'react';
import { ErrorLogger } from './AppError';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
  onError?: (error: Error, errorInfo: { componentStack: string }) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: { componentStack: string }) {
    ErrorLogger.log(error, 'React Error Boundary');
    this.props.onError?.(error, errorInfo);
  }

  resetError = () => {
    this.setState({ hasError: false, error: null });
  };

  render(): ReactNode {
    if (this.state.hasError && this.state.error) {
      return (
        this.props.fallback?.(this.state.error, this.resetError) || (
          <DefaultErrorFallback error={this.state.error} reset={this.resetError} />
        )
      );
    }

    return this.props.children;
  }
}

/**
 * Default Error Fallback Component
 */
function DefaultErrorFallback({ error, reset }: { error: Error; reset: () => void }): ReactElement {
  return (
    <div className="min-h-screen bg-red-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
          <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-center text-slate-900 mb-2">Something went wrong</h2>
        <p className="text-center text-slate-600 mb-4 text-sm">
          {error.message || 'An unexpected error occurred'}
        </p>
        {process.env.NODE_ENV === 'development' && (
          <pre className="bg-slate-50 p-3 rounded text-xs text-red-600 overflow-auto max-h-32 mb-4">
            {error.stack}
          </pre>
        )}
        <button
          onClick={reset}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

/**
 * Hook-based Error Boundary Alternative for Suspense
 */
export function useErrorHandler(error: Error | null) {
  React.useEffect(() => {
    if (error) {
      throw error;
    }
  }, [error]);
}
