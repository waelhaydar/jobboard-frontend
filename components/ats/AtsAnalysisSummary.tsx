import { Mail, Phone, Linkedin, MapPin, Briefcase, GraduationCap, Target, Sparkles, Star, BarChart3, CheckCircle2, AlertCircle, Info, BookOpen, Loader2, User } from 'lucide-react'
import { cn } from '../../lib/utils'
import type { ReactNode } from 'react'


export const ATS_API_DEFAULT_BASE = 'https://jobboard-backend-ht5v.onrender.com'
// Fly URL (rolled back): https://jobboard-backend-silz4a.fly.dev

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
    matching_positions?: string[]
    matchingPositions?: string[]
    job_title_match?: boolean | null
    jobTitleMatch?: boolean | null
  } | null
  meta?: Record<string, any> | null
  semantic_score?: number | null
  semantic_notes?: string | null
  accomplishment_score?: number | null
  taxonomy_alignment?: Record<string, any>
  role_alignment?: {
    status?: string
    match_percentage?: number | null
    matchPercentage?: number | null
    job_title?: string | null
    jobTitle?: string | null
    matches?: Array<{ position: string; overlap?: string[]; match_ratio?: number | null }>
    note?: string | null
  } | null
  roleAlignment?: {
    status?: string
    match_percentage?: number | null
    matchPercentage?: number | null
    job_title?: string | null
    jobTitle?: string | null
    matches?: Array<{ position: string; overlap?: string[]; match_ratio?: number | null; matchRatio?: number | null }>
    note?: string | null
  } | null
}

export interface CvSemanticMatch {
  overall?: number | null
  components?: Record<string, number | null>
  method?: string | null
  highlights?: string[]
}

export interface CvAccomplishment {
  type: string
  score: number
  snippet: string
  categories?: string[]
}

export interface CvTaxonomyHit {
  canonical_skill: string
  category: string
  cluster?: string
  confidence?: number
  source_phrase?: string
}

