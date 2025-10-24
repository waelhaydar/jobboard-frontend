'use client'

import { useEffect, useState } from 'react'
import LoadingBar from './LoadingBar'
import { usePreloader } from './PreloaderContext'

export default function GlobalLoadingBar() {
  const { isLoading } = usePreloader()
  const [showBar, setShowBar] = useState(false)

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout> | undefined

    if (isLoading) {
      setShowBar(true)
    } else {
      timeout = setTimeout(() => setShowBar(false), 200)
    }

    return () => {
      if (timeout) {
        clearTimeout(timeout)
      }
    }
  }, [isLoading])

  return <LoadingBar isLoading={showBar} />
}
