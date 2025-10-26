﻿﻿import { Mail, Phone, Linkedin, MapPin, Briefcase, GraduationCap, Target, Sparkles, Star, BarChart3, CheckCircle2, AlertCircle, BookOpen, Loader2, User } from 'lucide-react'
import { cn } from '../../lib/utils'
import type { ReactNode } from 'react'

export const ATS_API_DEFAULT_BASE = 'https://jobboard-backend-ht5v.onrender.com'

export interface CvBasicInfo {
  name?: string | null
  email?: string | null
  phone?: string | null
  linkedin?: string | null
  address?: string | null
}

export interface CvJobFit {
  overall_score?: number | null
  components?: Record<string, number | null>
  matching_details?: {
    matching_skills?: string[]
    missing_skills?: string[]
    education_match?: boolean | null
    career_level_match?: boolean | null
  } | null
}

export interface CvAnalysis {
  years_experience?: number | null
  last_3_positions?: Array<string | Record<string, any>>
  education_level?: string | null
  career_level?: string | null
  total_skills?: number | null
  hard_skills?: string[]
  soft_skills?: string[]
  top_keywords?: string[]
  job_fit?: CvJobFit | null
}

export interface CvParseResponse {
  basic_info: CvBasicInfo
  analysis: CvAnalysis
  text_preview?: string | null
}

export interface AtsSummaryExperience {
  yearsExperience?: number | null
  careerLevel?: string | null
  educationLevel?: string | null
  lastPositions?: Array<string | Record<string, any>>
  keywords?: string[]
}

export interface AtsSummarySkills {
  hard: string[]
  soft: string[]
  total?: number | null
}

export interface AtsSummaryJobFitComponent {
  label: string
  value: number | null
}

export interface AtsSummaryJobFit {
  matchScore?: number | null
  scoreLabel?: string
  components?: AtsSummaryJobFitComponent[]
  matchingSkills?: string[]
  missingSkills?: string[]
  notes?: string | null
}

export interface AtsSummaryData {
  basicInfo?: CvBasicInfo | null
  experience?: AtsSummaryExperience | null
  skills?: AtsSummarySkills | null
  jobFit?: AtsSummaryJobFit | null
  textPreview?: string | null
}

export interface ApplicationJobFitDetails {
  matchPercentage?: number | null
  matchingSkills?: string[]
  missingSkills?: string[]
  notes?: string | null
}

export interface AtsAnalysisSummaryProps {
  data: AtsSummaryData
  className?: string
  showContact?: boolean
  showTextPreview?: boolean
  jobFitLoading?: boolean
  jobFitError?: string | null
  headerSlot?: ReactNode
}

const HUMANIZED_LABELS: Record<string, string> = {
  skills: 'Skills alignment',
  experience: 'Experience alignment',
  education: 'Education alignment',
  career_level: 'Career level alignment',
}

const normalizePercent = (value: number | null | undefined): number | null => {
  if (value === null || value === undefined || Number.isNaN(value)) return null
  const raw = value <= 1 ? value * 100 : value
  return Math.max(0, Math.min(100, Math.round(raw)))
}

const formatLabel = (key: string) => {
  if (HUMANIZED_LABELS[key]) return HUMANIZED_LABELS[key]
  return key
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
}

const parseSkillsString = (value: string | null | undefined): string[] => {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    if (Array.isArray(parsed)) {
      return parsed
        .map((item) => (typeof item === 'string' ? item : item?.name || ''))
        .filter(Boolean)
    }
  } catch {
    // ignore JSON parse error
  }
  return value.split(',').map((skill) => skill.trim()).filter(Boolean)
}

