'use client'

import { ComponentType } from 'react'

const iconStyles: Record<'primary' | 'secondary' | 'accent', string> = {
  primary: 'bg-primary/10 text-primary',
  secondary: 'bg-secondary/10 text-secondary',
  accent: 'bg-accent/10 text-accent',
}

type IconProps = {
  className?: string
}

interface StatCardProps {
  title: string
  value: string
  icon: ComponentType<IconProps>
  color?: 'primary' | 'secondary' | 'accent'
}

export function StatCard({ title, value, icon: Icon, color = 'primary' }: StatCardProps) {
  const iconClassName = iconStyles[color] ?? iconStyles.primary

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${iconClassName}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}
