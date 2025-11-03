'use client'

import { motion } from 'framer-motion'

interface EmployerCTASectionProps {
  isEmployer: boolean
  onOpenJoinEmployerModal: () => void
}

export function EmployerCTASection({ isEmployer, onOpenJoinEmployerModal }: EmployerCTASectionProps) {
  if (isEmployer) return null

  return (
    <section className="relative z-0 py-8 bg-secondary-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          className="bg-card border border-border rounded-2xl p-12 shadow-lg"
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-20%' }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Hire Talent</span>?
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Join thousands of employers finding their perfect candidates. Post jobs, manage applications, and grow your team.
          </p>
          <button type="button" onClick={onOpenJoinEmployerModal} className="btn btn-accent btn-lg">
            Join as Employer
          </button>
        </motion.div>
      </div>
    </section>
  )
}
