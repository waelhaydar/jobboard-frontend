import type { MetadataRoute } from 'next'
import { prisma } from './../lib/prismaClient'  // adjust if needed

const normalizeBaseUrl = (url?: string | null) =>
  url?.trim().replace(/\/$/, '')

const baseUrl =
  normalizeBaseUrl(process.env.NEXT_PUBLIC_BASE_URL) ??
  normalizeBaseUrl(process.env.NEXT_PUBLIC_APP_URL) ??
  (process.env.VERCEL_URL
    ? `https://${normalizeBaseUrl(process.env.VERCEL_URL)}`
    : 'http://localhost:3000')

// ✅ ONLY PUBLIC STATIC PAGES
const staticPublicRoutes = [
  '/',
  '/jobs',
  '/contact',
  '/pricing',
  '/privacy-policy',
  '/terms',
  '/refund-policy',
  '/cookie-policy'
] as const

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date()

  // ✅ 1. STATIC ROUTES
  const staticPages = staticPublicRoutes.map(path => ({
    url: `${baseUrl}${path}`,
    lastModified,
    changeFrequency: path === '/' ? 'daily' : 'weekly',
    priority: path === '/' ? 1.0 : 0.8,
  }))

  // ✅ 2. DYNAMIC JOB ROUTES
  const jobs = await prisma.job.findMany({
    select: { slug: true, createdAt: true }
  })

  const jobPages = jobs.map(job => ({
    url: `${baseUrl}/jobs/${job.slug}`,
    lastModified: job.createdAt ?? lastModified,
    changeFrequency: 'weekly',
    priority: 0.9,
  }))

return [
  ...staticPages.map(page => ({
    ...page,
    changeFrequency: page.changeFrequency as 'daily' | 'weekly',
  })),
  ...jobPages.map(job => ({
    ...job,
    changeFrequency: 'weekly' as const,
  })),
]
}
