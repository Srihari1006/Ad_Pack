import { GitCompare } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  CHART_AXIS_TICK,
  CHART_GRID_PROPS,
  CHART_PALETTE,
  CHART_TOOLTIP_STYLE,
} from '@/components/charts/chartTheme'
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@/components/ui'
import type { OptimizationCampaignInput, OptimizationComparisonResponse } from '@/types/optimization'

interface SelectionDiffMatrixProps {
  inputCampaigns: OptimizationCampaignInput[]
  comparison: OptimizationComparisonResponse
  currencyUnitLabel: string
}

export function SelectionDiffMatrix({
  inputCampaigns,
  comparison,
  currencyUnitLabel,
}: SelectionDiffMatrixProps) {
  const greedyIds = new Set(comparison.greedy.selected_campaign_ids)
  const dpIds = new Set(comparison.knapsack_dp.selected_campaign_ids)

  const chartData = [
    {
      metric: 'Expected Revenue',
      Greedy: comparison.greedy.total_revenue,
      DP: comparison.knapsack_dp.total_revenue,
    },
    {
      metric: 'Budget Used',
      Greedy: comparison.greedy.total_cost,
      DP: comparison.knapsack_dp.total_cost,
    },
  ]

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GitCompare className="h-4 w-4 text-violet-500" />
            <CardTitle>Allocation Difference &amp; Comparison Analysis</CardTitle>
          </div>
          <CardDescription>
            Exact selection divergence across identical input ({comparison.campaign_count} campaigns, B ={' '}
            {comparison.budget} {currencyUnitLabel})
          </CardDescription>
        </div>
        <Badge variant={comparison.dp_is_strictly_better ? 'violet' : 'emerald'}>
          {comparison.dp_is_strictly_better
            ? `DP Outperforms by +${comparison.revenue_gap} (${comparison.improvement_pct}%)`
            : 'Greedy Matched DP Optimal'}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-lg border border-slate-200/80 p-3 dark:border-slate-800">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Revenue Gap (DP - Greedy)</p>
            <p className="mt-1 font-mono text-lg font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              {comparison.revenue_gap >= 0 ? `+${comparison.revenue_gap}` : comparison.revenue_gap}{' '}
              {currencyUnitLabel}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200/80 p-3 dark:border-slate-800">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Improvement %</p>
            <p className="mt-1 font-mono text-lg font-bold text-violet-600 tabular-nums dark:text-violet-400">
              {comparison.improvement_pct >= 0
                ? `+${comparison.improvement_pct}%`
                : `${comparison.improvement_pct}%`}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200/80 p-3 dark:border-slate-800">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Utilization Delta</p>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-white">
              {(
                comparison.knapsack_dp.budget_utilization_pct -
                comparison.greedy.budget_utilization_pct
              ).toFixed(1)}
              %
            </p>
          </div>
          <div className="rounded-lg border border-slate-200/80 p-3 dark:border-slate-800">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Runtime (Greedy / DP)</p>
            <p className="mt-1 font-mono text-sm font-bold text-slate-900 tabular-nums dark:text-white">
              {comparison.greedy.execution_time_ms.toFixed(3)} /{' '}
              {comparison.knapsack_dp.execution_time_ms.toFixed(3)} ms
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-60 w-full rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid {...CHART_GRID_PROPS} />
                <XAxis dataKey="metric" tick={CHART_AXIS_TICK} />
                <YAxis tick={CHART_AXIS_TICK} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Bar dataKey="Greedy" fill={CHART_PALETTE.greedy} radius={[6, 6, 0, 0]} />
                <Bar dataKey="DP" fill={CHART_PALETTE.dp} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <TableContainer className="max-h-60 overflow-y-auto">
            <Table>
              <TableHead className="sticky top-0">
                <TableRow>
                  <TableHeaderCell className="px-3 py-2.5">Campaign</TableHeaderCell>
                  <TableHeaderCell className="px-3 py-2.5">Cost / Rev</TableHeaderCell>
                  <TableHeaderCell className="px-3 py-2.5">Selection Diff</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {inputCampaigns.map((item) => {
                  const inGreedy = greedyIds.has(item.id)
                  const inDp = dpIds.has(item.id)
                  let statusLabel = 'Skipped by Both'
                  let badgeVariant: 'emerald' | 'violet' | 'blue' | 'neutral' = 'neutral'
                  if (inGreedy && inDp) {
                    statusLabel = 'Selected by Both'
                    badgeVariant = 'emerald'
                  } else if (inDp) {
                    statusLabel = 'DP Only (Optimal)'
                    badgeVariant = 'violet'
                  } else if (inGreedy) {
                    statusLabel = 'Greedy Only'
                    badgeVariant = 'blue'
                  }
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="px-3 py-2">
                        <span className="font-mono font-semibold text-slate-900 dark:text-white">
                          {item.id}
                        </span>{' '}
                        <span className="text-slate-500 dark:text-slate-400">{item.name}</span>
                      </TableCell>
                      <TableCell mono className="px-3 py-2">
                        {item.cost} / {item.revenue}
                      </TableCell>
                      <TableCell className="px-3 py-2">
                        <Badge variant={badgeVariant}>{statusLabel}</Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </div>
      </CardContent>
    </Card>
  )
}
