import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Briefcase, Building2, Users } from 'lucide-react'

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
    <section className="relative min-h-screen flex items-center justify-center " style={{ backgroundImage: "url('/Hero-emp.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
   
      <div className="max-w-6xl w-full px-8 z-0">
        <div className="text-left">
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
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl text-shadow-sm">
            Discover opportunities from <span className="font-semibold text-foreground">verified employers</span> <br />—
            local, private hiring with modern technology.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-8 justify-start items-start mb-12">
            <Link
              href="/jobs"
              className="btn btn-primary btn-lg"
            >
              Explore Jobs
              <ArrowRight className="w-5 h-5" />
            </Link>

            {!isEmployer && (
              <button
                onClick={onOpenJoinEmployerModal}
                className="btn btn-secondary btn-lg"
              >
                Hire Talent
              </button>
            )}
          </div>

          {/* Stats */}
          <div className="flex flex-wrap justify-start items-start gap-6 text-sm text-shadow-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span>{totalJobs.toLocaleString()} Active Jobs</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-secondary rounded-full"></div>
              <span>{totalEmployers.toLocaleString()} Companies</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-accent rounded-full"></div>
              <span>{totalCandidates.toLocaleString()} Candidates</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}