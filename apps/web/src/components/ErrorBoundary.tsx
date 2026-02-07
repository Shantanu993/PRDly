"use client";

/**
 * Error Boundary Component
 * Catches React component errors and displays a fallback UI
 * Improves production reliability by preventing full app crashes
 */

import React, { ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { useRouter } from "next/navigation";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string;
}

/**
 * Error Boundary Component
 *
 * Usage:
 * <ErrorBoundary>
 *   <YourComponent />
 * </ErrorBoundary>
 */
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: "",
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Generate unique error ID for tracking
    const errorId = `ERR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Log error details for production debugging
    const errorLog = {
      ts: new Date().toISOString(),
      level: "error",
      message: "Uncaught React error",
      meta: {
        errorId,
        errorType: error.name,
        errorMessage: error.message,
        errorStack: error.stack,
        componentStack: errorInfo.componentStack,
      },
    };

    // Log to console in development
    if (process.env.NODE_ENV === "development") {
      console.error("Error Boundary Caught:", error, errorInfo);
      console.error("Error Log:", JSON.stringify(errorLog, null, 2));
    }

    // Send to monitoring service in production
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_MONITORING_ENDPOINT) {
      fetch(process.env.NEXT_PUBLIC_MONITORING_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(errorLog),
      }).catch(() => {
        // Fail silently - don't crash if monitoring is unavailable
      });
    }

    this.setState({
      errorInfo,
      errorId,
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: "",
    });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.handleReset);
      }

      // Default fallback UI
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 px-4">
          <div className="max-w-md w-full">
            <div className="bg-white rounded-lg shadow-xl p-8">
              {/* Error Icon */}
              <div className="flex justify-center mb-6">
                <div className="bg-red-100 rounded-full p-4">
                  <AlertTriangle className="w-8 h-8 text-red-600" />
                </div>
              </div>

              {/* Error Heading */}
              <h1 className="text-2xl font-bold text-center text-gray-900 mb-2">
                Something went wrong
              </h1>
              <p className="text-center text-gray-600 mb-6">
                We encountered an unexpected error. Please try again or go back home.
              </p>

              {/* Error Details (Development Only) */}
              {process.env.NODE_ENV === "development" && this.state.error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 max-h-40 overflow-auto">
                  <p className="text-sm font-mono text-red-600 break-words">
                    {this.state.error.message}
                  </p>
                  {this.state.errorInfo && (
                    <p className="text-xs font-mono text-red-500 mt-2 whitespace-pre-wrap overflow-hidden">
                      {this.state.errorInfo.componentStack.slice(0, 200)}...
                    </p>
                  )}
                </div>
              )}

              {/* Error ID (Production) */}
              {process.env.NODE_ENV === "production" && this.state.errorId && (
                <div className="bg-gray-100 border border-gray-300 rounded-lg p-4 mb-6">
                  <p className="text-xs text-gray-600 mb-1">Error ID for support:</p>
                  <p className="text-sm font-mono font-bold text-gray-900 break-all">
                    {this.state.errorId}
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col gap-3">
                <button
                  onClick={this.handleReset}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                  aria-label="Try again"
                >
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </button>
                <a
                  href="/"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-900 font-medium rounded-lg transition-colors"
                  aria-label="Go to home"
                >
                  <Home className="w-4 h-4" />
                  Go Home
                </a>
              </div>

              {/* Support Note */}
              <p className="text-xs text-center text-gray-500 mt-6">
                If the problem persists, please contact support
                {this.state.errorId && ` with error ID: ${this.state.errorId}`}
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
