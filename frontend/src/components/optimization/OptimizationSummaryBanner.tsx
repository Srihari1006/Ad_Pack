import { Award, CheckCircle2, Clock, Gauge, TrendingUp } from 'lucide-react'
import { Badge, Card, CardContent } from '@/components/ui'
import type { OptimizationComparisonResponse } from '@/types/optimization'

interface OptimizationSummaryBannerProps {
  comparison: OptimizationComparisonResponse
  currencyUnitLabel: string
}

export function OptimizationSummaryBanner({
  comparison,
  currencyUnitLabel,
}: OptimizationSummaryBannerProps) {
  const dpBetter = comparison.dp_is_strictly_better

  return (
    <Card variant={dpBetter ? 'accent-violet' : 'accent-blue'}>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                dpBetter
                  ? 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400'
                  : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
              }`}
            >
              {dpBetter ? <Award className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {dpBetter
                  ? `0/1 Knapsack DP Outperformed Greedy by +${comparison.revenue_gap} ${currencyUnitLabel}`
                  : 'Greedy Matched 0/1 Knapsack DP Optimal Revenue'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Evaluated {comparison.campaign_count} candidate campaigns under budget B ={' '}
                {comparison.budget} {currencyUnitLabel}
              </p>
            </div>
          </div>

          <Badge variant={dpBetter ? 'violet' : 'emerald'}>
            {dpBetter
              ? `+${comparison.improvement_pct}% Revenue Gain`
              : '0% Gap (Optimal Match)'}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-lg border border-slate-200/80 p-3 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
              <span>Expected Revenue</span>
            </div>
            <p className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-white">
              Greedy {comparison.greedy.total_revenue} vs DP {comparison.knapsack_dp.total_revenue}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200/80 p-3 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <Gauge className="h-3.5 w-3.5 text-blue-500" />
              <span>Budget Utilization</span>
            </div>
            <p className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-white">
              {comparison.greedy.budget_utilization_pct}% vs{' '}
              {comparison.knapsack_dp.budget_utilization_pct}%
            </p>
          </div>

          <div className="rounded-lg border border-slate-200/80 p-3 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-violet-500" />
              <span>Selected Listings</span>
            </div>
            <p className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-white">
              Greedy {comparison.greedy.selected_campaign_ids.length} vs DP{' '}
              {comparison.knapsack_dp.selected_campaign_ids.length}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200/80 p-3 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5 text-amber-500" />
              <span>Solver Latency</span>
            </div>
            <p className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-white">
              {comparison.greedy.execution_time_ms.toFixed(3)} /{' '}
              {comparison.knapsack_dp.execution_time_ms.toFixed(3)} ms
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
