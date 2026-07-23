'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'

export default function ComingSoonOverlay() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.5, ease: 'easeOut' }}
      className="fixed inset-0 z-[9999] bg-gradient-to-br from-black/90 via-purple-900/80 to-blue-900/90 backdrop-blur-sm flex items-center justify-center"
    >
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-card/80/20 rounded-full"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              opacity: 0
            }}
            animate={{
              y: [null, -100],
              opacity: [0, 1, 0],
              scale: [0.5, 1.5, 0.5]
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2
            }}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`
            }}
          />
        ))}
      </div>

      {/* Main content */}
      <div className="relative z-10 text-center px-4">
        {/* Phoenix image with animation */}
        <motion.div
          initial={{ y: 50, opacity: 0, scale: 0.8 }}
          animate={{
            y: [50, -20, 50],
            opacity: 1,
            scale: 1
          }}
          transition={{
            y: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
            opacity: { duration: 1.5 },
            scale: { duration: 1.5 }
          }}
          className="mb-8"
        >
          <Image
            src="/Phoenix.webp"
            alt="Phoenix Bird"
            width={200}
            height={200}
            className="mx-auto drop-shadow-2xl filter brightness-110"
            priority
          />
        </motion.div>

        {/* Coming Soon text with glow effect */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 1 }}
          className="text-6xl md:text-8xl font-bold text-white mb-4 tracking-wider"
          style={{
            textShadow: '0 0 20px rgba(177, 241, 0, 0.8), 0 0 40px rgba(177, 241, 0, 0.6), 0 0 60px rgba(177, 241, 0, 0.4)',
            fontFamily: 'monospace'
          }}
        >
          COMING SOON
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 1 }}
          className="text-xl md:text-2xl text-gray-300 mb-8 max-w-2xl mx-auto"
        >
          Something extraordinary is on the horizon. Stay tuned for the rebirth of job searching.
        </motion.p>

        {/* Animated underline */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="w-32 h-1 bg-gradient-to-r from-transparent via-green-400 to-transparent mx-auto rounded-full"
        />
      </div>

      {/* Subtle wire glow effect */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-green-400/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
    </motion.div>
  )
}
