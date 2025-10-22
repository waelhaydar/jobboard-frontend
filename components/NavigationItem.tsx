import React from 'react'
import LinkGuard from './LinkGuard'

interface NavigationItemProps {
  href: string
  label: string
  isLogo?: boolean
  onAccessDenied: () => void
  className?: string
  icon?: React.ReactNode
  isActive?: boolean
}

export const NavigationItem: React.FC<NavigationItemProps> = ({
  href,
  label,
  isLogo = false,
  onAccessDenied,
  className = '',
  icon,
  isActive = false
}) => (
  <LinkGuard 
    href={href} 
    onAccessDenied={onAccessDenied}
    className={`
      transition-all duration-200 cursor-pointer flex items-center gap-2
      ${isLogo 
        ? 'text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent hover:scale-105' 
        : `text-foreground hover:text-primary ${isActive ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground'}`
      }
      ${className}
    `}
  >
    {icon && <span className="flex-shrink-0">{icon}</span>}
    {label}
  </LinkGuard>
)