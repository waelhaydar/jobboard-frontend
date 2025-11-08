'use client'

import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, Clock3, Link2, Loader2, Video, XCircle, Flame, FileText } from 'lucide-react'
import { toast } from 'sonner'
import type { InterviewMeetingType, InterviewRecord } from '@/types/interview'

interface InterviewSchedulerModalProps {
  open: boolean
  applicationId: number | null
  candidateName: string
  jobTitle: string
  interview?: InterviewRecord | null
  onClose: () => void
  onSaved: (interview: InterviewRecord) => void
}

const MEETING_TYPE_LABELS: Record<InterviewMeetingType, string> = {
  TEAMS: 'Microsoft Teams',
  PHOENIX_CALL: 'Phoenix Screening Call',
}

const MEETING_TYPE_DESCRIPTION: Record<InterviewMeetingType, string> = {
  TEAMS: 'Share an existing Teams meeting link so everyone can join instantly.',
  PHOENIX_CALL:
    'Generate a secure Phoenix call room link that sends invites to the candidate and your hiring team.',
}

const defaultState = {
  scheduledFor: '',
  duration: '30',
  meetingType: 'TEAMS' as InterviewMeetingType,
  meetingLink: '',
  agenda: '',
}

const toDateTimeLocalValue = (value: string) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const tzOffset = date.getTimezoneOffset()
  const local = new Date(date.getTime() - tzOffset * 60000)
  return local.toISOString().slice(0, 16)
}

