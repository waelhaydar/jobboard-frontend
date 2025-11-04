'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { ChevronDown, ChevronUp, CheckCircle, Handshake } from 'lucide-react'

interface EmployerProfileCardProps {
  employer: {
    companyName: string;
    email: string;
    imageUrl?: string | null;
    companyDescription?: string | null;
    type?: 'COMPANY' | 'AGENCY';
  };
  isVerified?: boolean;
  hiringForCompany?: string | null;
}

export default function EmployerProfileCard({
  employer,
  isVerified = false,
  hiringForCompany,
}: EmployerProfileCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const paragraphs = employer.companyDescription
    ? employer.companyDescription.split('\n\n').filter(Boolean)
    : []
  const displayText = paragraphs[0] ?? null
  const hasMoreContent = paragraphs.length > 1

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-foreground">
          Company overview{' '}
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {employer.companyName}
          </span>
        </h2>
        {employer.type && (
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide shadow-sm ${
              employer.type === 'AGENCY'
                ? 'border border-accent/60 bg-white text-accent'
                : 'border border-primary/60 bg-white text-primary'
            }`}
          >
            {employer.type === 'AGENCY' ? 'Recruitment agency' : 'Direct employer'}
          </span>
        )}
      </div>

      <div className="flex items-start gap-6 mb-6">
        <div className="relative w-24 h-24 flex-shrink-0">
          {employer.imageUrl && !employer.imageUrl.includes('loremflickr') ? (
            <Image
              src={employer.imageUrl}
              alt={`${employer.companyName} logo`}
              width={96}
              height={96}
              className="object-cover rounded-xl border-2 border-border shadow-sm aspect-square"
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
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-semibold text-foreground">{employer.companyName}</h3>
              {isVerified && (
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <CheckCircle className="w-4 h-4 text-green-500" aria-hidden="true" />
                  Verified Employer
                </span>
              )}
            </div>
          </div>
          <p className="text-sm text-muted-foreground">{employer.email}</p>
          {employer.type === 'AGENCY' && hiringForCompany && (
            <div className="flex items-center gap-2 text-sm text-primary">
              <Handshake className="h-4 w-4" aria-hidden="true" />
              <span>
                Hiring for <span className="font-semibold text-foreground">{hiringForCompany}</span>
              </span>
            </div>
          )}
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
