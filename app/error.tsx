'use client'

export default function Error({ error, reset }: { error: Error & { digest?: string }, reset: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="bg-card/80 border border-border max-w-md w-full mx-auto p-8 rounded-xl shadow-lg text-center">
        {/* Error Icon */}
        <div className="w-20 h-20 bg-destructive rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>

        {/* Error Message */}
        <h2 className="text-2xl font-bold mb-3 text-foreground">Something went wrong!</h2>
        <p className="text-muted-foreground mb-6 bg-muted p-3 rounded-lg">
          {error.message || 'An unexpected error occurred'}
        </p>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={reset}
            className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors duration-200"
          >
            Try Again
          </button>
          
          <a
            href="/"
            className="inline-block w-full text-center text-secondary hover:text-secondary/80 transition-colors duration-200 py-2 text-sm"
          >
            ← Return to homepage
          </a>
        </div>

        {/* Technical Details (Optional) */}
        {error.digest && (
          <div className="mt-6 pt-4 border-t border-border">
            <details className="text-left cursor-pointer">
              <summary className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Technical Details
              </summary>
              <pre className="mt-2 p-3 bg-muted rounded-lg text-xs text-destructive overflow-auto max-h-32">
                Error Digest: {error.digest}
              </pre>
            </details>
          </div>
        )}
      </div>
    </div>
  )
}