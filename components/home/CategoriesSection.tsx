'use client'

import { motion, Variants, useScroll, useTransform } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { useRef } from 'react'

interface CategoriesSectionProps {
  jobsByCategory: Array<{
    category: string
    count: number
    jobs: any[]
  }>
  prefersReducedMotion: boolean
  itemVariants: Variants
}

const CATEGORY_LABELS: Record<string, string> = {
  FOOD_RETAIL: 'Food Retail',
  FASHION_RETAIL: 'Fashion Retail',
  AUTOMOTIVE_RETAIL: 'Automotive Retail',
  RESTAURANTS: 'Restaurants',
  HOTELS: 'Hotels',
  ELECTRONICS: 'Electronics',
  HOME_DIY: 'Home Diy',
  SCHOOLS: 'Schools',
}

function formatCategoryName(category: string) {
  return (
    CATEGORY_LABELS[category] ??
    category
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (char) => char.toUpperCase())
  )
}

export function CategoriesSection({ jobsByCategory, prefersReducedMotion, itemVariants }: CategoriesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null)
  return (
    <section
      ref={sectionRef}
      className="relative z-0 flex w-full min-h-full items-end overflow-hidden pt-16 pb-6 sm:pt-20 sm:pb-10 lg:pb-16"
    >
      <img
        src="/cat-bg.jpeg"
        alt="Category background"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <motion.div
        className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        {...(!prefersReducedMotion && {
          initial: { opacity: 0, y: 32 },
          whileInView: { opacity: 1, y: 0 },
          transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
          viewport: { once: true, margin: '-20%' },
        })}
      >
        <motion.div
          className="text-center  mb-16"
          variants={prefersReducedMotion ? undefined : itemVariants}
        >
          <h2 className="text-3xl md:text-4xl uncialantiquaregular font-bold mb-4">
            Explore <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent ">Jobs by Category</span>
          </h2>
          <p className="text-lg text-muted-foreground">Find openings tailored to your industry or passion.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {jobsByCategory.map((categoryBlock) => {
            const categoryName = formatCategoryName(categoryBlock.category)
            const categoryJobs = Array.isArray(categoryBlock.jobs) ? categoryBlock.jobs : []

            return (
              <motion.div
                key={categoryBlock.category}
                variants={prefersReducedMotion ? undefined : itemVariants}
                className="flex h-full flex-col rounded-2xl border border-border bg-card/80 p-6 backdrop-blur"
                {...(!prefersReducedMotion && {
                  whileHover: { y: -8 },
                })}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold bg-gradient-to-br from-secondary to-accent bg-clip-text text-transparent">
                      {categoryName}
                    </h3>
                    <p className="text-sm text-muted-foreground">{categoryBlock.count} open roles</p>
                  </div>
                  <span className="badge badge-outline text-xs">{categoryBlock.count}</span>
                </div>

                <div className="mt-6 space-y-5 flex-1">
                  {categoryJobs.length > 0 ? (
                    categoryJobs.map((job: any) => (
                      <div key={job.id} className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <Link href={`/jobs/${job.slug}`} className="text-sm font-semibold text-foreground hover:text-primary transition-colors">
                            {job.title}
                          </Link>
                          <p className="text-xs text-muted-foreground">
                            {(job.employer?.companyName ?? 'Unknown Employer')} • {job.location}
                          </p>
                        </div>
                        <Link href={`/jobs/${job.slug}`} className="text-xs text-primary inline-flex items-center gap-1 whitespace-nowrap">
                          View
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">More roles coming soon.</p>
                  )}
                </div>

                <Link
                  href={`/jobs?category=${encodeURIComponent(categoryBlock.category)}`}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
                >
                  Browse all {categoryName} roles
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
            )
          })}
        </div>
      </motion.div>
    </section>
  )
}
