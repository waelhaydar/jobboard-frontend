'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'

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
  
  const { scrollY } = useScroll()
  const imageX = useTransform(scrollY, [0, 800], [0, -150]) // Increased scroll range and distance
  const imageY = useTransform(scrollY, [0, 800], [0, -80])  // Increased scroll range and distance

  const heroBackgroundAnimation = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, scale: 1.04 },
        animate: { opacity: 1, scale: 1 },
        transition: { duration: 1.1, ease: defaultEase },
      }

  const imageAnimation = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, x: 100, y: -100 },
        animate: { opacity: 1, x: 0, y: 0 },
        transition: { duration: 1.4, ease: defaultEase, delay: 0.3 },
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
  ] as const

  return (
    <div className="relative" aria-label="Hero section">
      {/* 🔹 Foreground (clickable content) */}
      <section
        className="fixed inset-x-0 z-0 flex w-full items-center justify-center overflow-hidden"
        aria-label="Hero section"
        style={{
          top: '0',
          height: '100%',
        }}
      >
        {/* Background Image Container constrained to max-w-7xl */}
        <div className="absolute inset-0 flex justify-center">
          <div className="w-full max-w-7xl relative">
            {/* Animated Background Image */}
            <motion.div
              className="absolute top-0 right-0 h-full w-full bg-no-repeat "
              style={{
                backgroundImage: 'url("/Phoenix.png")',
                backgroundSize: '60%',
                backgroundPosition: 'top right',
                x: imageX,
                y: imageY,
              }}
              {...(!prefersReducedMotion ? imageAnimation : {})}
            />
          </div>
        </div>
        
        <motion.div
          className="relative w-full max-w-7xl px-6 md:px-8 z-10"
          {...(!prefersReducedMotion ? contentAnimation : {})}
        >
          <div className="flex justify-start">
            <div className="text-left lg:max-w-3xl space-y-8 py-4 sm:py-8 lg:py-4 xl:py-0">

              {/* 🟢 Main Heading */}
              <h1 className="text-5xl uncialantiquaregular md:text-7xl lg:text-8xl font-bold leading-tight"> 
              <span className="text-foreground"> Find Your <br />  </span> 
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Dream Job </span>
              </h1>

              {/* Subtitle */}
              <p className="text-xl md:text-2xl text-foreground max-w-3xl">
                Discover opportunities from{' '}
                <span className="font-semibold text-accent">verified employers</span>
                <br />
                Local, private hiring with modern technology.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-8 justify-start items-start">
                <Link href="/jobs" className="btn btn-primary btn-lg">
                  Explore RiseBoard™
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
              <div className="flex flex-wrap justify-start items-start gap-6 text-sm text-foreground">
                {stats.map((stat) => (
                  <div key={stat.label} className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 ${stat.color} rounded-full`}
                      aria-hidden="true"
                    />
                    <span>{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Spacer to allow scroll past hero */}
      <div
        className="w-full"
        aria-hidden="true"
        style={{
          height: '90vh',
          pointerEvents: 'none',
        }}
      />
    </div>
  )
}