export interface CvRecommendation {
  target_id: string
  target_type: string
  title: string
  location?: string | null
  score: number
  rationale?: string[]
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
  semantic_match?: CvSemanticMatch | null
  accomplishments?: CvAccomplishment[]
  taxonomy_hits?: CvTaxonomyHit[]
  recommendations?: CvRecommendation[]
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

export interface BackendJobFitMetaEntry {
  label?: string
  value: number | null
  weight?: number | null
  status?: string | null
  highlight?: string | null
  note?: string | null
  bucket?: string | null
  severity?: 'low' | 'medium' | 'high' | string | null
  candidate?: string | number | null
  candidateLabel?: string | null
  required?: string | number | null
  requiredLabel?: string | null
  [key: string]: unknown
}

export interface AtsSummaryJobFitMetaEntry extends BackendJobFitMetaEntry {}

export interface RoleAlignmentMatch {
  position: string
  overlap?: string[]
  matchRatio?: number | null
}

export interface RoleAlignmentSummary {
  status?: string | null
  matchPercentage?: number | null
  jobTitle?: string | null
  matches?: RoleAlignmentMatch[]
  note?: string | null
}

export interface AtsSummaryJobFit {
  matchScore?: number | null
  scoreLabel?: string
  components?: AtsSummaryJobFitComponent[]
  matchingSkills?: string[]
  missingSkills?: string[]
  notes?: string | null
  meta?: Record<string, AtsSummaryJobFitMetaEntry>
  rawBackendMeta?: Record<string, BackendJobFitMetaEntry> | null
  semanticScore?: number | null
  semanticNotes?: string | null
  accomplishmentScore?: number | null
  taxonomyAlignment?: Record<string, any> | null
  roleAlignment?: RoleAlignmentSummary | null
  matchingPositions?: string[]
  jobTitleMatch?: boolean | null
}

export interface AtsSummaryData {
  basicInfo?: CvBasicInfo | null
  experience?: AtsSummaryExperience | null
  skills?: AtsSummarySkills | null
  jobFit?: AtsSummaryJobFit | null
  semanticMatch?: CvSemanticMatch | null
  accomplishments?: CvAccomplishment[]
  taxonomyHits?: CvTaxonomyHit[]
  recommendations?: CvRecommendation[]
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

const parseJsonArray = (value: string | any[] | null | undefined): any[] => {
  if (!value) return []
  if (Array.isArray(value)) return value
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

const EDUCATION_LABELS: Record<string, string> = {
  high_school: 'High School',
  diploma: 'Diploma',
  associate: 'Associate',
  bachelor: 'Bachelor',
  masters: 'Masters',
  phd: 'PhD',
}

const EDUCATION_KEYWORDS: Record<string, string[]> = {
  phd: ['phd', 'ph.d', 'doctorate', 'doctoral'],
  masters: ['master', 'm.s', 'm.a', 'msc', 'm.sc'],
  bachelor: ['bachelor', 'b.s', 'b.a', 'bs', 'ba'],
  associate: ['associate', 'a.s', 'a.a'],
  diploma: ['diploma'],
  high_school: ['high school', 'ged', 'technical diploma', 'technical education', 'vocational', 'bt', 'bt3', 'brevet technique'],
}

const CAREER_LEVEL_PRIORITY = ['Junior', 'Mid-Level', 'Senior'] as const

const CAREER_LEVEL_KEYWORDS: { keyword: RegExp; level: typeof CAREER_LEVEL_PRIORITY[number] }[] = [
  { keyword: /\b(senior|lead|manager|principal|head)\b/i, level: 'Senior' },
  { keyword: /\b(junior|entry|intern|assistant)\b/i, level: 'Junior' },
]

const CAREER_LEVEL_INDEX: Record<string, number> = {
  junior: 0,
  'junior-level': 0,
  'entry level': 0,
  'mid-level': 1,
  midlevel: 1,
  mid: 1,
  'middle management': 1,
  senior: 2,
  manager: 2,
  leadership: 2,
}

const EXPERIENCE_PATTERNS: RegExp[] = [
  /(\d+)\+?\s*years?\s*(?:of)?\s*experience/gi,
  /experience\s*:\s*(\d+)\+?\s*years?/gi,
  /(\d+)\s*-\s*(\d+)\s*years?\s*experience/gi,
  /(\d+)yr/gi,
  /(\d+)\s*years?/gi,
]

const formatEducationLevel = (level: string | null | undefined): string | null => {
  if (!level) return null
  return EDUCATION_LABELS[level] ?? level.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
}

const normalizeCareerLevel = (level: string | null | undefined): string | null => {
  if (!level) return null
  const normalized = level.toLowerCase()
  if (normalized.includes('senior') || normalized.includes('manager') || normalized.includes('lead')) {
    return 'Senior'
  }
  if (normalized.includes('junior') || normalized.includes('entry') || normalized.includes('intern')) {
    return 'Junior'
  }
  if (normalized.includes('mid') || normalized.includes('intermediate')) {
    return 'Mid-Level'
  }
  return level.replace(/\b\w/g, (char) => char.toUpperCase())
}

const detectRequiredEducation = (description: string | null | undefined): string | null => {
  if (!description) return null
  const text = description.toLowerCase()
  for (const [level, keywords] of Object.entries(EDUCATION_KEYWORDS)) {
    if (keywords.some((keyword) => text.includes(keyword))) {
      return level
    }
  }
  return null
}

const detectRequiredCareerLevel = (description: string | null | undefined): string | null => {
  if (!description) return null
  for (const { keyword, level } of CAREER_LEVEL_KEYWORDS) {
    if (keyword.test(description)) {
      return level
    }
  }
  return null
}

const detectRequiredExperience = (description: string | null | undefined): number | null => {
  if (!description) return null
  const matches: number[] = []
  for (const pattern of EXPERIENCE_PATTERNS) {
    const iterator = description.matchAll(pattern)
    for (const match of iterator) {
      if (!match) continue
      if (match[2]) {
        matches.push(Number(match[2]))
      } else if (match[1]) {
        matches.push(Number(match[1]))
      }
    }
  }
  if (!matches.length) return null
  return Math.max(...matches)
}

const normalizeEducationRequirement = (value: string | null | undefined): string | null => {
  if (!value) return null
  return value.toLowerCase()
}

const normalizeCareerRequirement = (value: string | null | undefined): string | null => {
  if (!value) return null
  switch (value) {
    case 'JUNIOR':
      return 'Junior'
    case 'MID':
      return 'Mid-Level'
    case 'SENIOR':
      return 'Senior'
    default:
      return value
  }
}

const EDUCATION_LEVEL_ORDER = ['high_school', 'diploma', 'associate', 'bachelor', 'masters', 'phd']

const formatYears = (value: number | null | undefined): string | null => {
  if (value === null || value === undefined) return null
  return `${value} year${value === 1 ? '' : 's'}`
}

const compareEducationLevels = (candidate: string | null | undefined, required: string | null | undefined): number | null => {
  if (!candidate || !required) return null
  const candidateIndex = EDUCATION_LEVEL_ORDER.indexOf(candidate)
  const requiredIndex = EDUCATION_LEVEL_ORDER.indexOf(required)
  if (candidateIndex === -1 || requiredIndex === -1) return null
  if (candidateIndex === requiredIndex) return 0
  return candidateIndex > requiredIndex ? 1 : -1
}

const careerLevelIndex = (level: string | null | undefined): number | null => {
  if (!level) return null
  const normalized = level.toLowerCase().replace(/\s+/g, ' ').trim()
  return CAREER_LEVEL_INDEX[normalized] ?? null
}

const SCORE_WEIGHTS: Record<keyof typeof HUMANIZED_LABELS, number> = {
  skills: 0.4,
  experience: 0.3,
  education: 0.15,
  career_level: 0.15,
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
          notes: jobFit ? null : 'Unable to calculate PhoenixMatch Score™ for this description.',
          meta: (jobFit?.meta ?? undefined) as Record<string, AtsSummaryJobFitMetaEntry> | undefined,
          rawBackendMeta: jobFit?.meta ?? null,
          semanticScore: normalizePercent(jobFit?.semantic_score),
          semanticNotes: jobFit?.semantic_notes ?? null,
          accomplishmentScore: jobFit?.accomplishment_score ?? null,
          taxonomyAlignment: jobFit?.taxonomy_alignment ?? null,
          roleAlignment: jobFit?.role_alignment
            ? {
                status: jobFit.role_alignment.status ?? null,
                matchPercentage: normalizePercent(
                  (jobFit.role_alignment.matchPercentage ?? jobFit.role_alignment.match_percentage) ?? null,
                ),
                jobTitle: jobFit.role_alignment.job_title ?? jobFit.role_alignment.jobTitle ?? null,
                matches: Array.isArray(jobFit.role_alignment.matches)
                  ? jobFit.role_alignment.matches.map((entry: any) => ({
                      position: entry.position ?? '',
                      overlap: Array.isArray(entry.overlap) ? entry.overlap : [],
                      matchRatio:
                        typeof entry.match_ratio === 'number'
                          ? entry.match_ratio
                          : typeof entry.matchRatio === 'number'
                          ? entry.matchRatio
                          : null,
                    }))
                  : [],
                note: jobFit.role_alignment.note ?? null,
              }
            : null,
          matchingPositions: uniqueList(jobFit?.matching_details?.matching_positions ?? []),
          jobTitleMatch: jobFit?.matching_details?.job_title_match ?? null,
        }
      : {
          matchScore: null,
          components: [],
          matchingSkills: [],
          missingSkills: [],
          notes: 'Add a target job description to see ATS match scoring and skill suggestions.',
          meta: undefined,
          rawBackendMeta: null,
          semanticScore: null,
          semanticNotes: null,
          accomplishmentScore: null,
          taxonomyAlignment: null,
          roleAlignment: null,
          matchingPositions: [],
          jobTitleMatch: null,
        },
    semanticMatch: response.analysis.semantic_match ?? null,
    accomplishments: response.analysis.accomplishments ?? [],
    taxonomyHits: response.analysis.taxonomy_hits ?? [],
    recommendations: response.analysis.recommendations ?? [],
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

  const parseJsonValue = (value: any) => {
    if (!value) return null
    if (typeof value === 'string') {
      try {
        return JSON.parse(value)
      } catch {
        return null
      }
    }
    return value
  }

  const totalSkillsCount = application.totalSkills ?? (hardSkills.length + softSkills.length || fallbackSkills.length)
  const jobDescription: string = application.job?.description ?? ''

  const matchingSkillsList = uniqueList(jobFitDetails?.matchingSkills ?? [])
  const missingSkillsList = uniqueList(jobFitDetails?.missingSkills ?? [])
  const totalTargetSkills = matchingSkillsList.length + missingSkillsList.length

  const semanticMatchData = parseJsonValue(application.semanticMatch ?? application.semantic_match)
  const accomplishmentsList = parseJsonArray(application.accomplishmentsData ?? application.accomplishments)
  const taxonomyHitsList = parseJsonArray(application.taxonomyHits ?? application.taxonomy_hits)
  const recommendationsList = parseJsonArray(application.recommendations ?? application.recommendationsData)
  const taxonomyAlignmentValue = parseJsonValue(application.taxonomyAlignment ?? application.taxonomy_alignment)
  const accomplishmentScoreValue =
    typeof application.accomplishmentScore === 'number' ? application.accomplishmentScore : null
  const semanticScoreValue =
    typeof application.semanticScore === 'number'
      ? application.semanticScore
      : typeof semanticMatchData?.overall === 'number'
      ? semanticMatchData.overall
      : null
  const semanticNotesValue =
    application.semanticNotes ??
    (Array.isArray(semanticMatchData?.highlights) ? semanticMatchData.highlights.join(', ') : null)
  const roleAlignmentData = parseJsonValue(application.roleAlignment)

  const candidateEducation = application.educationLevel ?? null
  const candidateCareerLevelRaw = application.careerLevel ?? null
  const candidateCareerLevel = normalizeCareerLevel(candidateCareerLevelRaw)
  const candidateExperienceYears = typeof application.yearsExperience === 'number' ? application.yearsExperience : null

  const storedRequiredEducation = normalizeEducationRequirement(application.job?.requiredEducationLevel ?? null)
  const storedRequiredCareerLevel = normalizeCareerRequirement(application.job?.requiredCareerLevel ?? null)
  const storedRequiredExperienceYears =
    typeof application.job?.requiredYearsExperience === 'number' ? application.job.requiredYearsExperience : null

  const requiredEducation = storedRequiredEducation ?? detectRequiredEducation(jobDescription)
  const requiredCareerLevel = storedRequiredCareerLevel ?? detectRequiredCareerLevel(jobDescription)
  const requiredExperienceYears = storedRequiredExperienceYears ?? detectRequiredExperience(jobDescription)

  const requiredEducationDisplay = requiredEducation ? formatEducationLevel(requiredEducation) : null
  const requiredCareerDisplay = requiredCareerLevel ?? null

  let skillsValue =
    typeof jobFitDetails?.matchPercentage === 'number'
      ? normalizePercent(jobFitDetails.matchPercentage)
      : null
  if (skillsValue === null && totalTargetSkills) {
    skillsValue = Math.round((matchingSkillsList.length / totalTargetSkills) * 100)
  }
  const skillsMeta: AtsSummaryJobFitMetaEntry = {
    label: 'Skills alignment',
    value: skillsValue,
    candidate: totalTargetSkills ? `${matchingSkillsList.length}` : null,
    candidateLabel: 'Matched skills',
    required: totalTargetSkills ? `${totalTargetSkills}` : null,
    requiredLabel: 'Target keywords',
    status: totalTargetSkills
      ? matchingSkillsList.length === totalTargetSkills
        ? 'match'
        : matchingSkillsList.length === 0
        ? 'gap'
        : 'partial'
      : 'unknown',
    note: totalTargetSkills
      ? `Matched ${matchingSkillsList.length} of ${totalTargetSkills} job keywords extracted from the description.`
      : 'No recognizable skill keywords were extracted from the job description.',
  }

  let experienceValue =
    application.experienceRelatedToJob !== null && application.experienceRelatedToJob !== undefined
      ? normalizePercent(application.experienceRelatedToJob)
      : null
  let experienceStatus: AtsSummaryJobFitMetaEntry['status'] = 'unknown'
  let experienceNote: string | null = null
  if (candidateExperienceYears !== null && requiredExperienceYears !== null) {
    if (requiredExperienceYears === 0) {
      experienceValue = 100
      experienceStatus = 'match'
      experienceNote = 'No minimum experience required for this role.'
    } else {
      const ratio = candidateExperienceYears / requiredExperienceYears
      const percent = Math.round(Math.min(1, ratio) * 100)
      if (experienceValue === null) {
        experienceValue = percent
      }
      experienceStatus = ratio >= 1 ? 'match' : 'gap'
      experienceNote =
        ratio >= 1
          ? `${formatYears(candidateExperienceYears)} in the CV vs requirement of ${formatYears(requiredExperienceYears)}.`
          : `Requires ${formatYears(requiredExperienceYears)}; CV shows ${formatYears(candidateExperienceYears)}.`
    }
  } else if (requiredExperienceYears !== null && candidateExperienceYears === null) {
    experienceStatus = 'missing'
    experienceNote = `Job description requires ${formatYears(requiredExperienceYears)}, but the CV does not specify total experience.`
  } else if (candidateExperienceYears !== null && requiredExperienceYears === null) {
    experienceValue = null
    experienceStatus = 'unknown'
    experienceNote = 'Job description does not specify years of experience.'
  } else {
    experienceNote = 'No experience information detected in CV or job description.'
  }
  const experienceMeta: AtsSummaryJobFitMetaEntry = {
    label: 'Experience alignment',
    value: experienceValue,
    candidate: formatYears(candidateExperienceYears),
    candidateLabel: 'CV',
    required: formatYears(requiredExperienceYears),
    requiredLabel: 'Job requirement',
    status: experienceStatus,
    note: experienceNote,
  }

  const educationComparison = compareEducationLevels(candidateEducation, requiredEducation)
  let educationValue: number | null = null
  let educationStatus: AtsSummaryJobFitMetaEntry['status'] = 'unknown'
  let educationNote: string | null = null
  if (candidateEducation && requiredEducation) {
    const meets = (educationComparison ?? -1) >= 0
    educationValue = meets ? 100 : 0
    educationStatus = meets ? 'match' : 'gap'
    educationNote = meets
      ? `${formatEducationLevel(candidateEducation)} in the CV meets the ${requiredEducationDisplay ?? formatEducationLevel(requiredEducation)} requirement.`
      : `${requiredEducationDisplay ?? formatEducationLevel(requiredEducation)} required; CV lists ${formatEducationLevel(candidateEducation)}.`
  } else if (requiredEducation && !candidateEducation) {
    educationStatus = 'missing'
    educationNote = `${requiredEducationDisplay ?? formatEducationLevel(requiredEducation)} required, but the CV does not list an education credential.`
  } else if (!requiredEducation && candidateEducation) {
    educationNote = 'Job description does not specify required education.'
  } else {
    educationNote = 'No education information detected in CV or job description.'
  }
  const educationMeta: AtsSummaryJobFitMetaEntry = {
    label: 'Education alignment',
    value: educationValue,
    candidate: candidateEducation ? formatEducationLevel(candidateEducation) : null,
    candidateLabel: 'CV',
    required: requiredEducationDisplay,
    requiredLabel: 'Job requirement',
    status: educationStatus,
    note: educationNote,
  }

  const candidateCareerDisplay = candidateCareerLevel ?? candidateCareerLevelRaw ?? null
  const candidateCareerIdx = careerLevelIndex(candidateCareerLevel)
  const requiredCareerIdx = careerLevelIndex(requiredCareerLevel)
  let careerValue: number | null = null
  let careerStatus: AtsSummaryJobFitMetaEntry['status'] = 'unknown'
  let careerNote: string | null = null
  if (candidateCareerIdx !== null && requiredCareerIdx !== null) {
    const meets = candidateCareerIdx >= requiredCareerIdx
    careerValue = meets ? 100 : 0
    careerStatus = meets ? 'match' : 'gap'
    careerNote = meets
      ? `${candidateCareerDisplay ?? 'CV'} level in the resume meets the ${requiredCareerDisplay ?? 'role'} expectation.`
      : `${requiredCareerDisplay ?? 'The role'} expects ${requiredCareerDisplay ?? 'a defined'} level; the CV indicates ${candidateCareerDisplay ?? 'an unspecified level'}.`
  } else if (requiredCareerIdx !== null && candidateCareerIdx === null) {
    careerStatus = 'missing'
    careerNote = `${requiredCareerLevel ?? 'The role'} expects a defined career level, but the CV did not identify one.`
  } else if (candidateCareerIdx !== null && requiredCareerIdx === null) {
    careerNote = 'Job description does not specify a career level.'
  } else {
    careerNote = 'No career level information detected in CV or job description.'
  }
  const careerMeta: AtsSummaryJobFitMetaEntry = {
    label: 'Career level alignment',
    value: careerValue,
    candidate: candidateCareerDisplay,
    candidateLabel: 'CV',
    required: requiredCareerDisplay,
    requiredLabel: 'Job requirement',
    status: careerStatus,
    note: careerNote,
  }

  const components: AtsSummaryJobFitComponent[] = []
  if (skillsMeta.value !== null && skillsMeta.value !== undefined) {
    components.push({
      label: 'Skills alignment',
      value: skillsMeta.value,
    })
  }
  if (experienceMeta.value !== null && experienceMeta.value !== undefined) {
    components.push({
      label: 'Experience alignment',
      value: experienceMeta.value,
    })
  }
  if (educationMeta.value !== null && educationMeta.value !== undefined) {
    components.push({
      label: 'Education alignment',
      value: educationMeta.value,
    })
  }
  if (careerMeta.value !== null && careerMeta.value !== undefined) {
    components.push({
      label: 'Career level alignment',
      value: careerMeta.value,
    })
  }

  const jobFitMeta: Record<string, AtsSummaryJobFitMetaEntry> = {
    skills: skillsMeta,
    experience: experienceMeta,
    education: educationMeta,
    career_level: careerMeta,
  }

  const deriveNormalized = (key: keyof typeof SCORE_WEIGHTS): number | null => {
    const entry = jobFitMeta[key]
    if (!entry) return null
    if (entry.value === null || entry.value === undefined) return null
    return entry.value / 100
  }

  let weightedScore = 0
  let appliedWeight = 0
  ;(Object.keys(SCORE_WEIGHTS) as Array<keyof typeof SCORE_WEIGHTS>).forEach((key) => {
    const normalizedValue = deriveNormalized(key)
    if (normalizedValue !== null) {
      const weight = SCORE_WEIGHTS[key]
      weightedScore += normalizedValue * weight
      appliedWeight += weight
    }
  })

  const derivedOverallScore = appliedWeight > 0 ? Math.round((weightedScore / appliedWeight) * 100) : null
  const backendMatchScore = normalizePercent(application.score)
  const finalMatchScore = backendMatchScore ?? derivedOverallScore

  let jobFitNotes = jobFitDetails?.notes ?? null
  if (!jobFitNotes && backendMatchScore !== null && derivedOverallScore !== null && backendMatchScore !== derivedOverallScore) {
    jobFitNotes =
      'Overall PhoenixMatch Score™ comes from the ATS engine; component breakdown reflects stored job requirements.'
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
      matchScore: finalMatchScore,
      components,
      matchingSkills: matchingSkillsList,
      missingSkills: missingSkillsList,
      notes: jobFitNotes,
      meta: jobFitMeta,
      rawBackendMeta: jobFitMeta,
      semanticScore: normalizePercent(semanticScoreValue),
      semanticNotes: semanticNotesValue,
      accomplishmentScore: accomplishmentScoreValue,
      taxonomyAlignment: taxonomyAlignmentValue,
      roleAlignment: roleAlignmentData
        ? {
            status: roleAlignmentData.status ?? null,
            matchPercentage: normalizePercent(
              (roleAlignmentData.matchPercentage ?? roleAlignmentData.match_percentage) ?? null,
            ),
            jobTitle: roleAlignmentData.jobTitle ?? roleAlignmentData.job_title ?? null,
            matches: Array.isArray(roleAlignmentData.matches)
              ? roleAlignmentData.matches.map((entry: any) => ({
                  position: entry.position ?? '',
                  overlap: Array.isArray(entry.overlap) ? entry.overlap : [],
                  matchRatio:
                    typeof entry.match_ratio === 'number'
                      ? entry.match_ratio
                      : typeof entry.matchRatio === 'number'
                      ? entry.matchRatio
                      : null,
                }))
              : [],
            note: roleAlignmentData.note ?? null,
          }
        : null,
      matchingPositions: uniqueList(
        Array.isArray(roleAlignmentData?.matches)
          ? (roleAlignmentData.matches as any[])
              .map((entry) => (entry?.position ?? '').toString().trim())
              .filter(Boolean)
          : [],
      ),
      jobTitleMatch: roleAlignmentData
        ? roleAlignmentData.status === 'match' || roleAlignmentData.status === 'partial'
        : null,
    },
    semanticMatch: semanticMatchData ?? (semanticScoreValue !== null ? { overall: semanticScoreValue } : null),
    accomplishments: accomplishmentsList,
    taxonomyHits: taxonomyHitsList,
    recommendations: recommendationsList,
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

function AdvancedInsightsCard({
  semanticMatch,
  accomplishments,
  taxonomyHits,
  recommendations,
  roleAlignment,
}: {
  semanticMatch: CvSemanticMatch | null
  accomplishments: CvAccomplishment[]
  taxonomyHits: CvTaxonomyHit[]
  recommendations: CvRecommendation[]
  roleAlignment: RoleAlignmentSummary | null | undefined
}) {
  const hasSemantic = !!(semanticMatch && typeof semanticMatch.overall === 'number')
  const hasAccomplishments = accomplishments.length > 0
  const hasTaxonomy = taxonomyHits.length > 0
  const hasRecommendations = recommendations.length > 0
  const normalizedRoleAlignmentScore =
    roleAlignment?.matchPercentage !== undefined && roleAlignment?.matchPercentage !== null
      ? normalizePercent(roleAlignment.matchPercentage)
      : null
  const hasRoleAlignment =
    !!roleAlignment &&
    ((normalizedRoleAlignmentScore !== null && !Number.isNaN(normalizedRoleAlignmentScore)) ||
      (roleAlignment.matches && roleAlignment.matches.length > 0) ||
      !!roleAlignment.note)

  if (!hasSemantic && !hasAccomplishments && !hasTaxonomy && !hasRecommendations && !hasRoleAlignment) return null

  const topAccomplishments = accomplishments.slice(0, 3)
  const clusterSummary = Array.from(new Set(taxonomyHits.map((hit) => hit.cluster || hit.category))).filter(Boolean)
  const recommendationList = recommendations.slice(0, 3)

  return (
    <div className="card space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center text-xl font-bold text-foreground">
          <Info className="mr-2 h-5 w-5 text-primary" aria-hidden="true" />
          Advanced Insights
        </h2>
        <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">New</span>
      </div>

      {hasSemantic && (
        <div className="rounded-lg border border-border/60 bg-muted/30 p-4">
          <p className="text-sm font-semibold text-foreground">Semantic similarity</p>
          <p className="text-2xl font-bold text-primary">
            {semanticMatch?.overall !== undefined && semanticMatch?.overall !== null
              ? normalizePercent(semanticMatch.overall)
              : 'N/A'}
          </p>
          {semanticMatch?.highlights?.length ? (
            <p className="text-xs text-muted-foreground">
              Shared concepts: {semanticMatch.highlights.slice(0, 5).join(', ')}
            </p>
          ) : null}
        </div>
      )}

      {hasRoleAlignment && (
        <div className="rounded-lg border border-border/60 bg-muted/30 p-4">
          <p className="text-sm font-semibold text-foreground">Role alignment</p>
          <p className="text-2xl font-bold text-primary">
            {normalizedRoleAlignmentScore !== null && !Number.isNaN(normalizedRoleAlignmentScore)
              ? `${normalizedRoleAlignmentScore}%`
              : 'N/A'}
          </p>
          {roleAlignment?.note && (
            <p className="text-xs text-muted-foreground">{roleAlignment.note}</p>
          )}
          {roleAlignment?.matches && roleAlignment.matches.length > 0 && (
            <div className="mt-3 space-y-2">
              {roleAlignment.matches.slice(0, 3).map((match, index) => (
                <div key={`${match.position}-${index}`} className="rounded-md bg-background/70 p-3 text-xs text-muted-foreground">
                  <div className="font-medium text-foreground">{match.position}</div>
                  {match.overlap && match.overlap.length > 0 && (
                    <div>Overlap: {match.overlap.join(', ')}</div>
                  )}
                  {typeof match.matchRatio === 'number' && (
                    <div>Similarity: {Math.round(match.matchRatio * 100)}%</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {hasAccomplishments && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Notable accomplishments</p>
          <div className="space-y-2">
            {topAccomplishments.map((item, index) => (
              <div key={`${item.snippet}-${index}`} className="rounded-md bg-muted/30 p-3 text-xs text-muted-foreground">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-foreground">{item.type.replace(/_/g, ' ')}</span>
                  <span className="text-primary font-semibold">{Math.round(item.score * 100)}%</span>
                </div>
                <p className="mt-1 leading-relaxed">{item.snippet}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasTaxonomy && (
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">Taxonomy alignment</p>
          <p className="text-xs text-muted-foreground">
            Matched clusters: {clusterSummary.length ? clusterSummary.join(', ') : 'N/A'}
          </p>
        </div>
      )}

      {hasRecommendations && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Suggested opportunities</p>
          <div className="space-y-2">
            {recommendationList.map((rec) => (
              <div key={rec.target_id} className="rounded-md border border-dashed border-border/60 p-3">
                <p className="text-sm font-medium text-foreground">{rec.title}</p>
                <p className="text-xs text-muted-foreground">{rec.location ?? 'Location flexible'}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Score: {Math.round(rec.score * 100)}%
                  {rec.rationale?.length ? ` · ${rec.rationale.slice(0, 3).join(', ')}` : ''}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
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
  const derivedSemanticMatch =
    data.semanticMatch ??
    (jobFit?.semanticScore !== null && jobFit?.semanticScore !== undefined
      ? {
          overall: jobFit.semanticScore,
          components: { hybrid: jobFit.semanticScore ?? null },
          method: 'hybrid',
          highlights: jobFit.semanticNotes
            ? jobFit.semanticNotes.split(',').map((item) => item.trim()).filter(Boolean)
            : [],
        }
      : null)
  const accomplishments = data.accomplishments ?? []
  const taxonomyHits = data.taxonomyHits ?? []
  const recommendations = data.recommendations ?? []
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
  const BREAKDOWN_META_KEYS: Record<string, keyof typeof HUMANIZED_LABELS> = {
    'Skills alignment': 'skills',
    'Experience alignment': 'experience',
    'Education alignment': 'education',
    'Career level alignment': 'career_level',
  }
  const breakdownItems = SCORE_BREAKDOWN_LABELS.map((label) => {
    const metaKey = BREAKDOWN_META_KEYS[label]
    const metaEntry = metaKey && jobFit?.meta ? jobFit.meta[metaKey] : undefined
    const componentValue = componentMap.has(label) ? normalizePercent(componentMap.get(label)) : null
    const value = metaEntry && metaEntry.value !== undefined ? metaEntry.value : componentValue
    const weight = metaKey ? SCORE_WEIGHTS[metaKey] ?? null : null
    return { label, value, meta: metaEntry, weight }
  })

  const formatMetaValue = (value: string | number | null | undefined, fallback = 'Not provided') => {
    if (value === null || value === undefined) return fallback
    if (typeof value === 'number') return value.toString()
    const trimmed = value.trim()
    return trimmed.length ? trimmed : fallback
  }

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
                    <p className="text-lg font-semibold text-accent">{formatEducationLevel(experience.educationLevel) ?? experience.educationLevel}</p>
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

        {/*  {showTextPreview && textPreview && (
            <div className="card p-6">
              <h2 className="mb-4 flex items-center text-xl font-bold text-foreground">
                <BookOpen className="mr-2 h-5 w-5 text-primary" aria-hidden="true" />
                ATS text preview
              </h2>
              <div className="max-h-96 overflow-y-auto rounded-xl border border-border bg-muted/40 p-4 scroll-primary relative"           onMouseDown={(e) => e.stopPropagation()}
          onWheel={(e) => e.stopPropagation()}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground ">{textPreview}</p>
              </div>
            </div>
          )} */}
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
                Calculating PhoenixMatch Score™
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
                      <span>Overall PhoenixMatch Score™</span>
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
                    Provide a target job description to generate an overall PhoenixMatch Score™.
                  </p>
                )}

                <div className="space-y-3">
                  <div className="rounded-lg border border-border p-4">
                    <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-wide text-muted-foreground">
                      <span>Score breakdown</span>
                      <span>Score</span>
                    </div>
                    <dl className="grid gap-3">
                      {breakdownItems.map(({ label, value, meta, weight }) => {
                        const status = meta?.status
                        let statusLabel: string | null = null
                        let statusClass = ''
                        switch (status) {
                          case 'match':
                            statusLabel = 'Meets requirement'
                            statusClass = 'bg-emerald-100 text-emerald-700'
                            break
                          case 'gap':
                            statusLabel = 'Below requirement'
                            statusClass = 'bg-rose-100 text-rose-700'
                            break
                          case 'missing':
                            statusLabel = 'Missing data'
                            statusClass = 'bg-amber-100 text-amber-700'
                            break
                          case 'partial':
                            statusLabel = 'Partial match'
                            statusClass = 'bg-blue-100 text-blue-700'
                            break
                          default:
                            statusLabel = null
                            statusClass = ''
                        }
                        return (
                          <div key={label} className="rounded-lg border border-border/60 bg-muted/10 p-3">
                            <div className="flex items-center justify-between gap-2">
                              <dt className="text-xs font-medium text-muted-foreground flex items-center gap-2">
                                {label}
                                {statusLabel && (
                                  <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold', statusClass)}>
                                    {statusLabel}
                                  </span>
                                )}
                              </dt>
                              <dd className="text-right text-sm font-semibold text-foreground">
                                {value !== null && value !== undefined ? `${value}%` : 'Not assessed'}
                                {typeof weight === 'number' && !Number.isNaN(weight) && (
                                  <div className="text-[10px] font-normal uppercase tracking-wide text-muted-foreground">
                                    Weight {Math.round(weight * 100)}%
                                  </div>
                                )}
                              </dd>
                            </div>
                            {meta && (
                              <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                                {(meta.candidate !== undefined || meta.required !== undefined) && (
                                  <div>
                                    {(meta.candidateLabel ?? 'CV')}: {formatMetaValue(meta.candidate)}
                                    {(meta.required !== undefined || meta.requiredLabel) && (
                                      <>
                                        {' - '}
                                        {(meta.requiredLabel ?? 'Requirement')}: {formatMetaValue(meta.required, 'Not specified')}
                                      </>
                                    )}
                                  </div>
                                )}
                                {meta.note && <div>{meta.note}</div>}
                              </div>
                            )}
                          </div>
                        )
                      })}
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
                      Mentioning these skills could improve the PhoenixMatch Score™:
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

          <AdvancedInsightsCard
            semanticMatch={derivedSemanticMatch}
            accomplishments={accomplishments}
            taxonomyHits={taxonomyHits}
            recommendations={recommendations}
            roleAlignment={jobFit?.roleAlignment ?? null}
          />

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
