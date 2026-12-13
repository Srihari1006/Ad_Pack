import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'

interface ChartCardProps {
  title: string
  description?: string
  icon?: LucideIcon
  iconColorClass?: string
  headerRight?: ReactNode
  footer?: ReactNode
  children: ReactNode
  className?: string
  heightClass?: string
}

export function ChartCard({
  title,
  description,
  icon: Icon,
  iconColorClass = 'text-blue-500',
  headerRight,
  footer,
  children,
  className = '',
  heightClass = 'h-60',
}: ChartCardProps) {
  return (
    <Card className={className}>
      <CardHeader className="flex-row items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {Icon && <Icon className={`h-4 w-4 shrink-0 ${iconColorClass}`} />}
            <CardTitle className="truncate">{title}</CardTitle>
          </div>
          {description && <CardDescription className="mt-0.5">{description}</CardDescription>}
        </div>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className={`w-full ${heightClass}`}>{children}</div>
        {footer}
      </CardContent>
    </Card>
  )
}
