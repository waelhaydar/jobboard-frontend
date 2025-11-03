import Link from 'next/link'
import Image from 'next/image'
import type { Metadata } from 'next'
import { FileText, Sparkles, Shield } from 'lucide-react'
import AtsCheckClient from './AtsCheckClient'
import { prisma } from '../../lib/prismaClient'

export const metadata: Metadata = {
  title: 'ATS Check | JobBoard',
  description: 'Optimize your resume for Applicant Tracking Systems and stand out to employers.',
}

export default async function AtsCheckPage() {
  const now = new Date()
  const paidAd = await prisma.newsItem.findFirst({
    where: {
      displayPosition: 'MODAL',
      active: true,
      OR: [{ expiresAt: null }, { expiresAt: { gte: now } }],
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="bg-background">
      <section className="relative overflow-hidden border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="space-y-8 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              New resume insights
            </span>

            <h1 className="text-4xl md:text-5xl font-bold leading-tight text-foreground">
              Make sure your resume passes the{' '}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                ATS check
              </span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground">
              Many employers filter applications with Applicant Tracking Systems. Use our checklist to ensure
              your resume is structured, keyword-rich, and ready to land an interview.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="#ats-check-tool" className="btn btn-primary btn-lg">
                Run an ATS analysis
              </Link>
              <Link href="/jobs" className="btn btn-secondary btn-lg">
                Explore matching jobs
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        <AtsCheckClient />

        {paidAd && (
          <section className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-sm lg:max-h-72">
            <span className="absolute top-6 right-6 rounded-full bg-destructive px-4 py-1 text-xs font-semibold uppercase tracking-wide text-destructive-foreground shadow">
              Sponsored
            </span>
            <div className="grid gap-8 lg:grid-cols-[1.1fr,0.9fr] items-stretch h-full">
              <div className="p-8 md:p-10 space-y-6 flex flex-col justify-center overflow-hidden">
                <h2 className="text-3xl font-bold text-foreground md:text-4xl">
                  {paidAd.title}
                </h2>
                {paidAd.content && (
                  <p className="text-base leading-relaxed text-muted-foreground line-clamp-4">
                    {paidAd.content}
                  </p>
                )}
                <div>
                  <Link
                    href="/jobs"
                    className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90"
                  >
                    Discover open roles
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
              <div className="relative min-h-[220px] lg:h-full rounded-bl-3xl rounded-tr-3xl overflow-hidden">
                {paidAd.imageUrl ? (
                  <Image
                    src={paidAd.imageUrl}
                    alt={paidAd.title}
                    fill
                    className="object-cover"
                    sizes="(min-width: 1024px) 540px, 100vw"
                    priority={false}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground">
                    Promoted opportunity
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        <section className="bg-muted/20 rounded-3xl border border-border/60">
          <div className="px-4 sm:px-6 lg:px-8 py-16">
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  icon: FileText,
                  title: 'Structure + Formatting',
                  description:
                    'Use clear headings, consistent bullets, and a modern font so parsing systems can understand your resume.',
                },
                {
                  icon: Shield,
                  title: 'Keywords that match',
                  description:
                    'Mirror the language used in roles you are targeting. Highlight tools, certifications, and soft skills.',
                },
                {
                  icon: Sparkles,
                  title: 'Human ready',
                  description:
                    'Keep your story compelling and easy to skim once a recruiter reads it. Blend metrics with impact statements.',
                },
              ].map(({ icon: Icon, title, description }) => (
                <div key={title} className="rounded-2xl border border-border bg-card p-8 shadow-sm space-y-4">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">{title}</h2>
                  <p className="text-muted-foreground text-sm">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
