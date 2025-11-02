'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'

interface HeroSectionProps {
  totalJobs: number
  totalEmployers: number
  totalCandidates: number
  isEmployer: boolean
  isSignedIn: boolean
  onOpenJoinEmployerModal: () => void
}

export default function HeroSection({
  totalJobs,
  totalEmployers,
  totalCandidates,
  isEmployer,
  isSignedIn,
  onOpenJoinEmployerModal,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion()
  const defaultEase: [number, number, number, number] = [0.16, 1, 0.3, 1]
  const heroBackgroundAnimation = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, scale: 1.04 },
        animate: { opacity: 1, scale: 1 },
        transition: { duration: 1.1, ease: defaultEase },
      }

  const overlayAnimation = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { duration: 1.2, ease: defaultEase, delay: 0.1 },
      }

  const contentAnimation = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 32 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.8, ease: defaultEase, delay: 0.2 },
      }

  const stats = [
    { label: `${totalJobs.toLocaleString()} Active Jobs`, color: 'bg-primary' },
    { label: `${totalEmployers.toLocaleString()} Companies`, color: 'bg-secondary' },
    { label: `${totalCandidates.toLocaleString()} Candidates`, color: 'bg-accent' },
  ]

  const heroHeight = 'calc(100vh - var(--header-height, 4rem))'

  return (
    <div className= "z-[-10]" >
      <div
        className="fixed inset-x-0  overflow-hidden"
        aria-hidden="true"
        style={{
          top: 'var(--header-height, 4rem)',
          height: heroHeight,
          pointerEvents: 'none',
        }}
      >
        <motion.img
          src="/Hero-emp.png"
          alt="Hero background"
          className="w-full h-full object-cover"
          {...(!prefersReducedMotion ? heroBackgroundAnimation : {})}
        />

        <motion.div
          className="absolute inset-0"
          {...(!prefersReducedMotion ? overlayAnimation : {})}
          style={{ pointerEvents: 'none' }}
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-secondary/25 via-transparent to-secondary/20 mix-blend-screen" aria-hidden="true" />
        </motion.div>
      </div>

      <section
        className="fixed inset-x-0 z-0 flex w-full items-center justify-center overflow-hidden pt-16 pb-12 md:pt-20 md:pb-16"
        aria-label="Hero section"
        style={{
          top: 'var(--header-height, 4rem)',
          height: heroHeight,
        }}
      >
        <motion.div
          className="relative z-0 w-full max-w-7xl px-6 md:px-8"
          {...(!prefersReducedMotion ? contentAnimation : {})}
        >
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)] items-center">
            <div className="text-left lg:max-w-3xl space-y-8">
              {/* Main Heading */}
              <h1
                className="text-5xl md:text-7xl lg:text-8xl font-bold leading-tight"
              >
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent block mb-4">
                  Find Your
                </span>
                <span className="bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">
                  Dream Job
                </span>
              </h1>

              {/* Subtitle */}
              <p
                className="text-xl md:text-2xl text-white/90 max-w-3xl text-shadow-sm"
              >
                Discover opportunities from <span className="font-semibold text-accent">verified employers</span>
                <br />
                Local, private hiring with modern technology.
              </p>

              {/* CTA Buttons */}
              <div
                className="flex flex-col sm:flex-row gap-8 justify-start items-start"
              >
                <Link
                  href="/jobs"
                  className="btn btn-primary btn-lg"
                >
                  Explore Jobs
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </Link>

                {!isEmployer && (
                  <button
                    type="button"
                    onClick={onOpenJoinEmployerModal}
                    className="btn btn-secondary btn-lg"
                  >
                    Hire Talent
                  </button>
                )}
              </div>

              {/* Stats */}
              <div
                className="flex flex-wrap justify-start items-start gap-6 text-sm text-white/80 text-shadow-sm"
              >
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="flex items-center gap-2"
                  >
                    <div className={`w-2 h-2 ${stat.color} rounded-full`} aria-hidden="true" />
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>
      <div
        className="w-full"
        aria-hidden="true"
        style={{
          height: heroHeight,
          pointerEvents: 'none',
        }}
      />
</div>
  )
}
