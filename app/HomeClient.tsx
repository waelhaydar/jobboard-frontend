// app/HomeClient.tsx
'use client'

import { useRef, useState } from 'react'
import JoinEmployerModal from '../components/JoinEmployerModal'
import HeroSection from '../components/home/HeroSection'
import { motion, useReducedMotion, Variants, useScroll, useTransform } from 'framer-motion'
import { StatsSection } from '../components/home/StatsSection'
import { NewsSection } from '../components/home/NewsSection'
import { LatestJobsSection } from '../components/home/LatestJobsSection'
import { CategoriesSection } from '../components/home/CategoriesSection'
import { EmployerCTASection } from '../components/home/EmployerCTASection'
import { EmployerShowcaseSection } from '../components/home/EmployerShowcaseSection'

interface HomeClientProps {
  jobs: any[]
  totalJobs: number
  totalEmployers: number
  totalCandidates: number
  isEmployer: boolean
  isSignedIn: boolean
  paidAds?: Array<{
    id: number
    title: string
    content?: string | null
    imageUrl?: string | null
  }>
  jobsByCategory?: Array<{
    category: string
    count: number
    jobs: any[]
  }>
  featuredEmployers?: Array<{
    id: number
    companyName: string
    imageUrl: string | null
    website?: string | null
  }>
}

export default function HomeClient({
  jobs = [],
  totalJobs = 0,
  totalEmployers = 0,
  totalCandidates = 0,
  isEmployer = false,
  isSignedIn = false,
  paidAds = [],
  jobsByCategory = [],
  featuredEmployers = [],
}: HomeClientProps) {
  const [isJoinEmployerModalOpen, setIsJoinEmployerModalOpen] = useState(false)
  const prefersReducedMotion = useReducedMotion()
  const newsAudience: 'ALL' | 'CANDIDATES' | 'EMPLOYERS' =
    isEmployer ? 'EMPLOYERS' : isSignedIn ? 'CANDIDATES' : 'ALL'

  const statsMotionProps = prefersReducedMotion
    ? { initial: false }
    : {
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true, margin: '-120px' },
        variants: containerVariants
      }

  const sectionMotionProps = prefersReducedMotion
    ? { initial: false }
    : {
        initial: 'hidden',
        whileInView: 'visible',
        viewport: { once: true, margin: '-120px' },
        variants: containerVariants
      }

  const categoriesRef = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress: categoriesScrollY } = useScroll({
    target: categoriesRef,
    offset: ['start end', 'end start'],
  })
  const categoriesOpacity = useTransform(categoriesScrollY, () => 1)
  const categoriesZIndex = useTransform(categoriesScrollY, () => 0)
  const categoriesY = useTransform(categoriesScrollY, () => '0%')
  const categoriesScale = useTransform(categoriesScrollY, () => 1)
  const categoriesMotionStyle = prefersReducedMotion
    ? undefined
    : {
        opacity: categoriesOpacity,
        zIndex: categoriesZIndex,
        y: categoriesY,
        scale: categoriesScale,
        pointerEvents: 'auto' as const,
      }

  return (
    <div className="min-h-screen">
      <div className="relative">
        <HeroSection
          totalJobs={totalJobs}
          totalEmployers={totalEmployers}
          totalCandidates={totalCandidates}
          isEmployer={isEmployer}
          isSignedIn={isSignedIn}
          onOpenJoinEmployerModal={() => setIsJoinEmployerModalOpen(true)}
        />
      </div>

      <div className="relative bg-background">
        <StatsSection
          totalJobs={totalJobs}
          totalEmployers={totalEmployers}
          totalCandidates={totalCandidates}
          prefersReducedMotion={prefersReducedMotion}
          motionProps={statsMotionProps}
          itemVariants={itemVariants}
        />

        <NewsSection audience={newsAudience} motionProps={sectionMotionProps} />

        <LatestJobsSection
          jobs={jobs}
          paidAds={paidAds}
          prefersReducedMotion={prefersReducedMotion}
          motionProps={sectionMotionProps}
          sectionVariants={itemVariants}
          gridVariants={gridVariants}
          jobCardVariants={jobCardVariants}
        />

        {prefersReducedMotion ? (
          <div ref={categoriesRef} className="relative">
            <CategoriesSection
              jobsByCategory={jobsByCategory}
              prefersReducedMotion={prefersReducedMotion}
              itemVariants={itemVariants}
            />
          </div>
        ) : (
          <div ref={categoriesRef} className="relative xl:-mt-[45rem] xl:min-h-[220vh]">
            <motion.div className="flex flex-col xl:sticky xl:top-[calc(var(--header-height,0rem))] xl:h-[calc(100vh-var(--header-height,0rem))] xl:items-end" style={categoriesMotionStyle}>
              <CategoriesSection
                jobsByCategory={jobsByCategory}
                prefersReducedMotion={prefersReducedMotion}
                itemVariants={itemVariants}
              />
            </motion.div>
          </div>
        )}

        <EmployerCTASection
          isEmployer={isEmployer}
          onOpenJoinEmployerModal={() => setIsJoinEmployerModalOpen(true)}
        />

        <EmployerShowcaseSection employers={featuredEmployers} />
      </div>

      {isJoinEmployerModalOpen && (
        <JoinEmployerModal 
          isOpen={isJoinEmployerModalOpen} 
          setIsOpen={setIsJoinEmployerModalOpen} 
        />
      )}
    </div>
  )
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.18,
      duration: 0.6,
      ease: 'easeOut'
    }
  }
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 48 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut'
    }
  }
}

const gridVariants: Variants = {
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.08
    }
  }
}

const jobCardVariants: Variants = {
  hidden: (index: number) => ({
    opacity: 0,
    y: 40,
    scale: 0.96,
    transition: {
      delay: index * 0.04
    }
  }),
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: 'easeOut'
    }
  }
}
