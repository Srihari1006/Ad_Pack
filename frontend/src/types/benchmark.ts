export interface BenchmarkCaseSpec {
  dataset_name: string
  campaign_count: number
  budget: number
  seed: number
  repetitions: number
}

export interface BenchmarkRequest {
  cases: BenchmarkCaseSpec[]
}

export interface BenchmarkCaseResult {
  dataset_name: string
  campaign_count: number
  budget: number
  seed: number
  repetitions: number
  greedy_selected_campaign_ids: string[]
  greedy_revenue: number
  greedy_cost: number
  greedy_selected_count: number
  greedy_median_time_ms: number
  greedy_peak_memory_kb: number | null
  dp_selected_campaign_ids: string[]
  dp_revenue: number
  dp_cost: number
  dp_selected_count: number
  dp_median_time_ms: number
  dp_peak_memory_kb: number | null
  revenue_gap: number
  improvement_pct: number
  higher_revenue_algorithm: 'knapsack_dp' | 'greedy' | 'tie'
}

export interface BenchmarkSuiteResponse {
  results: BenchmarkCaseResult[]
  total_cases: number
  saved_artifact_path: string | null
  methodology_note: string
}
