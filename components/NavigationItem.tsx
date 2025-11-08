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
  onClick?: () => void
}

const LogoText = () => (
  <span className="uncialantiquaregular text-xl tracking-wide font-semibold flex items-baseline gap-1">
    <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">Phoenix</span>
    <span className="text-accent-700">Hired</span>
  </span>
)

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
    {isLogo ? <LogoText /> : label}
  </LinkGuard>
)
