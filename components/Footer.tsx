// components/Footer.tsx
'use client'

import { FaFacebook, FaLinkedin, FaInstagram, FaGithub } from 'react-icons/fa'
import { BsTwitterX } from 'react-icons/bs'
import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-card border-t z-2 border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-2">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-4">
              JobBoard
            </h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              Connecting talented professionals with amazing opportunities. Find your dream job or the perfect candidate.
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
            <ul className="space-y-2">
              {['Browse Jobs', 'Create Profile', 'Career Advice', 'ATS Check'].map((link) => {
                const slug = link.toLowerCase().replace(/\s+/g, '-')
                return (
                <li key={link}>
                  <Link 
                    href={`/${slug}`} 
                    className="text-muted-foreground hover:text-primary transition-colors duration-200"
                  >
                    {link}
                  </Link>
                </li>
              )})}
            </ul>
          </div>

          {/* For Employers */}
          <div>
            <h4 className="text-foreground font-semibold mb-4">For Employers</h4>
            <ul className="space-y-2">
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

        <div className="border-t border-border mt-8 pt-8 text-center">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} JobBoard. All rights reserved. Built with modern technology.
          </p>
        </div>
      </div>
    </footer>
  )
}
