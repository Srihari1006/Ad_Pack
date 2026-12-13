import { History, Layers } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { CHART_PALETTE, CHART_TOOLTIP_STYLE } from '@/components/charts/chartTheme'
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
} from '@/components/ui'
import type { Campaign } from '@/types/campaign'
import type { OptimizationRunRecord } from '@/types/workspace'

interface RecentActivitySectionProps {
  campaigns: Campaign[]
  campaignsLoading: boolean
  optimizationHistory: OptimizationRunRecord[]
}

export function RecentActivitySection({
  campaigns,
  campaignsLoading,
  optimizationHistory,
}: RecentActivitySectionProps) {
  const categoryDistribution = useMemo(() => {
    const counts = new Map<string, number>()
    for (const c of campaigns) {
      const key = c.category || 'Uncategorized'
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return Array.from(counts.entries()).map(([name, value]) => ({ name, value }))
  }, [campaigns])

  return (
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
            <CardTitle>Recent Campaign Activity</CardTitle>
            <CardDescription>Latest entries in persisted storage</CardDescription>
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
                  <Badge variant="blue">{item.revenue_to_cost_ratio.toFixed(2)}x</Badge>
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
  )
}
