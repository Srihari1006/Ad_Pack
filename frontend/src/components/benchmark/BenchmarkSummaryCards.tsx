import { Award, Clock, HardDrive, TrendingUp } from 'lucide-react'
import { StatCard } from '@/components/ui'
import type { BenchmarkCaseResult } from '@/types/benchmark'
import { summarizeBenchmarkResults } from '@/utils/benchmarkHelpers'

interface BenchmarkSummaryCardsProps {
  results: BenchmarkCaseResult[]
  currencyUnitLabel: string
  loading?: boolean
}

export function BenchmarkSummaryCards({
  results,
  currencyUnitLabel,
  loading = false,
}: BenchmarkSummaryCardsProps) {
  const summary = summarizeBenchmarkResults(results)

  if (!summary && !loading) return null

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Max DP Revenue Gain"
        value={summary ? `+${summary.maxRevenueGap} ${currencyUnitLabel}` : '—'}
        hint={
          summary
            ? `Avg improvement: +${summary.avgImprovementPct}% across ${summary.totalCases} cases`
            : ''
        }
        icon={TrendingUp}
        accent="emerald"
        loading={loading}
      />
      <StatCard
        label="DP Outperformed"
        value={summary ? `${summary.dpWinsCount} / ${summary.totalCases}` : '—'}
        hint="Cases where DP strictly beat Greedy revenue"
        icon={Award}
        accent="violet"
        badge={summary && summary.dpWinsCount > 0 ? 'Divergence Verified' : undefined}
        loading={loading}
      />
      <StatCard
        label="Peak Median Runtime"
        value={summary ? `${summary.maxDpTimeMs} ms` : '—'}
        hint={
          summary
            ? `Greedy peak: ${summary.maxGreedyTimeMs} ms (time.perf_counter)`
            : ''
        }
        icon={Clock}
        accent="blue"
        loading={loading}
      />
      <StatCard
        label="Peak Est. Memory"
        value={
          summary && summary.maxDpMemoryKb !== null ? `${summary.maxDpMemoryKb} KB` : '—'
        }
        hint={
          summary && summary.maxGreedyMemoryKb !== null
            ? `Greedy peak: ${summary.maxGreedyMemoryKb} KB (tracemalloc)`
            : 'Python heap allocation estimate'
        }
        icon={HardDrive}
        accent="amber"
        loading={loading}
      />
    </div>
  )
}
