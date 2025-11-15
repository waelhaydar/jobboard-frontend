'use client'

import { cloneElement } from 'react'
import { motion } from 'framer-motion'

interface EmployerShowcaseSectionProps {
  employers: Array<{
    id: number
    companyName: string
    imageUrl: string | null
    website?: string | null
  }>
}

export function EmployerShowcaseSection({ employers }: EmployerShowcaseSectionProps) {
  if (!employers || employers.length === 0) {
    return null
  }

  return (
    <section className="bg-secondary-50 py-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 text-center sm:px-6 lg:px-8">
       

        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-auto">
          {employers.map((employer) => {
            const logo = employer.imageUrl && employer.imageUrl.trim().length > 0 ? employer.imageUrl : null
            const initial = employer.companyName?.charAt(0)?.toUpperCase() ?? 'P'
            const content = (
              <motion.div
                layout
                className="flex h-32 w-32 mx-auto items-center justify-center transition hover:-translate-y-1"
                whileHover={{ scale: 1.02 }}
              >
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logo}
                    alt={`${employer.companyName} logo`}
                    className="h-full w-full rounded-lg object-contain"
                    loading="lazy"
                  />
                ) : (
                  <span className="text-2xl font-semibold text-primary">{initial}</span>
                )}
              </motion.div>
            )

            if (employer.website) {
              return (
                <a
                  key={employer.id}
                  href={employer.website}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${employer.companyName} website`}
                >
                  {content}
                </a>
              )
            }

            return cloneElement(content, { key: employer.id })
          })}
        </div>
      </div>
    </section>
  )
}
