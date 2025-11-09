import type { MetadataRoute } from 'next'

const normalizeBaseUrl = (url?: string | null) =>
  url?.trim().replace(/\/$/, '')

const baseUrl =
  normalizeBaseUrl(process.env.NEXT_PUBLIC_BASE_URL) ??
  normalizeBaseUrl(process.env.NEXT_PUBLIC_APP_URL) ??
  (process.env.VERCEL_URL
    ? `https://${normalizeBaseUrl(process.env.VERCEL_URL)}`
    : 'http://localhost:3000')

const staticRoutes = [
  '/',
  '/ats-check',
  '/auth/forgot-password',
  '/auth/login',
  '/auth/reset-password',
  '/candidate/profile',
  '/chess',
  '/contact',
  '/cookie-policy',
  '/data',
  '/database',
  '/employer',
  '/employer/applications',
  '/employer/create-job',
  '/employer/join',
  '/employer/profile',
  '/mailbox',
  '/payment',
  '/pricing',
  '/privacy-policy',
  '/refund-policy',
  '/terms',
  '/jobs',
  '/admin',
  '/admin/candidates',
  '/admin/data',
  '/admin/database',
  '/admin/employers',
  '/admin/jobs',
  '/admin/news',
] as const

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()

  return staticRoutes
    .filter(path => typeof path === 'string' && path.trim().length > 0)
    .map(path => ({
      url: `${baseUrl}${path}`,
      lastModified,
      changeFrequency: path === '/' ? 'daily' : 'weekly',
      priority: path === '/' ? 1 : 0.7,
    }))
}
