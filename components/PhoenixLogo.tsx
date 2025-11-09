import Image from 'next/image'

interface PhoenixLogoProps {
  className?: string
  priority?: boolean
  alt?: string
}

export function PhoenixLogo({
  className = 'h-14',
  priority = false,
  alt = 'PhoenixHired',
}: PhoenixLogoProps) {
  return (
    <Image
      src="/PhoenixHired.svg"
      alt={alt}
      width={320}
      height={320}
      priority={priority}
      className={`w-auto ${className}`}
    />
  )
}
