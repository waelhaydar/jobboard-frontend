'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface NewsItem {
  id: number
  title: string
  content: string
  priority: string
  category: string | null
  targetAudience: string
  displayPosition: string
  imageUrl: string | null
  active: boolean
  createdAt: string
  expiresAt: string | null
}

interface SidebarProps {
  widthClasses?: string
}

export default function Sidebar({ widthClasses = 'w-full lg:w-80' }: SidebarProps) {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([])
  const [currentAdIndex, setCurrentAdIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchNewsItems = async () => {
      try {
        const response = await fetch('/api/news?displayPosition=SIDEBAR&active=true')
        if (response.ok) {
          const data = await response.json()
          setNewsItems(data)
        }
      } catch (error) {
        console.error('Error fetching sidebar news:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchNewsItems()
  }, [])

  // Rotate ads every 5 seconds
  useEffect(() => {
    if (newsItems.length > 1) {
      const interval = setInterval(() => {
        setCurrentAdIndex((prevIndex) => (prevIndex + 1) % newsItems.length)
      }, 8000)

      return () => clearInterval(interval)
    }
  }, [newsItems.length])

  const currentAd = newsItems[currentAdIndex]

  return (
    <aside className={`${widthClasses} bg-transparent border-b border-border lg:border-b-0 lg:min-h-screen`}>
      <div className="space-y-6 lg:sticky lg:top-24">
        {/* News Ads Section */}
        {isLoading ? (
          <div className="w-full aspect-[3/4] bg-muted/20 rounded-lg animate-pulse"></div>
        ) : newsItems.length === 0 ? (
          <div className="w-full aspect-[3/4] bg-muted/20 rounded-lg flex items-center justify-center">
            <p className="text-sm text-muted-foreground">No ads available</p>
          </div>
        ) : currentAd ? (
          <div className="w-full">
            {currentAd.imageUrl ? (
              <div className="relative w-full">
                <span className="absolute -top-3 right-2 z-20 rounded-full bg-destructive text-primary-foreground px-3 py-1 text-xs font-semibold uppercase tracking-wide shadow-lg">
                  Sponsored Ad
                </span>
                <Link href="#" className="block w-full">
                  <div className="w-full aspect-[3/4] rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
                    <img
                      src={currentAd.imageUrl}
                      alt={currentAd.title}
                      className="w-full h-full object-cover rounded-lg"
                    />
                    <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors duration-200 rounded-lg"></div>
                  </div>
                </Link>
              </div>
            ) : (
              <div className="w-full aspect-[3/4] bg-muted/20 rounded-lg flex items-center justify-center">
                <p className="text-sm text-muted-foreground">No image</p>
              </div>
            )}
          </div>
        ) : null}

        {/* Placeholder for future configurable sections */}
        {/* Add more sections here as needed */}
      </div>
    </aside>
  )
}
