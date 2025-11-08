'use client'

import { useState, useMemo } from 'react'
import { ArrowRight, Loader2, UploadCloud, AlertCircle, CheckCircle2 } from 'lucide-react'
import AtsAnalysisSummary, { ATS_API_DEFAULT_BASE, createSummaryFromCvResponse, type CvParseResponse } from '../../components/ats/AtsAnalysisSummary'

export default function AtsCheckClient() {
  const [file, setFile] = useState<File | null>(null)
  const [jobDescription, setJobDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [analysis, setAnalysis] = useState<CvParseResponse | null>(null)

  const backendUrl = useMemo(
    () => process.env.NEXT_PUBLIC_ATS_API_BASE_URL?.replace(/\/$/, '') ?? ATS_API_DEFAULT_BASE,
    []
  )

  const endpoint = useMemo(
    () => `${backendUrl}/${jobDescription.trim() ? 'parse-cv-advanced' : 'parse-cv'}`,
    [backendUrl, jobDescription]
  )

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0]
    if (!selectedFile) return

    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]
    if (!allowedTypes.includes(selectedFile.type)) {
      setError('Please upload a PDF or DOCX resume.')
      setFile(null)
      return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File size must be under 5MB.')
      setFile(null)
      return
    }

    setError(null)
    setFile(selectedFile)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!file) {
      setError('Please choose a resume to analyze.')
      return
    }

    setLoading(true)
    setError(null)
    setAnalysis(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      if (jobDescription.trim()) {
        formData.append('job_description', jobDescription.trim())
      }

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 30000)

      const response = await fetch(endpoint, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        const message = await response.text()
        throw new Error(message || 'Failed to analyze resume. Please try again.')
      }

      const data = (await response.json()) as CvParseResponse
      setAnalysis(data)
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError('The analysis timed out. Please try again later.')
      } else if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Unexpected error while analyzing your resume.')
      }
    } finally {
      setLoading(false)
    }
  }

  const jobFitScore = useMemo(() => {
    const score = analysis?.analysis.job_fit?.overall_score
    if (typeof score === 'number' && !Number.isNaN(score)) {
      return Math.round(score * 100)
    }
    return null
  }, [analysis])

  const missingSkills = analysis?.analysis.job_fit?.matching_details?.missing_skills ?? []

  return (
    <section id="phoenix-scan-tool" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid gap-10 lg:grid-cols-[0.7fr_1fr]">
        <div className="space-y-6">
          <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            Upload your resume to run a full{' '}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Phoenix Scan™
            </span>
          </h2>
          <p className="text-lg text-muted-foreground">
            We run the same parsing stack used in the application form. See what Phoenix Scan™ surfaces before you apply:
            contact info, skills, experience, and keyword alignment with a target job description.
          </p>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" aria-hidden="true" />
              Supports PDF and DOCX resumes under 5MB.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" aria-hidden="true" />
              Optional job description boosts the PhoenixMatch Score™ report.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" aria-hidden="true" />
              Data is processed securely via our Phoenix Scan™ service.
            </li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="rounded-3xl border border-border bg-card/80 p-8 shadow-sm space-y-6">
          <div className="space-y-3">
            <label htmlFor="resume-upload" className="text-sm font-medium text-foreground">
              Resume file
            </label>
            <label
              htmlFor="resume-upload"
              className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center transition hover:border-primary/60 hover:bg-muted/60 cursor-pointer"
            >
              <UploadCloud className="h-10 w-10 text-primary" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-base font-semibold text-foreground">
                  {file ? file.name : 'Click to upload or drag & drop'}
                </p>
                <p className="text-xs text-muted-foreground">PDF or DOCX up to 5MB</p>
              </div>
              <input
                id="resume-upload"
                name="resume"
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          {analysis && (
            <div className="rounded-2xl border border-primary/30 bg-primary/10 p-4 text-sm text-primary flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Phoenix Scan™ completed successfully.</span>
            </div>
          )}

          <div className="space-y-3">
            <label htmlFor="job-description" className="text-sm font-medium text-foreground">
              Target job description <span className="text-muted-foreground">(optional)</span>
            </label>
            <textarea
              id="job-description"
              name="job-description"
              rows={6}
              value={jobDescription}
              onChange={(event) => setJobDescription(event.target.value)}
              placeholder="Paste the job description here to tailor the analysis."
              className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {error && (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg w-full justify-center"
            disabled={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Running Phoenix Scan™...
              </span>
            ) : (
              <>
                Run Phoenix Scan™
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>

          <p className="text-xs text-muted-foreground text-center">
            We never store your resume. The file is processed to generate the analysis and then discarded.
          </p>
        </form>
      </div>

      {analysis && (
        <div className="mt-16">
          <AtsAnalysisSummary
            data={createSummaryFromCvResponse(analysis, { jobDescriptionProvided: Boolean(jobDescription.trim()) })}
          />
        </div>
      )}
    </section>
  )
}
