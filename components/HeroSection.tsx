'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import { motion, useReducedMotion, Variants } from 'framer-motion'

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
  onOpenJoinEmployerModal
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion()

  const textVariants: Variants = {
    hidden: { opacity: 0, y: prefersReducedMotion ? 0 : 32 },
    visible: (index: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: prefersReducedMotion ? 0 : index * 0.12,
        duration: 0.6,
        ease: 'easeOut',
      },
    }),
  }

  const girlImageVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { delay: 0.6, duration: 1.2, ease: 'easeOut' },
    },
  }

  const girlMotionProps = prefersReducedMotion
    ? { initial: false }
    : { initial: 'hidden', animate: 'visible', variants: girlImageVariants }

  const stats = [
    { label: `${totalJobs.toLocaleString()} Active Jobs`, color: 'bg-primary' },
    { label: `${totalEmployers.toLocaleString()} Companies`, color: 'bg-secondary' },
    { label: `${totalCandidates.toLocaleString()} Candidates`, color: 'bg-accent' },
  ]

  return (
    <motion.section
      initial="hidden"
      animate="visible"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ backgroundImage: "url('/Hero-emp.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}
      aria-label="Hero section"
    >
      <div className="absolute inset-0 bg-black/40 z-0" aria-hidden="true" />

      <div className="absolute inset-0 z-10 pointer-events-none">
        <motion.div
          className="absolute inset-0 bg-gradient-to-tr from-primary/25 via-transparent to-secondary/20 mix-blend-screen"
          {...(!prefersReducedMotion && {
            animate: { opacity: [0.6, 0.8, 0.6], scale: [1, 1.02, 1] },
            transition: { duration: 12, repeat: Infinity, ease: 'easeInOut' },
          })}
          aria-hidden="true"
        />
        <motion.div
          className="relative h-full w-full"
          {...girlMotionProps}
        >
          <Image
            src="/girl.png"
            alt="Professional candidate ready to discover new opportunities"
            fill
            priority
            className="object-cover object-center"
          />
        </motion.div>
      </div>

      <div className="relative max-w-7xl w-full px-6 md:px-8 z-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)] items-center">
          <div className="text-left lg:max-w-3xl space-y-8">
            {/* Main Heading */}
            <motion.h1
              variants={textVariants}
              custom={0}
              className="text-6xl md:text-8xl lg:text-9xl font-bold leading-tight text-shadow-sm"
            >
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent block mb-4">
                Find Your
              </span>
              <span className="bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">
                Dream Job
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={textVariants}
              custom={1}
              className="text-xl md:text-2xl text-white/90 max-w-3xl text-shadow-sm"
            >
              Discover opportunities from <span className="font-semibold text-white">verified employers</span>
              <br />
              Local, private hiring with modern technology.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={textVariants}
              custom={2}
              className="flex flex-col sm:flex-row gap-8 justify-start items-start"
            >
              <Link
                href="/jobs"
                className="btn btn-primary btn-lg shadow-lg transition-transform duration-300 hover:-translate-y-1"
              >
                Explore Jobs
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>

              {!isEmployer && (
                <button
                  type="button"
                  onClick={onOpenJoinEmployerModal}
                  className="btn btn-secondary btn-lg shadow-lg transition-transform duration-300 hover:-translate-y-1"
                >
                  Hire Talent
                </button>
              )}
            </motion.div>

            {/* Stats */}
            <motion.div
              className="flex flex-wrap justify-start items-start gap-6 text-sm text-white/80 text-shadow-sm"
              variants={textVariants}
              custom={3}
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  className="flex items-center gap-2"
                  {...(!prefersReducedMotion && {
                    whileHover: { scale: 1.05, y: -4 },
                    transition: { type: 'spring', stiffness: 260, damping: 20 },
                  })}
                >
                  <div className={`w-2 h-2 ${stat.color} rounded-full`} aria-hidden="true" />
                  <span>{stat.label}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
