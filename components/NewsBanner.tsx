'use client'

import { useState, useEffect, useRef } from 'react'

export default function NewsBanner() {
  const [newsItems, setNewsItems] = useState<any[]>([])
  const [currentNewsIndex, setCurrentNewsIndex] = useState(0)

  const newsItemsRef = useRef(newsItems);
  const currentNewsIndexRef = useRef(currentNewsIndex);

  useEffect(() => {
    newsItemsRef.current = newsItems;
  }, [newsItems]);

  useEffect(() => {
    currentNewsIndexRef.current = currentNewsIndex;
  }, [currentNewsIndex]);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await fetch('/api/news')
        const data = await res.json()
        if (Array.isArray(data)) {
          setNewsItems(data)
        } else {
          setNewsItems([])
        }
      } catch (error) {
        console.error('Error fetching news:', error)
        setNewsItems([])
      }
    }

    fetchNews()

    const interval = setInterval(() => {
      const latestNewsItems = newsItemsRef.current;
      const latestCurrentNewsIndex = currentNewsIndexRef.current;

      if (latestNewsItems.length === 0) {
        setCurrentNewsIndex(0);
        return;
      }
      setCurrentNewsIndex((latestCurrentNewsIndex + 1) % latestNewsItems.length);
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative border-b border-border py-3 z-2">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center gap-4">
          {/* News Badge */}
          <div className="flex items-center gap-2 bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
            <span className="text-primary text-sm font-semibold">📢</span>
            <span className="text-primary text-xs font-medium uppercase tracking-wide">News</span>
          </div>

          {/* News Content */}
          {newsItems.length > 0 ? (
            <div className="flex items-center gap-4 flex-1 justify-center">
              <p className="text-sm font-medium text-foreground line-clamp-1" role="status" aria-live="polite">
                {newsItems[currentNewsIndex]?.title}: {newsItems[currentNewsIndex]?.content}
              </p>
              
              {/* Progress Dots */}
              <div className="flex gap-1.5 flex-shrink-0">
                {newsItems.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentNewsIndex(index)}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      index === currentNewsIndex 
                        ? 'bg-primary' 
                        : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Welcome to our Job Board! Check back for news and updates.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
