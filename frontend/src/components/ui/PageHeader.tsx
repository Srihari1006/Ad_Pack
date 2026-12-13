import type { ReactNode } from 'react'

interface PageHeaderProps {
  badges?: ReactNode
  actions?: ReactNode
  className?: string
}

export function PageHeader({ badges, actions, className = '' }: PageHeaderProps) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">{badges}</div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
