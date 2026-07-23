'use client'

import { useEffect } from 'react'
import { usePreloader } from './PreloaderContext'

export default function ImagePreloader() {
  const { showPreloader, hidePreloader } = usePreloader()

  useEffect(() => {
    showPreloader('Loading...')
    
    const img = new Image()
    img.onload = () => hidePreloader()
    img.onerror = () => hidePreloader()
    img.src = '/Phoenix.webp'
  }, [showPreloader, hidePreloader])

  return null
}