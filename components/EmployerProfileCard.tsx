'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { ChevronDown, ChevronUp } from 'lucide-react'

interface EmployerProfileCardProps {
  employer: {
    companyName: string;
    email: string;
    imageUrl?: string | null;
    companyDescription?: string | null;
    type?: 'COMPANY' | 'AGENCY';
  };
}

export default function EmployerProfileCard({ employer }: EmployerProfileCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const paragraphs = employer.companyDescription
    ? employer.companyDescription.split('\n\n').filter(Boolean)
    : []
  const displayText = paragraphs[0] ?? null
  const hasMoreContent = paragraphs.length > 1

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
      <h2 className="text-2xl font-bold text-foreground mb-6">
        Company overview <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">{employer.companyName}</span>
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
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-xl font-semibold text-foreground">{employer.companyName}</h3>
            {employer.type && (
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${
                  employer.type === 'AGENCY'
                    ? 'border-accent/40 bg-accent/10 text-accent'
                    : 'border-primary/40 bg-primary/10 text-primary'
                }`}
              >
                {employer.type === 'AGENCY' ? 'Recruitment agency' : 'Direct employer'}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{employer.email}</p>
        </div>
      </div>

      <div className="border-t border-border pt-4">
        {displayText ? (
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>{displayText}</p>
            {hasMoreContent && isExpanded &&
              paragraphs.slice(1).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            {hasMoreContent && (
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1 text-primary text-sm font-medium hover:underline"
              >
                {isExpanded ? (<>Show less <ChevronUp className="h-4 w-4" /></>) : (<>Read more <ChevronDown className="h-4 w-4" /></>)}
              </button>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground italic">No company description provided.</p>
        )}
      </div>
    </div>
  )
}
