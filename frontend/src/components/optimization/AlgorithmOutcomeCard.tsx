import { CheckCircle2, Clock, HardDrive } from 'lucide-react'
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui'
import type { AlgorithmOutcome } from '@/types/optimization'

interface AlgorithmOutcomeCardProps {
  title: string
  subtitle: string
  badgeLabel: string
  accent: 'blue' | 'violet'
  budget: number
  currencyUnitLabel: string
  outcome: AlgorithmOutcome
}

export function AlgorithmOutcomeCard({
  title,
  subtitle,
  badgeLabel,
  accent,
  budget,
  currencyUnitLabel,
  outcome,
}: AlgorithmOutcomeCardProps) {
  const remaining = Math.max(0, budget - outcome.total_cost)
  const cardVariant = accent === 'violet' ? 'accent-violet' : 'accent-blue'
  const barFillClass = accent === 'violet' ? 'bg-violet-500' : 'bg-blue-500'

  return (
    <Card variant={cardVariant}>
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{subtitle}</CardDescription>
        </div>
        <Badge variant={accent}>{badgeLabel}</Badge>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-200/80 p-3 dark:border-slate-800">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Expected Revenue</p>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-white">
              {outcome.total_revenue.toLocaleString()}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200/80 p-3 dark:border-slate-800">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Total Cost</p>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-white">
              {outcome.total_cost.toLocaleString()}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200/80 p-3 dark:border-slate-800">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Remaining</p>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-white">
              {remaining.toLocaleString()}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200/80 p-3 dark:border-slate-800">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Utilization</p>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-white">
              {outcome.budget_utilization_pct}%
            </p>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              Budget Used ({outcome.total_cost} / {budget} {currencyUnitLabel})
            </span>
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
              {outcome.budget_utilization_pct}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-300 ${barFillClass}`}
              style={{ width: `${Math.min(100, outcome.budget_utilization_pct)}%` }}
            />
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
            Selected Campaigns ({outcome.selected_campaigns.length})
          </p>
          {outcome.selected_campaigns.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              No campaigns fit within the available budget.
            </p>
          ) : (
            <div className="space-y-1.5">
              {outcome.selected_campaigns.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${
                        accent === 'violet' ? 'text-violet-500' : 'text-blue-500'
                      }`}
                    />
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">
                      {c.id}
                    </span>
                    <span className="truncate text-slate-600 dark:text-slate-300">{c.name}</span>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                    Cost {c.cost} · Rev {c.revenue}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Clock className="h-3.5 w-3.5" />
            {outcome.execution_time_ms.toFixed(4)} ms
          </span>
          {outcome.peak_memory_kb !== null && (
            <span className="inline-flex items-center gap-1.5 font-mono">
              <HardDrive className="h-3.5 w-3.5" />
              {outcome.peak_memory_kb} KB peak
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
