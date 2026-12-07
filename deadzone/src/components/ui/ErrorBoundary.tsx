import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
        errorInfo: null
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error, errorInfo: null };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ error, errorInfo });
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="fixed inset-0 z-[100] bg-black text-red-500 p-8 font-mono overflow-auto">
                    <h1 className="text-2xl mb-4">CRITICAL SYSTEM FAILURE</h1>
                    <div className="border border-red-500 p-4 mb-4">
                        <h2 className="text-xl mb-2">Error:</h2>
                        <pre className="whitespace-pre-wrap">
                            {this.state.error?.toString()}
                        </pre>
                    </div>
                    <div className="opacity-75">
                        <h2 className="text-xl mb-2">Stack Trace:</h2>
                        <pre className="whitespace-pre-wrap text-sm">
                            {this.state.errorInfo?.componentStack}
                        </pre>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
