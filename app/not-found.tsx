'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  const pathname = usePathname()

  return (
    <div className="min-h-[90vh] flex items-center justify-center bg-background p-4">
      <div className="bg-card/80 border border-border text-center max-w-md w-full mx-auto p-8 rounded-xl shadow-lg">
        {/* 404 Icon */}
        <div className="w-24 h-24 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl font-bold text-white">404</span>
        </div>

        {/* Title */}
        <h1 className="text-3xl font-bold mb-3 text-foreground">Page Not Found</h1>

        {/* Current Path */}
        <div className="bg-muted p-4 rounded-lg mb-6">
          <p className="text-muted-foreground text-sm mb-2">You tried to access:</p>
          <code className="font-mono text-sm break-all text-primary">
            {pathname}
          </code>
        </div>

        {/* Description */}
        <p className="text-muted-foreground text-sm mb-6">
          The page you're looking for doesn't exist or has been moved.
        </p>

        {/* Primary CTA */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 w-full bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-lg transition-all duration-200 hover:bg-primary/90 justify-center"
        >
          <Home className="w-4 h-4" />
          Go Home
        </Link>

        {/* Secondary Links */}
        <div className="mt-6 flex gap-4 justify-center">
          <Link 
            href="/jobs" 
            className="text-secondary hover:text-secondary/80 transition-colors text-sm flex items-center gap-1"
          >
            <ArrowLeft className="w-3 h-3" />
            Browse Jobs
          </Link>
          <Link 
            href="/candidate/profile" 
            className="text-accent hover:text-accent/80 transition-colors text-sm"
          >
            Create Profile
          </Link>
        </div>

        {/* Additional Help */}
        <div className="mt-6 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground">
            Need help? <Link href="/contact" className="text-primary hover:text-primary/80">Contact support</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