const parseJsonArray = (value: string | null | undefined): any[] => {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const uniqueList = (items: (string | null | undefined)[]) =>
  Array.from(
    new Set(
      items
        .filter(Boolean)
        .map((item) => (item ?? '').toString().trim())
        .filter(Boolean),
    ),
  )

export function createSummaryFromCvResponse(response: CvParseResponse, options?: { jobDescriptionProvided?: boolean }): AtsSummaryData {
  const jobFit = response.analysis.job_fit
  const components: AtsSummaryJobFitComponent[] = []
  if (jobFit?.components) {
    Object.entries(jobFit.components).forEach(([key, value]) => {
      components.push({
        label: formatLabel(key),
        value: normalizePercent(value),
      })
    })
  }

  return {
    basicInfo: response.basic_info,
    experience: {
      yearsExperience: response.analysis.years_experience ?? null,
      careerLevel: response.analysis.career_level ?? null,
      educationLevel: response.analysis.education_level ?? null,
      lastPositions: response.analysis.last_3_positions ?? [],
      keywords: uniqueList(response.analysis.top_keywords ?? []),
    },
    skills: {
      hard: response.analysis.hard_skills ?? [],
      soft: response.analysis.soft_skills ?? [],
      total: response.analysis.total_skills ?? null,
    },
    jobFit: options?.jobDescriptionProvided
      ? {
          matchScore: normalizePercent(jobFit?.overall_score),
          components,
          matchingSkills: uniqueList(jobFit?.matching_details?.matching_skills ?? []),
          missingSkills: uniqueList(jobFit?.matching_details?.missing_skills ?? []),
          notes: jobFit ? null : 'Unable to calculate match score for this description.',
        }
      : {
          matchScore: null,
          components: [],
          matchingSkills: [],
          missingSkills: [],
          notes: 'Add a target job description to see ATS match scoring and skill suggestions.',
        },
    textPreview: response.text_preview ?? null,
  }
}

export function createSummaryFromApplication(
  application: any,
  jobFitDetails?: ApplicationJobFitDetails | null,
  options?: { includeTextPreview?: boolean },
): AtsSummaryData {
  let hardSkills = parseSkillsString(application.hardSkills)
  let softSkills = parseSkillsString(application.softSkills)
  const lastPositions = parseJsonArray(application.last3Positions)
  const topKeywords = parseJsonArray(application.topKeywords)
  const fallbackSkills = parseSkillsString(application.extractedSkills)

  if (!hardSkills.length && !softSkills.length && fallbackSkills.length) {
    hardSkills = fallbackSkills
  }

  const totalSkillsCount = application.totalSkills ?? (hardSkills.length + softSkills.length || fallbackSkills.length)

  const components: AtsSummaryJobFitComponent[] = []
  if (typeof jobFitDetails?.matchPercentage === 'number') {
    components.push({
      label: 'Skills alignment',
      value: normalizePercent(jobFitDetails.matchPercentage),
    })
  }
  if (application.experienceRelatedToJob !== null && application.experienceRelatedToJob !== undefined) {
    components.push({
      label: 'Experience alignment',
      value: normalizePercent(application.experienceRelatedToJob),
    })
  }

  return {
    basicInfo: {
      name: application.extractedName || application.candidate?.name || null,
      email: application.extractedEmail || application.candidate?.email || null,
      phone: application.extractedPhone || application.candidate?.mobileNumber || null,
      linkedin: application.extractedLinkedIn || null,
      address: application.candidate?.address || null,
    },
    experience: {
      yearsExperience: application.yearsExperience ?? null,
      careerLevel: application.careerLevel ?? null,
      educationLevel: application.educationLevel ?? null,
      lastPositions,
      keywords: uniqueList(Array.isArray(topKeywords) ? topKeywords : []),
    },
    skills: {
      hard: hardSkills,
      soft: softSkills,
      total: typeof totalSkillsCount === 'number' ? totalSkillsCount : null,
    },
    jobFit: {
      matchScore: normalizePercent(application.score),
      components,
      matchingSkills: uniqueList(jobFitDetails?.matchingSkills ?? []),
      missingSkills: uniqueList(jobFitDetails?.missingSkills ?? []),
      notes: jobFitDetails?.notes ?? null,
    },
    textPreview: options?.includeTextPreview ? application.textPreview || application.extractedText || null : null,
  }
}

const renderPositions = (positions: Array<string | Record<string, any>>) => {
  if (!positions.length) return null

  return (
    <div className="space-y-3">
      {positions.map((position, index) => {
        if (typeof position === 'string') {
          return (
            <div key={`${position}-${index}`} className="bg-muted rounded-lg p-3 text-sm text-muted-foreground">
              {position}
            </div>
          )
        }

        const title = position?.title || position?.position
        const company = position?.company || position?.organization
        const duration = position?.duration

        return (
          <div key={index} className="flex items-start gap-3 rounded-lg bg-muted p-3">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary/10">
              <Briefcase className="h-4 w-4 text-primary" aria-hidden="true" />
            </div>
            <div className="flex-1">
              {title && <h4 className="font-medium text-foreground">{title}</h4>}
              {company && <p className="text-sm text-muted-foreground">{company}</p>}
              {duration && <p className="text-xs text-muted-foreground">{duration}</p>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

const renderSkillChips = (skills: string[], color: 'primary' | 'secondary' | 'accent') => {
  if (!skills.length) return <p className="text-sm text-muted-foreground">No skills detected.</p>

  const colorClass =
    color === 'primary'
      ? 'bg-primary/10 text-primary'
      : color === 'secondary'
      ? 'bg-secondary/10 text-secondary'
      : 'bg-accent/10 text-accent'

  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((skill) => (
        <span key={skill} className={cn('rounded-full px-3 py-1 text-xs font-medium', colorClass)}>
          {skill}
        </span>
      ))}
    </div>
  )
}

export default function AtsAnalysisSummary({
  data,
  className,
  showContact = true,
  showTextPreview = true,
  jobFitLoading,
  jobFitError,
  headerSlot,
}: AtsAnalysisSummaryProps) {
  const { basicInfo, experience, skills, jobFit, textPreview } = data
  const hasMatchScore = typeof jobFit?.matchScore === 'number'
  const isJobFitLoading = jobFitLoading && !hasMatchScore
  const SCORE_BREAKDOWN_LABELS = [
    'Skills alignment',
    'Experience alignment',
    'Education alignment',
    'Career level alignment',
  ]
  const componentMap = new Map<string, number | null | undefined>(
    jobFit?.components?.map(({ label, value }) => [label, value]) ?? [],
  )
  const breakdownItems = SCORE_BREAKDOWN_LABELS.map((label) => ({
    label,
    value: componentMap.has(label) ? normalizePercent(componentMap.get(label)) : null,
  }))

  return (
    <div className={cn('space-y-10', className)}>
      {headerSlot}

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          {showContact && basicInfo && Object.values(basicInfo).some(Boolean) && (
            <div className="card p-6">
              <h2 className="mb-4 flex items-center text-xl font-bold text-foreground">
                <Sparkles className="mr-2 h-5 w-5 text-primary" aria-hidden="true" />
                Contact details detected
              </h2>
              <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                {basicInfo.name && (
                  <div className="flex items-center gap-2 rounded-lg bg-muted p-3">
                    <User className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span className="font-medium text-foreground">{basicInfo.name}</span>
                  </div>
                )}
                {basicInfo.email && (
                  <div className="flex items-center gap-2 rounded-lg bg-muted p-3">
                    <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span className="truncate">{basicInfo.email}</span>
                  </div>
                )}
                {basicInfo.phone && (
                  <div className="flex items-center gap-2 rounded-lg bg-muted p-3">
                    <Phone className="h-4 w-4 text-secondary" aria-hidden="true" />
                    <span>{basicInfo.phone}</span>
                  </div>
                )}
                {basicInfo.linkedin && (
                  <div className="flex items-center gap-2 rounded-lg bg-muted p-3">
                    <Linkedin className="h-4 w-4 text-accent" aria-hidden="true" />
                    <a href={basicInfo.linkedin} target="_blank" rel="noopener noreferrer" className="truncate font-medium text-primary hover:underline">
                      {basicInfo.linkedin}
                    </a>
                  </div>
                )}
                {basicInfo.address && (
                  <div className="flex items-center gap-2 rounded-lg bg-muted p-3 sm:col-span-2">
                    <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>{basicInfo.address}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {experience && (
            <div className="card p-6 space-y-5">
              <h2 className="flex items-center text-xl font-bold text-foreground">
                <Briefcase className="mr-2 h-5 w-5 text-primary" aria-hidden="true" />
                Experience snapshot
              </h2>
              <div className="grid gap-4 text-sm text-muted-foreground sm:grid-cols-2">
                {experience.yearsExperience !== null && experience.yearsExperience !== undefined && (
                  <div className="rounded-xl bg-primary/5 p-4">
                    <p className="mb-1 text-xs uppercase tracking-wide text-primary/80">Years of experience</p>
                    <p className="text-lg font-semibold text-primary">{experience.yearsExperience}</p>
                  </div>
                )}
                {experience.careerLevel && (
                  <div className="rounded-xl bg-secondary/5 p-4">
                    <p className="mb-1 text-xs uppercase tracking-wide text-secondary/80">Career level</p>
                    <p className="text-lg font-semibold text-secondary">{experience.careerLevel}</p>
                  </div>
                )}
                {experience.educationLevel && (
                  <div className="rounded-xl bg-accent/5 p-4">
                    <p className="mb-1 text-xs uppercase tracking-wide text-accent/80">Education</p>
                    <p className="text-lg font-semibold text-accent capitalize">{experience.educationLevel}</p>
                  </div>
                )}
                {experience.keywords && experience.keywords.length > 0 && (
                  <div className="rounded-xl bg-muted p-4 sm:col-span-2">
                    <p className="mb-2 text-sm font-medium text-foreground">Keyword highlights</p>
                    <div className="flex flex-wrap gap-2">
                      {experience.keywords.slice(0, 12).map((keyword) => (
                        <span key={keyword} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {experience.lastPositions && experience.lastPositions.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-foreground">Recent positions</h3>
                  {renderPositions(experience.lastPositions)}
                </div>
              )}
            </div>
          )}

          {skills && (
            <div className="card p-6 space-y-6">
              <h2 className="flex items-center text-xl font-bold text-foreground">
                <Target className="mr-2 h-5 w-5 text-primary" aria-hidden="true" />
                Skills breakdown
              </h2>
              {typeof skills.total === 'number' && (
                <div className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Total skills identified:</span> {skills.total}
                </div>
              )}
              <div className="space-y-4">
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-foreground">
                    Hard skills <span className="text-muted-foreground">({skills.hard.length})</span>
                  </p>
                  {renderSkillChips(skills.hard, 'primary')}
                </div>
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-foreground">
                    Soft skills <span className="text-muted-foreground">({skills.soft.length})</span>
                  </p>
                  {renderSkillChips(skills.soft, 'secondary')}
                </div>
              </div>
            </div>
          )}

          {showTextPreview && textPreview && (
            <div className="card p-6">
              <h2 className="mb-4 flex items-center text-xl font-bold text-foreground">
                <BookOpen className="mr-2 h-5 w-5 text-primary" aria-hidden="true" />
                ATS text preview
              </h2>
              <div className="max-h-96 overflow-y-auto rounded-xl border border-border bg-muted/40 p-4">
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{textPreview}</p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="flex items-center text-xl font-bold text-foreground">
                <BarChart3 className="mr-2 h-5 w-5 text-primary" aria-hidden="true" />
                Job fit analysis
              </h2>
              {typeof jobFit?.matchScore === 'number' && (
                <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                  <Star className="h-4 w-4" aria-hidden="true" />
                  {jobFit.matchScore}%
                </span>
              )}
            </div>

            {isJobFitLoading ? (
              <div className="flex items-center gap-3 rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Calculating match scoring
              </div>
            ) : jobFitError ? (
              <div className="flex items-center gap-3 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">
                <AlertCircle className="h-5 w-5" aria-hidden="true" />
                {jobFitError}
              </div>
            ) : (
              <>
                {typeof jobFit?.matchScore === 'number' ? (
                  <div>
                    <div className="mb-2 flex items-center justify-between text-sm text-muted-foreground">
                      <span>Overall match score</span>
                      <span className="font-semibold text-foreground">{jobFit.matchScore}%</span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-muted">
                      <div
                        className="h-3 rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(0, jobFit.matchScore))}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Provide a target job description to generate an overall match score.
                  </p>
                )}

                <div className="space-y-3">
                  <div className="rounded-lg border border-border p-4">
                    <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-wide text-muted-foreground">
                      <span>Score breakdown</span>
                      <span>Contribution</span>
                    </div>
                    <dl className="grid gap-2 sm:grid-cols-2">
                      {breakdownItems.map(({ label, value }) => (
                        <div key={label} className="flex items-center justify-between gap-2 rounded-md bg-muted/40 px-3 py-2">
                          <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                          <dd className="text-sm font-semibold text-foreground">
                            {value !== null ? `${value}%` : 'Not assessed'}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {jobFit?.components && jobFit.components.length > SCORE_BREAKDOWN_LABELS.length && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {jobFit.components
                        .filter(({ label }) => !SCORE_BREAKDOWN_LABELS.includes(label))
                        .map(({ label, value }) => (
                          <div key={label} className="rounded-lg border border-dashed border-border/60 p-3">
                            <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
                            <p className="mt-1 text-lg font-semibold text-foreground">
                              {value !== null && value !== undefined ? `${normalizePercent(value)}%` : 'N/A'}
                            </p>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {jobFit?.matchingSkills && jobFit.matchingSkills.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-foreground">Skills already matching the role</p>
                    <div className="flex flex-wrap gap-2">
                      {jobFit.matchingSkills.map((skill) => (
                        <span key={skill} className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {jobFit?.missingSkills && jobFit.missingSkills.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-foreground">Suggested additions</p>
                    <p className="text-xs text-muted-foreground">
                      Mentioning these skills could improve the match score:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {jobFit.missingSkills.map((skill) => (
                        <span key={skill} className="rounded-full bg-destructive/10 px-3 py-1 text-xs font-medium text-destructive">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {jobFit?.notes && (
                  <div className="rounded-lg border border-dashed border-muted-foreground/30 p-3 text-sm text-muted-foreground">
                    {jobFit.notes}
                  </div>
                )}
              </>
            )}
          </div>

          {experience?.keywords && experience.keywords.length > 0 && (
            <div className="card p-6 space-y-4">
              <h2 className="flex items-center text-xl font-bold text-foreground">
                <Sparkles className="mr-2 h-5 w-5 text-primary" aria-hidden="true" />
                Keyword highlights
              </h2>
              <div className="flex flex-wrap gap-2">
                {experience.keywords.slice(0, 14).map((keyword) => (
                  <span key={keyword} className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}




