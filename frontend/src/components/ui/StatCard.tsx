import type { LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'

interface StatCardProps {
  label: string
  value: string
  hint: string
  icon: LucideIcon
  accent?: 'blue' | 'violet' | 'emerald' | 'amber'
  badge?: string
  loading?: boolean
}

const ICON_BG: Record<NonNullable<StatCardProps['accent']>, string> = {
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
  violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'blue',
  badge,
  loading = false,
}: StatCardProps) {
  return (
    <Card className="hover:border-slate-300 dark:hover:border-slate-700">
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <span className="text-xs font-medium tracking-wide text-slate-500 uppercase dark:text-slate-400">
            {label}
          </span>
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${ICON_BG[accent]}`}>
            <Icon className="h-4 w-4" />
          </div>
        </div>
        {loading ? (
          <>
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-3.5 w-40" />
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-mono text-xl font-bold whitespace-nowrap tracking-tight text-slate-900 tabular-nums dark:text-white">
                {value}
              </span>
              {badge && (
                <Badge variant={accent} className="shrink-0 whitespace-nowrap">
                  {badge}
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>
          </>
        )}
      </CardContent>
    </Card>
  )
}
