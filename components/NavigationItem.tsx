import React from 'react'
import LinkGuard from './LinkGuard'
import { PhoenixLogo } from './PhoenixLogo'

interface NavigationItemProps {
  href: string
  label: string
  isLogo?: boolean
  onAccessDenied: () => void
  className?: string
  icon?: React.ReactNode
  isActive?: boolean
  onClick?: () => void
}

export const NavigationItem: React.FC<NavigationItemProps> = ({
  href,
  label,
  isLogo = false,
  onAccessDenied,
  className = '',
  icon,
  isActive = false,
  onClick
}) => (
  <LinkGuard
    href={href}
    onAccessDenied={onAccessDenied}
    onClick={onClick}
    className={`
      transition-all duration-200 cursor-pointer flex items-center gap-2
      ${isLogo
        ? 'text-foreground'
        : `text-foreground hover:text-primary ${isActive ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground'}`
      }
      ${className}
    `}
  >
    {icon && <span className="flex-shrink-0">{icon}</span>}
    {isLogo ? (
      <PhoenixLogo
        className="h-16"
        priority
        alt={`${label} logo`}
      />
    ) : (
      label
    )}
  </LinkGuard>
)
