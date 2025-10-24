import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'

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
  return (
    <section
      className="relative min-h-screen flex items-center justify-center"
      style={{ backgroundImage: "url('/Hero-emp.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}
      aria-label="Hero section"
    >
      <div className="absolute inset-0 bg-black/40 z-0" aria-hidden="true" />

      <div className="absolute inset-0 z-10 pointer-events-none">
        <div
          className="absolute inset-0 bg-gradient-to-tr from-primary/25 via-transparent to-secondary/20 mix-blend-screen"
          aria-hidden="true"
        />
        <Image
          src="/girl.png"
          alt="Professional candidate ready to discover new opportunities"
          fill
          priority
          className="object-cover object-center"
        />
      </div>

      <div className="relative max-w-7xl w-full px-6 md:px-8 z-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)] items-center">
          <div className="text-left lg:max-w-3xl">
            {/* Main Heading */}
            <h1 className="text-6xl md:text-8xl lg:text-9xl font-bold mb-12 leading-tight text-shadow-sm">
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Find Your
              </span>
              <br />
              <span className="bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">
                Dream Job
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-xl md:text-2xl text-white/90 mb-6 max-w-3xl text-shadow-sm">
              Discover opportunities from <span className="font-semibold text-white">verified employers</span>
              <br />
              Local, private hiring with modern technology.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-8 justify-start items-start mb-12">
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
            <div className="flex flex-wrap justify-start items-start gap-6 text-sm text-white/80 text-shadow-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary rounded-full" aria-hidden="true" />
                <span>{totalJobs.toLocaleString()} Active Jobs</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-secondary rounded-full" aria-hidden="true" />
                <span>{totalEmployers.toLocaleString()} Companies</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-accent rounded-full" aria-hidden="true" />
                <span>{totalCandidates.toLocaleString()} Candidates</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
