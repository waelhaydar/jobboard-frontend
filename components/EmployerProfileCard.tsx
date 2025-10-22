'use client'

import React from 'react'
import Image from 'next/image'

interface EmployerProfileCardProps {
  employer: {
    companyName: string;
    email: string;
    imageUrl?: string | null;
    about?: string | null;
  };
}

export default function EmployerProfileCard({ employer }: EmployerProfileCardProps) {
  const displayText = employer.about ? employer.about.split('\n\n')[0] : null

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
      <h2 className="text-2xl font-bold text-foreground mb-4">
        About <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">{employer.companyName}</span>
      </h2>

      <div className="flex items-start gap-4 mb-6">
        <div className="relative w-20 h-20 flex-shrink-0">
          {employer.imageUrl && !employer.imageUrl.includes('loremflickr') ? (
            <Image
              src={employer.imageUrl}
              alt={`${employer.companyName} logo`}
              width={80}
              height={80}
              className="object-cover rounded-lg border border-border"
              onError={(e) => {
                e.currentTarget.src = '/default-company-logo.png'
              }}
            />
          ) : (
            <Image
              src="/default-company-logo.png"
              alt={`${employer.companyName} logo`}
              width={80}
              height={80}
              className="object-cover rounded-lg border border-border"
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-xl font-semibold text-foreground truncate">{employer.companyName}</h3>
          <p className="text-sm text-muted-foreground truncate">{employer.email}</p>
        </div>
      </div>

      {employer.about && (
        <div className="mt-4 p-4 bg-muted/30 rounded-lg border border-border">
          <p className="leading-relaxed text-foreground">{displayText}</p>
          {employer.about.split('\n\n').length > 1 && (
            <button className="text-primary hover:text-primary/80 font-medium text-sm mt-2 transition-colors duration-200">
              Read more...
            </button>
          )}
        </div>
      )}
    </div>
  )
}