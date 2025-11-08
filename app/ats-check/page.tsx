import Link from 'next/link'
import type { Metadata } from 'next'
import { FileText, Sparkles, Shield } from 'lucide-react'
import AtsCheckClient from './AtsCheckClient'
import GoogleAdSlot from '../../components/GoogleAdSlot'

export const metadata: Metadata = {
  title: 'Phoenix Scan™ | PhoenixHired',
  description: 'Run a Phoenix Scan™ to optimize your resume for applicant tracking systems and stand out to employers.',
}

export default function AtsCheckPage() {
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
              Make sure your resume shines with{' '}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Phoenix Scan™
              </span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground">
              Many employers filter applications with Applicant Tracking Systems. Use our checklist to ensure
              your resume is structured, keyword-rich, and ready to land an interview.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="#phoenix-scan-tool" className="btn btn-primary btn-lg">
                Run Phoenix Scan™
              </Link>
              <Link href="/jobs" className="btn btn-secondary btn-lg">
                Explore RiseBoard™
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        <AtsCheckClient />

        <section className="rounded-3xl border border-border bg-card/80 shadow-sm">
          <div className="px-4 sm:px-6 lg:px-10 py-10">
            <GoogleAdSlot slot="7106561910" />
          </div>
        </section>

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
                <div key={title} className="rounded-2xl border border-border bg-card/80 p-8 shadow-sm space-y-4">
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
