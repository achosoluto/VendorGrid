import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';

interface Props {
    children?: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null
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
                <div className="flex flex-col items-center justify-center p-8 bg-black/50 rounded-lg border border-red-900/50 m-4">
                    <AlertCircle className="text-red-500 mb-4" size={48} />
                    <h2 className="text-xl font-bold text-red-400 mb-2">Component Error</h2>
                    <p className="text-gray-400 text-sm font-mono mb-4 text-center max-w-lg">
                        {this.state.error?.message || 'An unexpected error occurred.'}
                    </p>
                    <button
                        className="px-4 py-2 bg-red-900/30 hover:bg-red-900/50 text-red-200 rounded border border-red-800 transition-colors font-mono text-xs uppercase"
                        onClick={() => this.setState({ hasError: false, error: null })}
                    >
                        Try Again
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
