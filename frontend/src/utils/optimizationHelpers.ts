import type { BadgeVariant } from '@/components/ui'
import type { OptimizationComparisonResponse } from '@/types/optimization'

export type SelectionDiffCategory = 'both' | 'dp_only' | 'greedy_only' | 'neither'

export interface SelectionDiffBadge {
  category: SelectionDiffCategory
  label: string
  variant: BadgeVariant
}

export function classifyCampaignSelection(
  campaignId: string,
  greedyIds: ReadonlySet<string>,
  dpIds: ReadonlySet<string>,
): SelectionDiffBadge {
  const inGreedy = greedyIds.has(campaignId)
  const inDp = dpIds.has(campaignId)
  if (inGreedy && inDp) {
    return { category: 'both', label: 'Selected by Both', variant: 'emerald' }
  }
  if (inDp) {
    return { category: 'dp_only', label: 'DP Only (Optimal)', variant: 'violet' }
  }
  if (inGreedy) {
    return { category: 'greedy_only', label: 'Greedy Only', variant: 'blue' }
  }
  return { category: 'neither', label: 'Skipped by Both', variant: 'neutral' }
}

export function buildAllocationComparisonCharts(comparison: OptimizationComparisonResponse) {
  const greedyRemaining = Math.max(0, comparison.budget - comparison.greedy.total_cost)
  const dpRemaining = Math.max(0, comparison.budget - comparison.knapsack_dp.total_cost)

  return {
    revenueChart: [
      {
        algorithm: 'Greedy',
        revenue: comparison.greedy.total_revenue,
        cost: comparison.greedy.total_cost,
      },
      {
        algorithm: '0/1 Knapsack DP',
        revenue: comparison.knapsack_dp.total_revenue,
        cost: comparison.knapsack_dp.total_cost,
      },
    ],
    utilizationChart: [
      {
        algorithm: 'Greedy',
        utilizationPct: comparison.greedy.budget_utilization_pct,
        allocated: comparison.greedy.total_cost,
        remaining: greedyRemaining,
      },
      {
        algorithm: '0/1 Knapsack DP',
        utilizationPct: comparison.knapsack_dp.budget_utilization_pct,
        allocated: comparison.knapsack_dp.total_cost,
        remaining: dpRemaining,
      },
    ],
    utilizationDeltaPct: Number(
      (
        comparison.knapsack_dp.budget_utilization_pct -
        comparison.greedy.budget_utilization_pct
      ).toFixed(2),
    ),
  }
}
