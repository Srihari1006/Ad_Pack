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
import {
  buildAllocationComparisonCharts,
  classifyCampaignSelection,
} from '@/utils/optimizationHelpers'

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

  const { revenueChart, utilizationChart, utilizationDeltaPct } =
    buildAllocationComparisonCharts(comparison)

  return (
    <Card>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <GitCompare className="h-4 w-4 text-violet-500" />
            <CardTitle>Allocation Visualization &amp; Selection Diff Matrix</CardTitle>
          </div>
          <CardDescription>
            Revenue, budget utilization, and exact listing differences across {comparison.campaign_count}{' '}
            candidates (B = {comparison.budget} {currencyUnitLabel})
          </CardDescription>
        </div>
        <Badge variant="neutral">Utilization Delta: {utilizationDeltaPct}%</Badge>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800">
            <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              Expected Revenue vs. Budget Used ({currencyUnitLabel})
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueChart} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid {...CHART_GRID_PROPS} />
                  <XAxis dataKey="algorithm" tick={CHART_AXIS_TICK} />
                  <YAxis tick={CHART_AXIS_TICK} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar
                    dataKey="revenue"
                    name="Expected Revenue"
                    fill={CHART_PALETTE.greedy}
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="cost"
                    name="Budget Used"
                    fill={CHART_PALETTE.dp}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 p-3.5 dark:border-slate-800">
            <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              Budget Allocation Breakdown (Allocated vs. Remaining)
            </p>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={utilizationChart} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid {...CHART_GRID_PROPS} />
                  <XAxis dataKey="algorithm" tick={CHART_AXIS_TICK} />
                  <YAxis tick={CHART_AXIS_TICK} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar
                    dataKey="allocated"
                    stackId="budget"
                    name={`Allocated (${currencyUnitLabel})`}
                    fill={CHART_PALETTE.gain}
                  />
                  <Bar
                    dataKey="remaining"
                    stackId="budget"
                    name={`Remaining (${currencyUnitLabel})`}
                    fill="#334155"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <TableContainer className="max-h-72 overflow-y-auto">
          <Table>
            <TableHead className="sticky top-0">
              <TableRow>
                <TableHeaderCell className="px-3 py-2.5">Sponsored Listing</TableHeaderCell>
                <TableHeaderCell className="px-3 py-2.5">
                  Cost / Expected Rev ({currencyUnitLabel})
                </TableHeaderCell>
                <TableHeaderCell className="px-3 py-2.5">Selection Comparison</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {inputCampaigns.map((item) => {
                const diff = classifyCampaignSelection(item.id, greedyIds, dpIds)
                return (
                  <TableRow key={item.id} interactive>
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
                      <Badge variant={diff.variant}>{diff.label}</Badge>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  )
}
