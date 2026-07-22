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
  gridVariants: Variants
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
      {...(!prefersReducedMotion && {
        whileHover: {
          y: -8,
          scale: 1.02,
        },
        whileTap: {
          scale: 0.98,
        },
      })}
      transition={{
        type: 'spring',
        stiffness: 320,
        damping: 24,
      }}
      className="
        bg-card/80
        border border-border
        rounded-2xl
        p-8
        text-center
      "
    >
      <div
        className={`
          w-16 h-16
          ${colorClasses[color]}
          rounded-2xl
          flex
          items-center
          justify-center
          mx-auto
          mb-4
        `}
      >
        <Icon
          className="w-8 h-8"
          aria-hidden="true"
        />
      </div>

      <h3 className="text-4xl font-bold mb-2 text-foreground">
        {value.toLocaleString()}+
      </h3>

      <p className="text-lg font-medium text-muted-foreground">
        {label}
      </p>
    </motion.div>
  )
}

export function StatsSection({
  totalJobs,
  totalEmployers,
  totalCandidates,
  prefersReducedMotion,
  motionProps,
  gridVariants,
  itemVariants,
}: StatsSectionProps) {
  const stats = [
    {
      label: 'Active Jobs',
      value: totalJobs,
      icon: Briefcase,
      color: 'primary' as const,
    },
    {
      label: 'PhoenixVerified™ Employers',
      value: totalEmployers,
      icon: Building2,
      color: 'secondary' as const,
    },
    {
      label: 'Active Candidates',
      value: totalCandidates,
      icon: Users,
      color: 'accent' as const,
    },
  ]

  return (
    <section className="relative z-0 py-8 bg-secondary-50">
      <motion.div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        {...motionProps}
      >
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
          variants={prefersReducedMotion ? undefined : gridVariants}
        >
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
      </motion.div>
    </section>
  )
}