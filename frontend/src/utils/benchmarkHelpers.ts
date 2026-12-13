import type { BenchmarkCaseResult } from '@/types/benchmark'

export interface BenchmarkSuiteSummary {
  totalCases: number
  dpWinsCount: number
  maxRevenueGap: number
  avgImprovementPct: number
  maxGreedyTimeMs: number
  maxDpTimeMs: number
  maxGreedyMemoryKb: number | null
  maxDpMemoryKb: number | null
}

export function summarizeBenchmarkResults(
  results: BenchmarkCaseResult[],
): BenchmarkSuiteSummary | null {
  if (results.length === 0) return null

  let dpWinsCount = 0
  let maxRevenueGap = 0
  let sumImprovementPct = 0
  let maxGreedyTimeMs = 0
  let maxDpTimeMs = 0
  let maxGreedyMemoryKb: number | null = null
  let maxDpMemoryKb: number | null = null

  for (const r of results) {
    if (r.higher_revenue_algorithm === 'knapsack_dp') {
      dpWinsCount += 1
    }
    if (r.revenue_gap > maxRevenueGap) {
      maxRevenueGap = r.revenue_gap
    }
    sumImprovementPct += r.improvement_pct
    if (r.greedy_median_time_ms > maxGreedyTimeMs) {
      maxGreedyTimeMs = r.greedy_median_time_ms
    }
    if (r.dp_median_time_ms > maxDpTimeMs) {
      maxDpTimeMs = r.dp_median_time_ms
    }
    if (r.greedy_peak_memory_kb !== null) {
      maxGreedyMemoryKb =
        maxGreedyMemoryKb === null
          ? r.greedy_peak_memory_kb
          : Math.max(maxGreedyMemoryKb, r.greedy_peak_memory_kb)
    }
    if (r.dp_peak_memory_kb !== null) {
      maxDpMemoryKb =
        maxDpMemoryKb === null
          ? r.dp_peak_memory_kb
          : Math.max(maxDpMemoryKb, r.dp_peak_memory_kb)
    }
  }

  return {
    totalCases: results.length,
    dpWinsCount,
    maxRevenueGap,
    avgImprovementPct:
      Math.round((sumImprovementPct / results.length + Number.EPSILON) * 100) / 100,
    maxGreedyTimeMs: Number(maxGreedyTimeMs.toFixed(4)),
    maxDpTimeMs: Number(maxDpTimeMs.toFixed(4)),
    maxGreedyMemoryKb,
    maxDpMemoryKb,
  }
}
