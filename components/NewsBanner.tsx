import { useState, useEffect, useRef } from 'react'

interface NewsItem {
  id: string
  title: string
  content: string
  displayPosition: string
  imageUrl?: string
  targetAudience?: 'ALL' | 'CANDIDATES' | 'EMPLOYERS'
}

type Audience = 'ALL' | 'CANDIDATES' | 'EMPLOYERS'

interface NewsBannerProps {
  audience?: Audience
}

const buildNewsUrl = (audience: Audience) => {
  const params = new URLSearchParams()
  params.set('audience', audience)
  return `/api/news?${params.toString()}`
}

export default function NewsBanner({ audience = 'ALL' }: NewsBannerProps) {
  const [newsItems, setNewsItems] = useState<NewsItem[]>([])
  const [currentNewsIndex, setCurrentNewsIndex] = useState(0)

  const newsItemsRef = useRef<NewsItem[]>(newsItems)
  const currentNewsIndexRef = useRef(currentNewsIndex)

  useEffect(() => {
    newsItemsRef.current = newsItems
  }, [newsItems])

  useEffect(() => {
    currentNewsIndexRef.current = currentNewsIndex
  }, [currentNewsIndex])

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const res = await fetch(buildNewsUrl(audience), { cache: 'no-store' })
        const data = await res.json()
        if (!Array.isArray(data)) {
          setNewsItems([])
          setCurrentNewsIndex(0)
          return
        }

        const bannerNews = data.filter((item: NewsItem) => item.displayPosition === 'BANNER')
        setNewsItems(bannerNews)
        setCurrentNewsIndex(0)
      } catch (error) {
        console.error('Error fetching news:', error)
        setNewsItems([])
        setCurrentNewsIndex(0)
      }
    }

    fetchNews()

    const interval = setInterval(() => {
      const latestNewsItems = newsItemsRef.current
      const latestCurrentNewsIndex = currentNewsIndexRef.current

      if (latestNewsItems.length === 0) {
        setCurrentNewsIndex(0)
        return
      }
      setCurrentNewsIndex((latestCurrentNewsIndex + 1) % latestNewsItems.length)
    }, 10000) // Change news every 10 seconds

    return () => clearInterval(interval)
  }, [audience])

  useEffect(() => {
    if (newsItems.length === 0) {
      setCurrentNewsIndex(0)
      return
    }

    if (currentNewsIndex >= newsItems.length) {
      setCurrentNewsIndex(0)
    }
  }, [newsItems.length, currentNewsIndex])

  const currentNews = newsItems[currentNewsIndex]

  return (
    <div className="relative py-3 z-2 bg-secondary-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-center sm:gap-4 sm:text-left">
          {/* News Badge */}
          <div className="flex items-center gap-2 bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
            <span className="text-primary text-sm font-semibold">📢</span>
            <span className="text-primary text-xs font-medium uppercase tracking-wide">
              News
            </span>
          </div>

          {/* Content */}
          {newsItems.length > 0 && currentNews ? (
            <div className="flex flex-col items-center gap-3 w-full sm:flex-row sm:items-center sm:gap-4 sm:flex-1">
              <p
                className="text-sm font-medium text-foreground w-full line-clamp-3 sm:line-clamp-1"
                role="status"
                aria-live="polite"
              >
                {currentNews.title}: {currentNews.content}
              </p>

              {/* Progress Dots */}
              <div className="flex gap-1.5 flex-shrink-0 justify-center sm:justify-start">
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
