export type AlgorithmId = 'greedy' | 'knapsack_dp'

export interface OptimizationCampaignInput {
  id: string
  name: string
  cost: number
  revenue: number
}

export interface OptimizationRequest {
  budget: number
  campaigns: OptimizationCampaignInput[]
}

export interface AlgorithmOutcome {
  algorithm: AlgorithmId
  selected_campaign_ids: string[]
  selected_campaigns: OptimizationCampaignInput[]
  total_cost: number
  total_revenue: number
  budget_utilization_pct: number
  execution_time_ms: number
  peak_memory_kb: number | null
}

export interface OptimizationComparisonResponse {
  budget: number
  campaign_count: number
  greedy: AlgorithmOutcome
  knapsack_dp: AlgorithmOutcome
  revenue_gap: number
  improvement_pct: number
  dp_is_strictly_better: boolean
}
