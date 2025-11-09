'use client'

import { useMemo, useState } from 'react'
import { LiveKitRoom, VideoConference } from '@livekit/components-react'
import '@livekit/components-styles'
import { CalendarDays, Building2, User, Loader2, AlertCircle, Video } from 'lucide-react'

interface PhoenixCallClientProps {
  callId: string
  participantName: string
  jobTitle: string
  companyName: string
  scheduledFor: string
}

const livekitUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL

export default function PhoenixCallClient({
  callId,
  participantName,
  jobTitle,
  companyName,
  scheduledFor,
}: PhoenixCallClientProps) {
  const [token, setToken] = useState<string | null>(null)
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const formattedDate = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date(scheduledFor))
    } catch {
      return scheduledFor
    }
  }, [scheduledFor])

  const handleJoin = async () => {
    if (!livekitUrl) {
      setError('LiveKit URL is not configured. Please contact support.')
      return
    }
    setConnecting(true)
    setError(null)
    try {
      const response = await fetch('/api/calls/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callId }),
      })
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload.error || 'Unable to join call')
      }
      const data = await response.json()
      setToken(data.token)
    } catch (err: any) {
      setError(err.message || 'Unable to join call')
    } finally {
      setConnecting(false)
    }
  }

  if (token && livekitUrl) {
    return (
      <div className="min-h-[90vh] bg-background flex items-center justify-center px-4">
        <div className="mx-auto max-w-6xl h-[80vh] w-full rounded-2xl border border-border bg-card shadow-lg">
          <LiveKitRoom
            token={token}
            serverUrl={livekitUrl}
            connect
            data-lk-theme="default"
            className="h-full rounded-2xl overflow-hidden"
          >
            <div className="h-full bg-background">
              <VideoConference />
            </div>
          </LiveKitRoom>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[90vh] bg-background px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="card p-6 space-y-6">
          <div className="space-y-2">
            <p className="text-sm font-medium text-primary uppercase tracking-wide">Phoenix Screening Call</p>
            <h1 className="text-3xl font-semibold text-foreground">Join the live interview room</h1>
            <p className="text-muted-foreground">
              You'll access a secure PhoenixHired call with HD video, audio, and collaborative chat.
            </p>
          </div>

          <div className="grid gap-4 rounded-xl border border-border bg-muted/30 p-4 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <Video className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Call ID</p>
                <p className="font-medium text-foreground">{callId}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <User className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">You are joining as</p>
                <p className="font-medium text-foreground">{participantName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Building2 className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Company</p>
                <p className="font-medium text-foreground">{companyName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <CalendarDays className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Scheduled</p>
                <p className="font-medium text-foreground">{formattedDate}</p>
              </div>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-destructive flex items-center gap-2 text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          {!livekitUrl && (
            <div className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm text-warning flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              <span>Set NEXT_PUBLIC_LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET to enable Phoenix calls.</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleJoin}
            disabled={connecting || !livekitUrl}
            className="btn btn-lg btn-primary w-full flex items-center justify-center gap-2"
          >
            {connecting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Connecting…
              </>
            ) : (
              'Join Call'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
