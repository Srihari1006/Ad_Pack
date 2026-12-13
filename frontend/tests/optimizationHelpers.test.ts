import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { OptimizationComparisonResponse } from '../src/types/optimization.ts'
import {
  buildAllocationComparisonCharts,
  classifyCampaignSelection,
} from '../src/utils/optimizationHelpers.ts'

const MOCK_RESPONSE: OptimizationComparisonResponse = {
  budget: 10,
  campaign_count: 3,
  greedy: {
    algorithm: 'greedy',
    selected_campaign_ids: ['A'],
    selected_campaigns: [{ id: 'A', name: 'Campaign A', cost: 6, revenue: 10 }],
    total_cost: 6,
    total_revenue: 10,
    budget_utilization_pct: 60,
    execution_time_ms: 0.05,
    peak_memory_kb: 0.4,
  },
  knapsack_dp: {
    algorithm: 'knapsack_dp',
    selected_campaign_ids: ['B', 'C'],
    selected_campaigns: [
      { id: 'B', name: 'Campaign B', cost: 5, revenue: 6 },
      { id: 'C', name: 'Campaign C', cost: 5, revenue: 6 },
    ],
    total_cost: 10,
    total_revenue: 12,
    budget_utilization_pct: 100,
    execution_time_ms: 0.11,
    peak_memory_kb: 0.85,
  },
  revenue_gap: 2,
  improvement_pct: 20,
  dp_is_strictly_better: true,
}

describe('optimizationHelpers', () => {
  it('classifies campaign selection differences across Greedy and DP', () => {
    const greedy = new Set(['A', 'D'])
    const dp = new Set(['B', 'C', 'D'])

    assert.equal(classifyCampaignSelection('A', greedy, dp).category, 'greedy_only')
    assert.equal(classifyCampaignSelection('B', greedy, dp).category, 'dp_only')
    assert.equal(classifyCampaignSelection('D', greedy, dp).category, 'both')
    assert.equal(classifyCampaignSelection('Z', greedy, dp).category, 'neither')
  })

  it('derives revenue, utilization, and allocation chart series accurately', () => {
    const charts = buildAllocationComparisonCharts(MOCK_RESPONSE)
    assert.equal(charts.revenueChart.length, 2)
    assert.equal(charts.utilizationChart[0].remaining, 4)
    assert.equal(charts.utilizationChart[1].remaining, 0)
    assert.equal(charts.utilizationDeltaPct, 40)
  })
})
