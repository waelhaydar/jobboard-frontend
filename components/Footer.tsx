// components/Footer.tsx
'use client'

import { FaFacebook, FaLinkedin, FaInstagram, FaGithub } from 'react-icons/fa'
import { BsTwitterX } from 'react-icons/bs'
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
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-8">

          {/* Brand */}
          <div className="col-span-2 sm:col-span-2 lg:col-span-2">
            <div className="inline-flex items-center gap-2 mb-4">
              <FaPhoenixFramework className="h-10 w-10 text-primary" aria-hidden="true" />
              <span className="text-2xl font-semibold tracking-wide text-foreground">PhoenixHired</span>
            </div>
            <p className="text-muted-foreground mb-6 max-w-md">
              Empowering teams to hire smarter and helping candidates land their next opportunity across the globe.
            </p>

            <div className="flex space-x-4">
              {[ 
                { Icon: FaFacebook, color: 'hover:text-primary' },
                { Icon: BsTwitterX, color: 'hover:text-secondary' },
                { Icon: FaLinkedin, color: 'hover:text-accent' },
                { Icon: FaInstagram, color: 'hover:text-primary' },
                { Icon: FaGithub, color: 'hover:text-secondary' }
              ].map(({ Icon, color }, index) => (
                <a
                  key={index}
                  href="#"
                  className={`w-10 h-10 bg-muted rounded-lg flex items-center justify-center text-muted-foreground ${color} hover:scale-110 transition-all duration-300`}
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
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
              {['Post a Job', 'Browse Candidates', 'Pricing', 'Resources'].map((link) => (
                <li key={link}>
                  <Link 
                    href={`/${link.toLowerCase().replace(' ', '-')}`} 
                    className="text-muted-foreground hover:text-secondary transition-colors duration-200"
                  >
                    {link}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Bottom */}
        <div className="border-t border-border mt-8 pt-8 text-center">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} PhoenixHired. All rights reserved. Built with modern technology.
          </p>
        </div>

      </div>
    </footer>
  )
}
