'use client'

import Link from 'next/link'
import {
  CheckCircle,
  ArrowRight,
  Share2,
  User,
  FileText,
  Bell,
  Home,
  Sparkles,
  Heart,
  Star
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

// Define the proper types for params
interface ThankYouPageProps {
  params: {
    jobId: string
  }
}

export default function ThankYouPage({ params }: ThankYouPageProps) {
  const searchParams = useSearchParams()
  const [job, setJob] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [resolvedParams, setResolvedParams] = useState<{ jobId: string } | null>(null)
  const [score, setScore] = useState<number | null>(null)

  useEffect(() => {
    const resolveParams = async () => {
      try {
        setResolvedParams(params)
        const scoreValue = searchParams.get('score')
        setScore(scoreValue ? parseFloat(scoreValue) : null)
        console.log('Resolved params:', params)
      } catch (err) {
        console.error('Error resolving params:', err)
        setError('Failed to load page parameters')
        setLoading(false)
      }
    }

    resolveParams()
  }, [params, searchParams])

  useEffect(() => {
    const fetchJobDetails = async () => {
      if (!resolvedParams?.jobId) return

      try {
        const response = await fetch(`/api/jobs/${resolvedParams.jobId}`)
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json()
        setJob(data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (resolvedParams?.jobId) {
      fetchJobDetails()
    }
  }, [resolvedParams])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
        <div className="text-foreground">Loading job details...</div>
      </div>
    </div>
  )
  
  if (error) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center text-destructive">
        <div className="text-lg font-semibold mb-2">Error</div>
        <div>{error}</div>
      </div>
    </div>
  )
  
  if (!job) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center text-foreground">Job not found</div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent/3 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main success card */}
        <div className="card p-8 md:p-12 text-center animate-fade-in">
          {/* Success animation */}
          <div className="relative mb-8">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 bg-green-100 rounded-full animate-ping opacity-20"></div>
            </div>
            <div className="relative w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-lg animate-bounce">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-accent rounded-full flex items-center justify-center animate-pulse">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
          </div>

          {/* Success message */}
          <div className="space-y-4 mb-8">
            <h1 className="heading-lg gradient-text animate-slide-up">
              Application Submitted!
            </h1>
            <p className="text-xl md:text-2xl text-foreground font-medium animate-slide-up" style={{ animationDelay: '0.1s' }}>
              Thank you for applying to <span className="text-primary font-semibold">{job.title}</span>
            </p>
            <p className="text-muted-foreground text-lg animate-slide-up" style={{ animationDelay: '0.2s' }}>
              Your application has been successfully submitted and is now under review
            </p>
            
            {/* Show score if available */}
            {score && (
              <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg p-4 inline-block animate-fade-in">
                <p className="text-lg font-semibold text-primary">
                  Application Score: {score}%
                </p>
              </div>
            )}
          </div>

          {/* Next steps */}
          <div className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-xl p-6 mb-8 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center justify-center gap-2">
              <Star className="w-5 h-5 text-primary" />
              What happens next?
            </h2>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div className="flex items-start gap-3 p-3 bg-card rounded-lg border border-border">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <div className="text-left">
                  <div className="font-medium text-foreground">Profile Review</div>
                  <div className="text-muted-foreground">We'll review your profile and experience</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-card rounded-lg border border-border">
                <div className="w-8 h-8 bg-secondary/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 text-secondary" />
                </div>
                <div className="text-left">
                  <div className="font-medium text-foreground">Application Review</div>
                  <div className="text-muted-foreground">Our team will carefully review your application</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-card rounded-lg border border-border">
                <div className="w-8 h-8 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bell className="w-4 h-4 text-accent" />
                </div>
                <div className="text-left">
                  <div className="font-medium text-foreground">Notification</div>
                  <div className="text-muted-foreground">We'll notify you of any updates</div>
                </div>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <Link
              href="/candidate/profile"
              className="btn btn-primary btn-lg group px-8 py-3 rounded-lg font-medium flex items-center gap-2 transition-all duration-300 hover:scale-105"
            >
              View My Applications
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            
            <Link
              href="/jobs"
              className="btn btn-outline btn-lg group flex items-center gap-2"
            >
              <Home className="w-4 h-4" />
              Browse More Jobs
            </Link> 
          </div>

          {/* Social sharing */}
          <div className="mt-8 pt-6 border-t border-border animate-slide-up" style={{ animationDelay: '0.5s' }}>
            <p className="text-muted-foreground text-sm mb-3">Share your achievement!</p>
            <div className="flex justify-center gap-3">
              <button className="btn btn-outline btn-sm">
                <Share2 className="w-4 h-4" />
                Share
              </button>
              <button className="btn btn-outline btn-sm">
                <Heart className="w-4 h-4" />
                Like
              </button>
            </div>
          </div>
        </div>

        {/* Additional info card */}
        <div className="mt-8 card p-6 animate-slide-up" style={{ animationDelay: '0.6s' }}>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground mb-2">Application Details</h3>
              <div className="text-sm text-muted-foreground space-y-1">
                <p><span className="font-medium text-foreground">Job:</span> {job.title}</p>
                <p><span className="font-medium text-foreground">Company:</span> {job.employer?.companyName}</p>
                <p><span className="font-medium text-foreground">Submitted:</span> {new Date().toLocaleDateString()}</p>
                {score && (
                  <p><span className="font-medium text-foreground">Score:</span> {score}% match</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-up {
          from { 
            opacity: 0;
            transform: translateY(20px);
          }
          to { 
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
        .animate-slide-up {
          animation: slide-up 0.6s ease-out;
        }
      `}</style>
    </div>
  )
}