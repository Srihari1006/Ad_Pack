import {
  ArrowRight,
  Cpu,
  FolderKanban,
  Gauge,
  History,
  Layers,
  Plus,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react'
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
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  PageHeader,
  Skeleton,
  StatCard,
} from '@/components/ui'
import { useWorkspace } from '@/hooks/useWorkspace'

export function OverviewDashboardPage() {
  const {
    campaigns,
    campaignsLoading,
    campaignsError,
    availableBudget,
    currencyUnitLabel,
    optimizationHistory,
    seedWorkedExampleCampaigns,
    seedMarketplacePreset,
  } = useWorkspace()

  const totalPotentialRevenue = useMemo(
    () => campaigns.reduce((acc, item) => acc + item.expected_revenue, 0),
    [campaigns],
  )

  const latestRun = optimizationHistory[0] ?? null

  const campaignBarData = useMemo(
    () =>
      campaigns.slice(0, 10).map((c) => ({
        name: c.id.length > 10 ? `${c.id.slice(0, 10)}…` : c.id,
        fullName: c.name,
        cost: c.cost,
        revenue: c.expected_revenue,
      })),
    [campaigns],
  )

  const greedyVsDpChartData = useMemo(() => {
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

  const categoryDistribution = useMemo(() => {
    const counts = new Map<string, number>()
    for (const c of campaigns) {
      const key = c.category || 'Uncategorized'
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }))
  }, [campaigns])

  return (
    <div className="space-y-6">
      <PageHeader
        badges={
          <>
            <Badge variant="blue">Live Portfolio Metrics</Badge>
            {latestRun && (
              <Badge variant={latestRun.result.dp_is_strictly_better ? 'violet' : 'emerald'}>
                Latest DP Gap: +{latestRun.result.revenue_gap} {currencyUnitLabel}
              </Badge>
            )}
          </>
        }
        actions={
          <>
            <Link to="/campaigns">
              <Button variant="outline" size="sm">
                <Plus className="h-3.5 w-3.5" />
                <span>Manage Campaigns</span>
              </Button>
            </Link>
            <Link to="/studio">
              <Button variant="primary" size="sm">
                <Cpu className="h-3.5 w-3.5" />
                <span>Open Optimization Studio</span>
              </Button>
            </Link>
          </>
        }
      />

      {campaignsError && (
        <Alert variant="error" title="Backend synchronization failed">
          {campaignsError}
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Campaigns"
          value={campaignsLoading ? '...' : String(campaigns.length)}
          hint="Active requests in persisted inventory"
          icon={FolderKanban}
          accent="blue"
        />
        <StatCard
          label="Available Budget"
          value={`${availableBudget.toLocaleString()} ${currencyUnitLabel}`}
          hint="Configured integer allocation cap"
          icon={Wallet}
          accent="violet"
        />
        <StatCard
          label="Potential Revenue"
          value={`${totalPotentialRevenue.toLocaleString()} ${currencyUnitLabel}`}
          hint="Uncapped sum of all active requests"
          icon={Layers}
          accent="amber"
          badge="Uncapped"
        />
        <StatCard
          label="Latest Optimized"
          value={
            latestRun
              ? `${latestRun.result.knapsack_dp.total_revenue.toLocaleString()} ${currencyUnitLabel}`
              : '—'
          }
          hint={
            latestRun
              ? `DP optimal within B = ${latestRun.budget}`
              : 'Run Optimization Studio to compute'
          }
          icon={TrendingUp}
          accent="emerald"
          badge={latestRun ? 'DP Optimal' : undefined}
        />
        <StatCard
          label="Budget Utilization"
          value={latestRun ? `${latestRun.result.knapsack_dp.budget_utilization_pct}%` : '—'}
          hint={
            latestRun
              ? `Greedy used ${latestRun.result.greedy.budget_utilization_pct}%`
              : 'Awaiting optimization run'
          }
          icon={Gauge}
          accent="blue"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartCard
          className="lg:col-span-2"
          title="Campaign Cost vs. Expected Revenue"
          description="Live comparison across up to 10 campaigns in your inventory"
          headerRight={<Badge variant="blue">{campaigns.length} Total</Badge>}
          heightClass="h-64"
        >
          {campaignsLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : campaignBarData.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="No campaigns in inventory yet"
              description="Add campaigns manually or load the worked A/B/C example to inspect cost vs. expected revenue."
              action={
                <>
                  <Button variant="primary" size="sm" onClick={() => void seedWorkedExampleCampaigns()}>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Load A/B/C Example</span>
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => void seedMarketplacePreset()}>
                    <span>Load Marketplace Sample</span>
                  </Button>
                </>
              }
            />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={campaignBarData} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid {...CHART_GRID_PROPS} />
                <XAxis dataKey="name" tick={CHART_AXIS_TICK} />
                <YAxis tick={CHART_AXIS_TICK} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                <Bar
                  dataKey="cost"
                  name={`Cost (${currencyUnitLabel})`}
                  fill={CHART_PALETTE.dp}
                  radius={[5, 5, 0, 0]}
                />
                <Bar
                  dataKey="revenue"
                  name={`Expected Revenue (${currencyUnitLabel})`}
                  fill={CHART_PALETTE.greedy}
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          title="Greedy vs. 0/1 Knapsack DP"
          description={
            latestRun
              ? `Latest run at budget B = ${latestRun.budget} (${latestRun.result.campaign_count} campaigns)`
              : 'No optimization executed yet'
          }
          heightClass={latestRun ? 'h-52' : 'h-auto'}
          footer={
            latestRun ? (
              <div className="flex items-center justify-between rounded-lg border border-slate-200/80 px-3 py-2 text-xs dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">Improvement</span>
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  +{latestRun.result.revenue_gap} ({latestRun.result.improvement_pct}%)
                </span>
              </div>
            ) : null
          }
        >
          {!latestRun ? (
            <EmptyState
              icon={Cpu}
              title="No optimization run yet"
              description="Execute an allocation run in Optimization Studio to compare Greedy vs. DP revenue."
              action={
                <Link to="/studio">
                  <Button variant="primary" size="sm">
                    <span>Go to Optimization Studio</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              }
            />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={greedyVsDpChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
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
                <Bar
                  dataKey="cost"
                  name="Cost Used"
                  fill={CHART_PALETTE.dp}
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Campaign Distribution</CardTitle>
            <CardDescription>Breakdown by marketplace category</CardDescription>
          </CardHeader>
          <CardContent>
            {campaignsLoading ? (
              <Skeleton className="h-52 w-full" />
            ) : categoryDistribution.length === 0 ? (
              <EmptyState
                icon={Layers}
                title="No categories to display"
                description="Campaign categories appear here once campaigns are added."
              />
            ) : (
              <div className="space-y-3">
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryDistribution}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={42}
                        outerRadius={68}
                        paddingAngle={3}
                      >
                        {categoryDistribution.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={CHART_PALETTE.categories[idx % CHART_PALETTE.categories.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-2">
                  {categoryDistribution.map((entry, idx) => (
                    <span
                      key={entry.name}
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-2.5 py-0.5 text-[11px] text-slate-600 dark:border-slate-800 dark:text-slate-300"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor:
                            CHART_PALETTE.categories[idx % CHART_PALETTE.categories.length],
                        }}
                      />
                      {entry.name} ({entry.value})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Campaigns</CardTitle>
              <CardDescription>Latest entries in SQLite/JSON storage</CardDescription>
            </div>
            <Link
              to="/campaigns"
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {campaignsLoading ? (
              <div className="space-y-2.5">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : campaigns.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No campaigns stored yet.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {campaigns.slice(0, 5).map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900 dark:text-white">{item.name}</p>
                      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {item.id} · Cost {item.cost} · Rev {item.expected_revenue}
                      </p>
                    </div>
                    <Badge variant="blue">{item.revenue_to_cost_ratio}x</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Optimization Activity</CardTitle>
              <CardDescription>Audit log of executed solver comparisons</CardDescription>
            </div>
            <Link
              to="/reports"
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Reports
            </Link>
          </CardHeader>
          <CardContent>
            {optimizationHistory.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                <History className="mb-2 h-5 w-5 text-slate-400" />
                <p>No optimization history recorded yet.</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {optimizationHistory.slice(0, 4).map((run) => (
                  <li key={run.id} className="flex items-center justify-between gap-2 py-2.5 text-xs">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 dark:text-white">
                        B = {run.budget} · {run.result.campaign_count} campaigns
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {new Date(run.timestamp).toLocaleTimeString()} · Greedy{' '}
                        {run.result.greedy.total_revenue} vs DP {run.result.knapsack_dp.total_revenue}
                      </p>
                    </div>
                    <Badge variant={run.result.revenue_gap > 0 ? 'violet' : 'emerald'}>
                      +{run.result.revenue_gap}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
