'use client'

import { motion, Variants } from 'framer-motion'
import { Briefcase, Building2, Users } from 'lucide-react'
import type { ComponentType } from 'react'

interface StatsSectionProps {
  totalJobs: number
  totalEmployers: number
  totalCandidates: number
  prefersReducedMotion: boolean
  motionProps: Record<string, unknown>
  itemVariants: Variants
}

const StatCard = ({
  icon: Icon,
  value,
  label,
  color = 'primary',
  prefersReducedMotion,
  itemVariants,
}: {
  icon: ComponentType<any>
  value: number
  label: string
  color?: 'primary' | 'secondary' | 'accent'
  prefersReducedMotion: boolean
  itemVariants: Variants
}) => {
  const colorClasses = {
    primary: 'bg-primary text-white',
    secondary: 'bg-secondary text-white',
    accent: 'bg-accent text-white',
  }

  return (
    <motion.div
      variants={prefersReducedMotion ? undefined : itemVariants}
      className="bg-card/80 border border-border rounded-2xl p-8 text-center transition-transform duration-500"
      animate={prefersReducedMotion ? undefined : { y: 0, opacity: 1 }}
      initial={prefersReducedMotion ? undefined : { y: 12, opacity: 0 }}
      whileHover={prefersReducedMotion ? undefined : { y: -6 }}
    >
      <div className={`w-16 h-16 ${colorClasses[color]} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-4xl font-bold mb-2 text-foreground">{value.toLocaleString()}+</h3>
      <p className="text-lg font-medium text-muted-foreground">{label}</p>
    </motion.div>
  )
}

export function StatsSection({
  totalJobs,
  totalEmployers,
  totalCandidates,
  prefersReducedMotion,
  motionProps,
  itemVariants,
}: StatsSectionProps) {
  const stats = [
    { label: 'Active Jobs', value: totalJobs, icon: Briefcase, color: 'primary' as const },
    { label: 'PhoenixVerified™ Employers', value: totalEmployers, icon: Building2, color: 'secondary' as const },
    { label: 'Active Candidates', value: totalCandidates, icon: Users, color: 'accent' as const },
  ]

  // Remove opacity from container variants so bg doesn't fade
  const modifiedMotionProps = { ...motionProps }
  if (modifiedMotionProps.variants) {
    modifiedMotionProps.variants = {
      ...modifiedMotionProps.variants,
      hidden: { ...modifiedMotionProps.variants.hidden, opacity: 1 },
      visible: { ...modifiedMotionProps.variants.visible, opacity: 1 }
    }
  }

  return (
    <section className="relative z-0 py-8 bg-secondary-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-8" {...modifiedMotionProps}>
          {stats.map((stat) => (
            <StatCard
              key={stat.label}
              icon={stat.icon}
              value={stat.value}
              label={stat.label}
              color={stat.color}
              prefersReducedMotion={prefersReducedMotion}
              itemVariants={itemVariants}
            />
          ))}
        </motion.div>
      </div>
    </section>
  )
}
