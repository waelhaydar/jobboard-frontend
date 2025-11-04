'use client';

import Image from 'next/image'
import { useScroll, useTransform, motion } from 'framer-motion'
import { useRef } from 'react'
import { usePathname } from 'next/navigation'

interface PhoenixImageProps {
  src: string
  alt: string
  className?: string
}

const PhoenixImage: React.FC<PhoenixImageProps> = ({ src, alt, className }) => {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["0% 100%", "100% 0%"], // Adjusted to explicit scroll range for reliable animation trigger
  })
  const y = useTransform(scrollYProgress, [0, 1], ["-20%", "40%"])
  const x = useTransform(scrollYProgress, [0, 1], ["60%", "60%"])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1])

  const pathname = usePathname()

  const hiddenClass = pathname === '/' ? 'hidden' : '';

  return (
    <div>
      <motion.div
        ref={ref}
        style={{ y, x, scale }}
        className={`absolute bottom-0 left-1/2 -translate-x-1/2 ${className} ${hiddenClass}`}
      >
        <Image
          src={src}
          alt={alt}
          width={800}
          height={800}
          priority
        />
      </motion.div>
    </div>
  )
}

export default PhoenixImage