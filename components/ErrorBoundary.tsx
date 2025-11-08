import { AlertTriangle, RefreshCw, Home, CheckCircle } from 'lucide-react'

interface ErrorBoundaryProps {
  error?: string
  title?: string
  description?: string
  showRetry?: boolean
  onRetry?: () => void
  showHome?: boolean
  onHome?: () => void
  className?: string
}

export default function ErrorBoundary({
  error,
  title = 'Something went wrong',
  description = 'An unexpected error occurred. Please try again.',
  showRetry = true,
  onRetry,
  showHome = true,
  onHome,
  className = ''
}: ErrorBoundaryProps) {
  return (
    <div className={`flex items-center justify-center min-h-[400px] ${className}`}>
      <div className="bg-card/80 border border-border text-center max-w-md mx-auto p-8 rounded-xl shadow-lg">
        <div className="w-16 h-16 bg-destructive rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-8 h-8 text-white" />
        </div>

        <h2 className="text-2xl font-bold text-foreground mb-2">{title}</h2>
        <p className="text-muted-foreground mb-6">{description}</p>

        {error && (
          <details className="mt-4 text-left cursor-pointer">
            <summary className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Technical Details
            </summary>
            <pre className="mt-2 p-3 bg-muted rounded-lg text-xs text-destructive overflow-auto max-h-32">
              {error}
            </pre>
          </details>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
          {showRetry && onRetry && (
            <button
              onClick={onRetry}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors duration-200 flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          )}

          {showHome && onHome && (
            <button
              onClick={onHome}
              className="bg-secondary text-secondary-foreground px-4 py-2 rounded-lg font-medium hover:bg-secondary/90 transition-colors duration-200 flex items-center gap-2"
            >
              <Home className="w-4 h-4" />
              Go Home
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function ErrorMessage({
  message,
  className = '',
  variant = 'default'
}: {
  message: string
  className?: string
  variant?: 'default' | 'inline' | 'card'
}) {
  const variants = {
    default: 'p-4 bg-destructive/10 border border-destructive/20 rounded-lg',
    inline: 'p-3 bg-destructive/10 border border-destructive/20 rounded-lg',
    card: 'p-6 bg-destructive/10 border border-destructive/20 rounded-xl'
  }

  return (
    <div className={`${variants[variant]} ${className}`}>
      <div className="flex items-center gap-3">
        <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0" />
        <p className="text-destructive text-sm">{message}</p>
      </div>
    </div>
  )
}

export function SuccessMessage({
  message,
  className = '',
  variant = 'default'
}: {
  message: string
  className?: string
  variant?: 'default' | 'inline' | 'card'
}) {
  const variants = {
    default: 'p-4 bg-primary/10 border border-primary/20 rounded-lg',
    inline: 'p-3 bg-primary/10 border border-primary/20 rounded-lg',
    card: 'p-6 bg-primary/10 border border-primary/20 rounded-xl'
  }

  return (
    <div className={`${variants[variant]} ${className}`}>
      <div className="flex items-center gap-3">
        <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
        <p className="text-primary text-sm">{message}</p>
      </div>
    </div>
  )
}