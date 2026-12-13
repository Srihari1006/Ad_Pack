import { ArrowRight, Cpu, PieChart as PieIcon, Play, TrendingUp } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartCard } from '@/components/charts/ChartCard'
import {
  CHART_AXIS_TICK,
  CHART_GRID_PROPS,
  CHART_PALETTE,
  CHART_TOOLTIP_STYLE,
} from '@/components/charts/chartTheme'
import { Badge, Button, EmptyState, Skeleton } from '@/components/ui'
import type { OptimizationRunRecord } from '@/types/workspace'

interface AlgorithmAndBudgetChartsProps {
  latestRun: OptimizationRunRecord | null
  totalPotentialRevenue: number
  availableBudget: number
  campaignCount: number
  currencyUnitLabel: string
  runningQuickOptimize: boolean
  loading: boolean
  onQuickOptimize: () => Promise<void>
}

export function AlgorithmAndBudgetCharts({
  latestRun,
  totalPotentialRevenue,
  availableBudget,
  campaignCount,
  currencyUnitLabel,
  runningQuickOptimize,
  loading,
  onQuickOptimize,
}: AlgorithmAndBudgetChartsProps) {
  const greedyVsDpData = useMemo(() => {
    if (!latestRun) return []
    return [
      {
        algorithm: 'Greedy Baseline',
        revenue: latestRun.result.greedy.total_revenue,
        cost: latestRun.result.greedy.total_cost,
      },
      {
        algorithm: '0/1 Knapsack DP',
        revenue: latestRun.result.knapsack_dp.total_revenue,
        cost: latestRun.result.knapsack_dp.total_cost,
      },
    ]
  }, [latestRun])

  const revenueComparisonData = useMemo(() => {
    if (!latestRun) {
      return [{ label: 'Uncapped Potential', value: totalPotentialRevenue }]
    }
    return [
      { label: 'Greedy', value: latestRun.result.greedy.total_revenue },
      { label: 'DP Optimal', value: latestRun.result.knapsack_dp.total_revenue },
      { label: 'Uncapped Potential', value: totalPotentialRevenue },
    ]
  }, [latestRun, totalPotentialRevenue])

  const allocationPieData = useMemo(() => {
    if (!latestRun) return []
    const allocated = latestRun.result.knapsack_dp.total_cost
    const unallocated = Math.max(0, latestRun.budget - allocated)
    return [
      { name: 'DP Allocated', value: allocated, color: CHART_PALETTE.dp },
      { name: 'Unallocated', value: unallocated, color: '#334155' },
    ]
  }, [latestRun])

  const runActionEmptyState = (
    <EmptyState
      icon={Cpu}
      title="Awaiting optimization run"
      description={
        campaignCount > 0
          ? `Run live optimization against B = ${availableBudget} ${currencyUnitLabel} to compare Greedy vs. 0/1 Knapsack DP.`
          : 'Add campaigns first, then run Greedy vs. 0/1 Knapsack DP optimization.'
      }
      action={
        campaignCount > 0 ? (
          <Button
            variant="primary"
            size="sm"
            isLoading={runningQuickOptimize}
            onClick={() => void onQuickOptimize()}
          >
            {!runningQuickOptimize && <Play className="h-3.5 w-3.5" />}
            <span>Run Live Optimization</span>
          </Button>
        ) : (
          <Link to="/studio">
            <Button variant="outline" size="sm">
              <span>Open Studio</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        )
      }
    />
  )

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <ChartCard
        title="Greedy vs. 0/1 Knapsack DP"
        description={
          latestRun
            ? `B = ${latestRun.budget} (${latestRun.result.campaign_count} campaigns)`
            : 'Side-by-side revenue & cost comparison'
        }
        icon={Cpu}
        iconColorClass="text-blue-500"
        headerRight={
          latestRun ? (
            <Badge variant={latestRun.result.dp_is_strictly_better ? 'violet' : 'emerald'}>
              {latestRun.result.dp_is_strictly_better
                ? `+${latestRun.result.improvement_pct}% DP`
                : 'Tied'}
            </Badge>
          ) : undefined
        }
        heightClass={latestRun && !loading ? 'h-52' : 'h-auto'}
        footer={
          latestRun ? (
            <div className="flex items-center justify-between rounded-lg border border-slate-200/80 px-3 py-2 text-xs dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Revenue Gap (DP - Greedy)</span>
              <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                +{latestRun.result.revenue_gap} {currencyUnitLabel}
              </span>
            </div>
          ) : null
        }
      >
        {loading ? (
          <Skeleton className="h-52 w-full" />
        ) : !latestRun ? (
          runActionEmptyState
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={greedyVsDpData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid {...CHART_GRID_PROPS} />
              <XAxis dataKey="algorithm" tick={CHART_AXIS_TICK} />
              <YAxis tick={CHART_AXIS_TICK} />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
              <Bar
                dataKey="revenue"
                name="Expected Revenue"
                fill={CHART_PALETTE.greedy}
                radius={[5, 5, 0, 0]}
              />
              <Bar dataKey="cost" name="Budget Used" fill={CHART_PALETTE.dp} radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <ChartCard
        title="Revenue Comparison"
        description="Constrained algorithm returns vs. uncapped portfolio potential"
        icon={TrendingUp}
        iconColorClass="text-emerald-500"
        heightClass="h-56"
      >
        {loading ? (
          <Skeleton className="h-56 w-full" />
        ) : campaignCount === 0 && !latestRun ? (
          <EmptyState
            icon={TrendingUp}
            title="No revenue baseline yet"
            description="Portfolio potential and optimized revenue bars render once campaigns exist."
          />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueComparisonData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid {...CHART_GRID_PROPS} />
              <XAxis dataKey="label" tick={CHART_AXIS_TICK} />
              <YAxis tick={CHART_AXIS_TICK} />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
              <Bar dataKey="value" name={`Revenue (${currencyUnitLabel})`} radius={[6, 6, 0, 0]}>
                {revenueComparisonData.map((entry, idx) => (
                  <Cell
                    key={entry.label}
                    fill={
                      entry.label === 'DP Optimal'
                        ? CHART_PALETTE.dp
                        : entry.label === 'Greedy'
                          ? CHART_PALETTE.greedy
                          : '#f59e0b'
                    }
                    data-idx={idx}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <ChartCard
        title="Budget Allocation Visualization"
        description={
          latestRun
            ? `DP allocated ${latestRun.result.knapsack_dp.total_cost} of ${latestRun.budget} ${currencyUnitLabel}`
            : 'Allocated vs. remaining capacity breakdown'
        }
        icon={PieIcon}
        iconColorClass="text-violet-500"
        heightClass={latestRun && !loading ? 'h-48' : 'h-auto'}
        footer={
          latestRun ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
                Allocated: <strong className="font-mono">{latestRun.result.knapsack_dp.total_cost}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                Remaining:{' '}
                <strong className="font-mono">
                  {Math.max(0, latestRun.budget - latestRun.result.knapsack_dp.total_cost)}
                </strong>
              </span>
            </div>
          ) : null
        }
      >
        {loading ? (
          <Skeleton className="h-48 w-full" />
        ) : !latestRun ? (
          runActionEmptyState
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={allocationPieData}
                dataKey="value"
                nameKey="name"
                innerRadius={45}
                outerRadius={72}
                paddingAngle={2}
              >
                {allocationPieData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </ChartCard>
    </div>
  )
}
