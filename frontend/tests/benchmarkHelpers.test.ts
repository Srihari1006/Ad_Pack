import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { BenchmarkCaseResult } from '../src/types/benchmark.ts'
import { summarizeBenchmarkResults } from '../src/utils/benchmarkHelpers.ts'

const SAMPLE_RESULTS: BenchmarkCaseResult[] = [
  {
    dataset_name: 'Small (n=10, B=50)',
    campaign_count: 10,
    budget: 50,
    seed: 101,
    repetitions: 5,
    greedy_selected_campaign_ids: ['B001'],
    greedy_revenue: 110,
    greedy_cost: 50,
    greedy_selected_count: 1,
    greedy_median_time_ms: 0.05,
    greedy_peak_memory_kb: 1.0,
    dp_selected_campaign_ids: ['B001'],
    dp_revenue: 110,
    dp_cost: 50,
    dp_selected_count: 1,
    dp_median_time_ms: 0.21,
    dp_peak_memory_kb: 5.59,
    revenue_gap: 0,
    improvement_pct: 0,
    higher_revenue_algorithm: 'tie',
  },
  {
    dataset_name: 'Small (n=10, B=100)',
    campaign_count: 10,
    budget: 100,
    seed: 102,
    repetitions: 5,
    greedy_selected_campaign_ids: ['B001'],
    greedy_revenue: 169,
    greedy_cost: 90,
    greedy_selected_count: 2,
    greedy_median_time_ms: 0.03,
    greedy_peak_memory_kb: 1.05,
    dp_selected_campaign_ids: ['B002', 'B003'],
    dp_revenue: 207,
    dp_cost: 100,
    dp_selected_count: 3,
    dp_median_time_ms: 0.25,
    dp_peak_memory_kb: 9.66,
    revenue_gap: 38,
    improvement_pct: 22.49,
    higher_revenue_algorithm: 'knapsack_dp',
  },
]

describe('benchmarkHelpers', () => {
  it('returns null when results list is empty', () => {
    assert.equal(summarizeBenchmarkResults([]), null)
  })

  it('aggregates measured benchmark metrics accurately', () => {
    const summary = summarizeBenchmarkResults(SAMPLE_RESULTS)
    assert.ok(summary)
    assert.equal(summary.totalCases, 2)
    assert.equal(summary.dpWinsCount, 1)
    assert.equal(summary.maxRevenueGap, 38)
    assert.equal(summary.avgImprovementPct, 11.25)
    assert.equal(summary.maxGreedyTimeMs, 0.05)
    assert.equal(summary.maxDpTimeMs, 0.25)
    assert.equal(summary.maxGreedyMemoryKb, 1.05)
    assert.equal(summary.maxDpMemoryKb, 9.66)
  })
})