export function InterviewSchedulerModal({
  open,
  applicationId,
  candidateName,
  jobTitle,
  interview,
  onClose,
  onSaved,
}: InterviewSchedulerModalProps) {
  const [formState, setFormState] = useState(defaultState)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const minDateValue = useMemo(() => {
    const now = new Date()
    const tzOffset = now.getTimezoneOffset()
    const local = new Date(now.getTime() - tzOffset * 60000)
    return local.toISOString().slice(0, 16)
  }, [])

  useEffect(() => {
    if (!open) return
    if (interview) {
      setFormState({
        scheduledFor: toDateTimeLocalValue(interview.scheduledFor),
        duration: String(interview.durationMinutes ?? 30),
        meetingType: interview.meetingType,
        meetingLink: interview.meetingLink,
        agenda: interview.agenda ?? '',
      })
    } else {
      setFormState(defaultState)
    }
  }, [open, interview])

  const selectedIcon = useMemo(() => {
    return formState.meetingType === 'TEAMS' ? <Video className="w-4 h-4" /> : <Flame className="w-4 h-4" />
  }, [formState.meetingType])

  if (!open || !applicationId) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formState.scheduledFor) {
      toast.error('Select a date and time for the interview')
      return
    }

    const localDate = new Date(formState.scheduledFor)
    if (Number.isNaN(localDate.getTime())) {
      toast.error('Invalid date selected')
      return
    }

    if (formState.meetingType === 'TEAMS' && formState.meetingLink.trim().length === 0) {
      toast.error('Add a Teams meeting link')
      return
    }

    const payload: Record<string, unknown> = {
      applicationId,
      scheduledFor: localDate.toISOString(),
      durationMinutes: Number(formState.duration) > 0 ? Number(formState.duration) : 30,
      meetingType: formState.meetingType,
      agenda: formState.agenda.trim() || undefined,
    }

    if (formState.meetingType === 'TEAMS') {
      payload.meetingLink = formState.meetingLink.trim()
    } else if (formState.meetingLink.trim().length > 0) {
      payload.meetingLink = formState.meetingLink.trim()
    }

    try {
      setIsSubmitting(true)
      const response = await fetch('/api/interviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to schedule interview')
      }

      const data = await response.json()
      toast.success('Interview scheduled and invitations sent')
      onSaved(data.interview)
      onClose()
    } catch (error: any) {
      toast.error(error.message || 'Failed to schedule interview')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-2xl rounded-2xl border border-border bg-card/80 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Interview for</p>
            <h2 className="text-xl font-semibold text-foreground">
              {candidateName}{' '}
              <span className="text-muted-foreground font-normal text-base">({jobTitle})</span>
            </h2>
          </div>
          <button
            type="button"
            className="rounded-full bg-muted p-2 text-muted-foreground hover:text-foreground"
            onClick={onClose}
            aria-label="Close scheduler"
          >
            <XCircle className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-6 space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-medium text-foreground flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-primary" />
                Interview date & time
              </span>
              <input
                type="datetime-local"
                min={minDateValue}
                value={formState.scheduledFor}
                onChange={(event) => setFormState((prev) => ({ ...prev, scheduledFor: event.target.value }))}
                className="input w-full"
                required
              />
            </label>

            <label className="space-y-2">
              <span className="text-sm font-medium text-foreground flex items-center gap-2">
                <Clock3 className="h-4 w-4 text-primary" />
                Duration (minutes)
              </span>
              <input
                type="number"
                min={15}
                step={15}
                value={formState.duration}
                onChange={(event) => setFormState((prev) => ({ ...prev, duration: event.target.value }))}
                className="input w-full"
              />
            </label>
          </div>

          <div>
            <p className="text-sm font-medium text-foreground mb-3">Choose meeting type</p>
            <div className="grid gap-3 md:grid-cols-2">
              {(['TEAMS', 'PHOENIX_CALL'] as InterviewMeetingType[]).map((type) => (
                <button
                  type="button"
                  key={type}
                  onClick={() => setFormState((prev) => ({ ...prev, meetingType: type }))}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    formState.meetingType === type
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                      : 'border-border hover:border-primary/40'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    {type === 'TEAMS' ? <Video className="h-4 w-4 text-blue-500" /> : <Flame className="h-4 w-4 text-orange-500" />}
                    {MEETING_TYPE_LABELS[type]}
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{MEETING_TYPE_DESCRIPTION[type]}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-sm font-medium text-foreground flex items-center gap-2">
              <Link2 className="h-4 w-4 text-primary" />
              Meeting link
            </span>
            {formState.meetingType === 'TEAMS' ? (
              <input
                type="url"
                placeholder="https://teams.microsoft.com/l/meetup-join/..."
                value={formState.meetingLink}
                onChange={(event) => setFormState((prev) => ({ ...prev, meetingLink: event.target.value }))}
                className="input w-full"
                required
              />
            ) : (
              <div className="rounded-lg border border-dashed border-primary/40 bg-primary/5 p-4 text-sm text-muted-foreground">
                {interview?.meetingLink ? (
                  <div className="flex flex-col gap-2">
                    <span className="text-foreground text-sm font-medium">Existing Phoenix link</span>
                    <span className="truncate text-xs">{interview.meetingLink}</span>
                  </div>
                ) : (
                  <p>
                    A private Phoenix call link will be generated automatically and sent to both parties as soon as
                    you schedule the interview.
                  </p>
                )}
              </div>
            )}
          </div>

          <label className="space-y-2 block">
            <span className="text-sm font-medium text-foreground flex items-center gap-2">
              <FileText className="h-4 w-4 text-primary" />
              Interview agenda (optional)
            </span>
            <textarea
              className="textarea min-h-24"
              placeholder="Share what you plan to cover so the candidate can prepare."
              value={formState.agenda}
              onChange={(event) => setFormState((prev) => ({ ...prev, agenda: event.target.value }))}
            />
          </label>

          <div className="flex flex-col gap-3 border-t border-border pt-4 md:flex-row md:items-center md:justify-between">
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              {selectedIcon}
              Invites will be emailed to both the candidate and your hiring team.
            </div>
            <div className="flex items-center gap-2">
              <button type="button" className="btn btn-ghost" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary min-w-[150px]" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Scheduling...
                  </>
                ) : (
                  'Schedule Interview'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
