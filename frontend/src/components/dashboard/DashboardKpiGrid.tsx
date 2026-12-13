import { FolderKanban, Gauge, TrendingUp, Wallet } from 'lucide-react'
import { StatCard } from '@/components/ui'
import type { Campaign } from '@/types/campaign'
import type { OptimizationRunRecord } from '@/types/workspace'

interface DashboardKpiGridProps {
  campaigns: Campaign[]
  loading: boolean
  availableBudget: number
  currencyUnitLabel: string
  totalPotentialRevenue: number
  latestRun: OptimizationRunRecord | null
}

export function DashboardKpiGrid({
  campaigns,
  loading,
  availableBudget,
  currencyUnitLabel,
  totalPotentialRevenue,
  latestRun,
}: DashboardKpiGridProps) {
  const totalRequestedCost = campaigns.reduce((sum, c) => sum + c.cost, 0)
  const avgRatio =
    campaigns.length > 0
      ? (
          campaigns.reduce((sum, c) => sum + c.revenue_to_cost_ratio, 0) / campaigns.length
        ).toFixed(2)
      : '0.00'

  const dpOutcome = latestRun?.result.knapsack_dp ?? null
  const greedyOutcome = latestRun?.result.greedy ?? null
  const remainingBudget = latestRun
    ? Math.max(0, latestRun.budget - latestRun.result.knapsack_dp.total_cost)
    : null

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total Campaigns"
        value={String(campaigns.length)}
        hint={`Requested cost: ${totalRequestedCost.toLocaleString()} ${currencyUnitLabel} · Avg ${avgRatio}x`}
        icon={FolderKanban}
        accent="blue"
        badge={campaigns.length > 0 ? 'Persisted' : 'Empty'}
        loading={loading}
      />
      <StatCard
        label="Total Advertising Budget"
        value={`${availableBudget.toLocaleString()} ${currencyUnitLabel}`}
        hint={
          totalRequestedCost > 0
            ? `${Math.min(100, Math.round((availableBudget / totalRequestedCost) * 100))}% of total requested spend`
            : 'Configured integer allocation cap'
        }
        icon={Wallet}
        accent="violet"
        badge="Integer Cap"
        loading={loading}
      />
      <StatCard
        label="Expected Revenue"
        value={
          dpOutcome
            ? `${dpOutcome.total_revenue.toLocaleString()} ${currencyUnitLabel}`
            : `${totalPotentialRevenue.toLocaleString()} ${currencyUnitLabel}`
        }
        hint={
          dpOutcome
            ? `DP optimal (B=${latestRun?.budget}) · Uncapped potential: ${totalPotentialRevenue.toLocaleString()}`
            : 'Uncapped portfolio potential (run optimizer for DP optimal)'
        }
        icon={TrendingUp}
        accent={dpOutcome ? 'emerald' : 'amber'}
        badge={dpOutcome ? 'DP Optimal' : 'Uncapped'}
        loading={loading}
      />
      <StatCard
        label="Budget Utilization"
        value={dpOutcome ? `${dpOutcome.budget_utilization_pct}%` : '—'}
        hint={
          dpOutcome && greedyOutcome
            ? `Greedy: ${greedyOutcome.budget_utilization_pct}% · Remaining: ${remainingBudget} ${currencyUnitLabel}`
            : 'Run optimization to measure DP vs. Greedy utilization'
        }
        icon={Gauge}
        accent="blue"
        badge={
          latestRun && latestRun.result.revenue_gap > 0
            ? `+${latestRun.result.improvement_pct}% DP Gain`
            : undefined
        }
        loading={loading}
      />
    </div>
  )
}
