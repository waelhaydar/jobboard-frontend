'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { ChevronDown, ChevronUp } from 'lucide-react'

interface EmployerProfileCardProps {
  employer: {
    companyName: string;
    email: string;
    imageUrl?: string | null;
    about?: string | null;
    companyDescription?: string | null;
  };
}

export default function EmployerProfileCard({ employer }: EmployerProfileCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const displayText = employer.about ? employer.about.split('\n\n')[0] : null
  const hasMoreContent = employer.about && employer.about.split('\n\n').length > 1

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
      <h2 className="text-2xl font-bold text-foreground mb-6">
        About <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">{employer.companyName}</span>
      </h2>

      <div className="flex items-start gap-6 mb-6">
        <div className="relative w-24 h-24 flex-shrink-0">
          {employer.imageUrl && !employer.imageUrl.includes('loremflickr') ? (
            <Image
              src={employer.imageUrl}
              alt={`${employer.companyName} logo`}
              width={96}
              height={96}
              className="object-cover rounded-xl border-2 border-border shadow-sm"
              onError={(e) => {
                e.currentTarget.src = '/default-company-logo.png'
              }}
            />
          ) : (
            <Image
              src="/default-company-logo.png"
              alt={`${employer.companyName} logo`}
              width={96}
              height={96}
              className="object-cover rounded-xl border-2 border-border shadow-sm"
            />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <h3 className="text-xl font-semibold text-foreground">{employer.companyName}</h3>
          <p className="text-sm text-muted-foreground">{employer.email}</p>
          {employer.companyDescription && (
            <p className="text-sm text-muted-foreground italic">{employer.companyDescription}</p>
          )}
        </div>
      </div>
    </div>
  )
}
