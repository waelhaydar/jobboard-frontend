'use client'

import React, { useState, useEffect, FC } from 'react'

interface CryptoData {
  id: string
  symbol: string
  name: string
  current_price: number
  price_change_percentage_24h: number
}

const CryptoMarketWidget: FC = () => {
  const [cryptoData, setCryptoData] = useState<CryptoData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchCryptoData = async () => {
      try {
        const response = await fetch(
          `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1&sparkline=false`
        )
        if (!response.ok) throw new Error('Failed to fetch crypto data')
        const data = await response.json()
        setCryptoData(data)
      } catch (err) {
        setError((err as Error).message)
      } finally {
        setLoading(false)
      }
    }

    fetchCryptoData()
    const interval = setInterval(fetchCryptoData, 60000)
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="p-4 bg-card border border-border rounded-lg">
        <div className="flex space-x-4 overflow-hidden">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="flex-shrink-0 bg-muted rounded-lg p-3 animate-pulse">
              <div className="h-4 bg-muted-foreground/20 rounded w-20 mb-2"></div>
              <div className="h-3 bg-muted-foreground/20 rounded w-16"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-center">
        <div className="flex items-center justify-center gap-2">
          <span className="text-lg">⚠️</span>
          <span className="font-medium text-sm">Market data unavailable</span>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 bg-card border border-border rounded-lg overflow-hidden">
      <div className="flex space-x-6 animate-marquee whitespace-nowrap">
        {cryptoData.map((crypto) => (
          <div key={crypto.id} className="flex-shrink-0 bg-muted rounded-lg p-3 flex items-center space-x-3">
            <span className="font-medium text-sm text-foreground">{crypto.symbol.toUpperCase()}</span>
            <span className="text-sm text-foreground">${crypto.current_price.toLocaleString()}</span>
            <span className={`text-xs font-medium ${
              crypto.price_change_percentage_24h >= 0 
                ? 'text-green-500' 
                : 'text-red-500'
            }`}>
              {crypto.price_change_percentage_24h >= 0 ? '↗' : '↘'}{' '}
              {Math.abs(crypto.price_change_percentage_24h).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
      
      <style jsx>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 30s linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  )
}

export default CryptoMarketWidget