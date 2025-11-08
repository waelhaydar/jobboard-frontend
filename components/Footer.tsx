// components/Footer.tsx
'use client'


import Link from 'next/link'
import { FaPhoenixFramework } from 'react-icons/fa'

export default function Footer() {
  const jobSeekerLinks = [
    { label: 'Browse Jobs', href: '/browse-jobs' },
    { label: 'Create Profile', href: '/create-profile' },
    { label: 'Career Advice', href: '/career-advice' },
    { label: 'Phoenix Scan™', href: '/ats-check' },
  ]

  return (
    <footer className="bg-card border-t z-0 border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* GRID */}
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-8">

          {/* Brand */}
          <div className="col-span-2 sm:col-span-2 lg:col-span-2">
            <div className="text-foreground inline-flex items-center gap-2 mb-4">
              <FaPhoenixFramework className="h-10 w-10 " aria-hidden="true" />
                <span className="uncialantiquaregular text-xl tracking-wide font-semibold flex items-baseline gap-1">
    PhoenixHired
  </span>
            </div>
            <p className="text-muted-foreground mb-6 max-w-md">
              Empowering teams to hire smarter and helping Lebanese candidates land their next opportunity across the world.
            </p>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-foreground font-semibold mb-4">Company</h4>
            <ul className="space-y-1">
              {[
                { label: 'Privacy Policy', href: '/privacy-policy' },
                { label: 'Terms & Conditions', href: '/terms' },
                { label: 'Cookie Policy', href: '/cookie-policy' },
                { label: 'Refund & Payment Policy', href: '/refund-policy' }
              ].map(({ label, href }) => (
                <li key={label}>
                  <Link 
                    href={href} 
                    className="text-muted-foreground hover:text-secondary transition-colors duration-200"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* For Job Seekers */}
          <div>
            <h4 className="text-foreground font-semibold mb-4">For Job Seekers</h4>
            <ul className="space-y-1">
              {jobSeekerLinks.map(({ label, href }) => (
                <li key={label}>
                  <Link 
                    href={href} 
                    className="text-muted-foreground hover:text-primary transition-colors duration-200"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* For Employers */}
          <div>
            <h4 className="text-foreground font-semibold mb-4">For Employers</h4>
            <ul className="space-y-1">
              {[
                { label: 'Post a Job', href: '/post-a-job' },
                { label: 'Browse Candidates', href: '/browse-candidates' },
                { label: 'Pricing', href: '/pricing' },
                { label: 'Resources', href: '/resources' }
              ].map(({ label, href }) => (
                <li key={label}>
                  <Link 
                    href={href} 
                    className="text-muted-foreground hover:text-secondary transition-colors duration-200"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Bottom */}
        <div className="border-t border-border mt-8 pt-8 text-center">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} PhoenixHired. All rights reserved.
            <span className="ml-2 NotoSansPhoenician text-accent whitespace-nowrap">𐤌𐤕𐤍𐤅𐤋𐤃 𐤄𐤐𐤍𐤉𐤊𐤎</span>
          </p>
        </div>

      </div>
    </footer>
  )
}
