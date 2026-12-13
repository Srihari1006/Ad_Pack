import { BookOpen, ChevronDown, ChevronUp, Cpu, GitBranch, Layers } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'

const DP_TABLE_ABC = [
  { rowLabel: '0 (Empty)', values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { rowLabel: '1 (+A: c=6, r=10)', values: [0, 0, 0, 0, 0, 0, 10, 10, 10, 10, 10] },
  { rowLabel: '2 (+B: c=5, r=6)', values: [0, 0, 0, 0, 0, 6, 10, 10, 10, 10, 10] },
  { rowLabel: '3 (+C: c=5, r=6)', values: [0, 0, 0, 0, 0, 6, 10, 10, 10, 10, 12] },
]

export function AlgorithmExplainer({ defaultOpen = true }: { defaultOpen?: boolean }) {
  const [expanded, setExpanded] = useState(defaultOpen)

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <CardTitle>How AdPack Works: Greedy Baseline vs. 0/1 Knapsack DP</CardTitle>
            <CardDescription>
              Algorithmic intuition, official A/B/C worked example, 2D table backtracking, and
              pseudo-polynomial complexity
            </CardDescription>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <span>{expanded ? 'Collapse' : 'Expand'}</span>
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </CardHeader>

      {expanded && (
        <CardContent className="space-y-6 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-blue-500/25 bg-blue-50/40 p-4 dark:bg-blue-500/5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  1. Greedy Ratio Heuristic
                </h4>
                <Badge variant="blue">O(n log n)</Badge>
              </div>
              <p>
                For each campaign, Greedy computes <code className="font-mono">ratio = expected_revenue / cost</code>{' '}
                (with positive zero-cost campaigns ranked first without dividing by zero) and sorts
                descending, preserving original input order on ties. It scans once and takes each
                campaign that fits in remaining budget.
              </p>
              <p className="font-medium text-slate-800 dark:text-slate-200">
                Why Greedy can fail:
              </p>
              <p>
                A high-ratio campaign can consume an awkward chunk of budget, leaving leftover
                capacity too small for complementary campaigns whose combined revenue is higher.
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-violet-500/25 bg-violet-50/40 p-4 dark:bg-violet-500/5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  2. 0/1 Knapsack Dynamic Programming
                </h4>
                <Badge variant="violet">O(nB) Optimal</Badge>
              </div>
              <p>
                DP solves every subproblem <code className="font-mono">DP[i][w]</code> (best
                revenue using the first <code className="font-mono">i</code> campaigns within integer
                budget <code className="font-mono">w</code>) via take-or-skip transitions:
              </p>
              <pre className="overflow-x-auto rounded-lg bg-slate-900 p-2.5 font-mono text-[11px] text-slate-100">
                {`DP[i][w] = DP[i-1][w]                                   if cost[i] > w\nDP[i][w] = max(DP[i-1][w], revenue[i] + DP[i-1][w-cost[i]])  otherwise`}
              </pre>
              <p>
                Because every feasible subset builds on an optimal prefix subproblem (optimal
                substructure) and integer capacities overlap, the 2D table guarantees the global
                maximum revenue for integer budgets.
              </p>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200/90 p-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-violet-500" />
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Official Worked Example (Budget B = 10) &amp; Backtracking Reconstruction
                </h4>
              </div>
              <Badge variant="emerald">DP Gains +2 (+20%)</Badge>
            </div>

            <p>
              Given <strong>A</strong> (cost 6, rev 10, ratio 1.67), <strong>B</strong> (cost 5,
              rev 6, ratio 1.20), and <strong>C</strong> (cost 5, rev 6, ratio 1.20): Greedy picks{' '}
              <strong>A</strong> first, leaving 4 budget—neither B nor C fits, yielding{' '}
              <strong>10</strong>. DP evaluates all combinations in the 2D table below and reaches{' '}
              <code className="font-mono font-semibold text-violet-600 dark:text-violet-400">
                DP[3][10] = 12
              </code>
              .
            </p>

            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-center font-mono text-[11px]">
                <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2 text-left">Item \ Capacity w</th>
                    {Array.from({ length: 11 }, (_, w) => (
                      <th key={w} className="px-2 py-2">
                        {w}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {DP_TABLE_ABC.map((row, rIdx) => (
                    <tr key={row.rowLabel}>
                      <td className="px-3 py-2 text-left font-semibold text-slate-900 dark:text-slate-100">
                        {row.rowLabel}
                      </td>
                      {row.values.map((val, wIdx) => {
                        const isPath =
                          (rIdx === 3 && wIdx === 10) ||
                          (rIdx === 2 && wIdx === 5) ||
                          (rIdx === 1 && wIdx === 0)
                        return (
                          <td
                            key={wIdx}
                            className={`px-2 py-2 tabular-nums ${
                              isPath
                                ? 'bg-violet-500/20 font-bold text-violet-700 dark:text-violet-300'
                                : ''
                            }`}
                          >
                            {val}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              <strong>Backtracking path:</strong> At <code className="font-mono">(3, 10)</code>,{' '}
              <code className="font-mono">12 != 10</code> → select <strong>C</strong> (w → 5). At{' '}
              <code className="font-mono">(2, 5)</code>, <code className="font-mono">6 != 0</code> →
              select <strong>B</strong> (w → 0). At <code className="font-mono">(1, 0)</code>,{' '}
              <code className="font-mono">0 == 0</code> → skip <strong>A</strong>. Reconstructed
              optimal selection: <strong>B + C</strong> (cost 10, revenue 12).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200/90 p-4 dark:border-slate-800">
              <div className="mb-2 flex items-center gap-2">
                <Cpu className="h-4 w-4 text-blue-500" />
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Complexity Comparison
                </h4>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-1.5">Method</th>
                    <th className="py-1.5">Time</th>
                    <th className="py-1.5">Space</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono dark:divide-slate-800">
                  <tr>
                    <td className="py-1.5 font-sans font-medium">Greedy Baseline</td>
                    <td className="py-1.5">O(n log n)</td>
                    <td className="py-1.5">O(n)</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 font-sans font-medium">2D Knapsack DP</td>
                    <td className="py-1.5">O(nB)</td>
                    <td className="py-1.5">O(nB)</td>
                  </tr>
                  <tr>
                    <td className="py-1.5 font-sans font-medium">1D Score-Only DP</td>
                    <td className="py-1.5">O(nB)</td>
                    <td className="py-1.5">O(B)</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border border-slate-200/90 p-4 dark:border-slate-800">
              <div className="mb-2 flex items-center gap-2">
                <Layers className="h-4 w-4 text-amber-500" />
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Why DP is Pseudo-Polynomial
                </h4>
              </div>
              <p>
                Although <code className="font-mono">O(nB)</code> looks polynomial in two variables,{' '}
                <code className="font-mono">B</code> is a numeric magnitude rather than input size.
                Representing <code className="font-mono">B</code> in binary requires only{' '}
                <code className="font-mono">b = log₂(B)</code> bits, so{' '}
                <code className="font-mono">O(nB) = O(n · 2ᵇ)</code> is exponential in the bit-length
                of the budget. That is why AdPack enforces integer budget units and a configurable{' '}
                <code className="font-mono">MAX_DP_BUDGET</code> cap.
              </p>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  )
}
