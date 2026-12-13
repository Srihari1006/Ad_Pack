import { Download, Eye, FileSpreadsheet, Trash2 } from 'lucide-react'
import { useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  EmptyState,
  Modal,
  PageHeader,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@/components/ui'
import { useToast } from '@/hooks/useToast'
import { useWorkspace } from '@/hooks/useWorkspace'
import type { OptimizationRunRecord } from '@/types/workspace'

function downloadBlob(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function ReportsHistoryPage() {
  const {
    optimizationHistory,
    benchmarkHistory,
    currencyUnitLabel,
    clearOptimizationHistory,
    clearBenchmarkHistory,
  } = useWorkspace()
  const { pushToast } = useToast()

  const [selectedRun, setSelectedRun] = useState<OptimizationRunRecord | null>(null)
  const [confirmClearOpen, setConfirmClearOpen] = useState(false)

  function handleExportCsv() {
    if (optimizationHistory.length === 0) return
    const headers = [
      'RunID',
      'Timestamp',
      'Budget',
      'CampaignCount',
      'GreedyCost',
      'GreedyRevenue',
      'GreedyUtilizationPct',
      'GreedyTimeMs',
      'DPCost',
      'DPRevenue',
      'DPUtilizationPct',
      'DPTimeMs',
      'RevenueGap',
      'ImprovementPct',
    ]
    const rows = optimizationHistory.map((run) => [
      run.id,
      run.timestamp,
      run.budget,
      run.result.campaign_count,
      run.result.greedy.total_cost,
      run.result.greedy.total_revenue,
      run.result.greedy.budget_utilization_pct,
      run.result.greedy.execution_time_ms,
      run.result.knapsack_dp.total_cost,
      run.result.knapsack_dp.total_revenue,
      run.result.knapsack_dp.budget_utilization_pct,
      run.result.knapsack_dp.execution_time_ms,
      run.result.revenue_gap,
      run.result.improvement_pct,
    ])
    const escapeCsv = (value: string | number) => {
      const str = String(value)
      return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str
    }
    const csv = [headers.join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n')
    downloadBlob('adpack-optimization-history.csv', csv, 'text/csv;charset=utf-8;')
    pushToast({ title: 'Exported CSV report', variant: 'success' })
  }

  function handleExportJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      optimizationHistory,
      benchmarkHistory,
    }
    downloadBlob('adpack-reports.json', JSON.stringify(payload, null, 2), 'application/json')
    pushToast({ title: 'Exported JSON report', variant: 'success' })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badges={
          <>
            <Badge variant="blue">{optimizationHistory.length} Optimization Runs</Badge>
            <Badge variant="violet">{benchmarkHistory.length} Benchmark Suites</Badge>
          </>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              disabled={optimizationHistory.length === 0}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportJson}
              disabled={optimizationHistory.length === 0 && benchmarkHistory.length === 0}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmClearOpen(true)}
              disabled={optimizationHistory.length === 0 && benchmarkHistory.length === 0}
            >
              <Trash2 className="h-3.5 w-3.5 text-rose-500" />
              <span>Clear History</span>
            </Button>
          </>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Previous Optimization Runs</CardTitle>
          <CardDescription>
            Every execution from Optimization Studio with full Greedy vs. 0/1 Knapsack DP telemetry
          </CardDescription>
        </CardHeader>
        <CardContent>
          {optimizationHistory.length === 0 ? (
            <EmptyState
              icon={FileSpreadsheet}
              title="No optimization runs recorded yet"
              description="Run an optimization in Optimization Studio to automatically log revenue gaps, utilization percentages, and selected campaign breakdowns here."
            />
          ) : (
            <>
              <div className="space-y-3 md:hidden">
                {optimizationHistory.map((run) => (
                  <div
                    key={run.id}
                    className="rounded-xl border border-slate-200/80 p-3.5 text-xs dark:border-slate-800"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          Budget {run.budget} {currencyUnitLabel}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {new Date(run.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <Badge variant={run.result.revenue_gap > 0 ? 'emerald' : 'neutral'}>
                        +{run.result.revenue_gap} ({run.result.improvement_pct}%)
                      </Badge>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5 font-mono dark:bg-slate-900/70">
                      <div>
                        <p className="text-[10px] font-sans text-slate-500 dark:text-slate-400">
                          Greedy ({run.result.greedy.budget_utilization_pct}%)
                        </p>
                        <p className="mt-0.5 font-semibold text-blue-600 dark:text-blue-400">
                          {run.result.greedy.total_revenue}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-sans text-slate-500 dark:text-slate-400">
                          0/1 DP ({run.result.knapsack_dp.budget_utilization_pct}%)
                        </p>
                        <p className="mt-0.5 font-semibold text-violet-600 dark:text-violet-400">
                          {run.result.knapsack_dp.total_revenue}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <Button variant="outline" size="xs" onClick={() => setSelectedRun(run)}>
                        <Eye className="h-3.5 w-3.5" />
                        <span>Inspect Details</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden md:block">
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableHeaderCell>Timestamp</TableHeaderCell>
                        <TableHeaderCell>Budget</TableHeaderCell>
                        <TableHeaderCell>Greedy ({currencyUnitLabel})</TableHeaderCell>
                        <TableHeaderCell>DP ({currencyUnitLabel})</TableHeaderCell>
                        <TableHeaderCell>Utilization (G / DP)</TableHeaderCell>
                        <TableHeaderCell>Revenue Gap</TableHeaderCell>
                        <TableHeaderCell align="right">Inspect</TableHeaderCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {optimizationHistory.map((run) => (
                        <TableRow key={run.id} interactive>
                          <TableCell className="text-slate-600 dark:text-slate-300">
                            {new Date(run.timestamp).toLocaleString()}
                          </TableCell>
                          <TableCell mono>{run.budget}</TableCell>
                          <TableCell mono>
                            {run.result.greedy.total_revenue} ({run.result.greedy.selected_campaign_ids.join(', ') || '—'})
                          </TableCell>
                          <TableCell mono className="font-semibold text-violet-600 dark:text-violet-400">
                            {run.result.knapsack_dp.total_revenue} (
                            {run.result.knapsack_dp.selected_campaign_ids.join(', ') || '—'})
                          </TableCell>
                          <TableCell mono>
                            {run.result.greedy.budget_utilization_pct}% /{' '}
                            {run.result.knapsack_dp.budget_utilization_pct}%
                          </TableCell>
                          <TableCell>
                            <Badge variant={run.result.revenue_gap > 0 ? 'emerald' : 'neutral'}>
                              +{run.result.revenue_gap} ({run.result.improvement_pct}%)
                            </Badge>
                          </TableCell>
                          <TableCell align="right">
                            <Button variant="outline" size="xs" onClick={() => setSelectedRun(run)}>
                              <Eye className="h-3.5 w-3.5" />
                              <span>Details</span>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Measured Benchmark History</CardTitle>
          <CardDescription>
            Recorded backend benchmark suites (measured via time.perf_counter() &amp; tracemalloc)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {benchmarkHistory.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              No measured backend benchmark suites recorded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {benchmarkHistory.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 px-4 py-3 text-xs dark:border-slate-800"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {entry.suite.total_cases} Dataset Case(s)
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {new Date(entry.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <Badge variant="emerald">Backend Measured</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        open={selectedRun !== null}
        onClose={() => setSelectedRun(null)}
        title="Detailed Allocation Report"
        description={selectedRun ? `Executed at ${new Date(selectedRun.timestamp).toLocaleString()}` : ''}
        maxWidthClass="max-w-2xl"
      >
        {selectedRun && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <p className="text-slate-500 dark:text-slate-400">Budget</p>
                <p className="mt-1 font-mono text-base font-bold">{selectedRun.budget}</p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <p className="text-slate-500 dark:text-slate-400">Greedy Revenue</p>
                <p className="mt-1 font-mono text-base font-bold text-blue-600 dark:text-blue-400">
                  {selectedRun.result.greedy.total_revenue}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <p className="text-slate-500 dark:text-slate-400">DP Revenue</p>
                <p className="mt-1 font-mono text-base font-bold text-violet-600 dark:text-violet-400">
                  {selectedRun.result.knapsack_dp.total_revenue}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <p className="text-slate-500 dark:text-slate-400">Revenue Gap</p>
                <p className="mt-1 font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
                  +{selectedRun.result.revenue_gap} ({selectedRun.result.improvement_pct}%)
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                <p className="mb-2 font-semibold text-blue-600 dark:text-blue-400">
                  Greedy Selection ({selectedRun.result.greedy.selected_campaigns.length})
                </p>
                <ul className="space-y-1.5">
                  {selectedRun.result.greedy.selected_campaigns.map((c) => (
                    <li key={c.id} className="flex justify-between font-mono">
                      <span>
                        {c.id} · {c.name}
                      </span>
                      <span>
                        {c.cost} / {c.revenue}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                <p className="mb-2 font-semibold text-violet-600 dark:text-violet-400">
                  0/1 Knapsack DP Selection ({selectedRun.result.knapsack_dp.selected_campaigns.length})
                </p>
                <ul className="space-y-1.5">
                  {selectedRun.result.knapsack_dp.selected_campaigns.map((c) => (
                    <li key={c.id} className="flex justify-between font-mono">
                      <span>
                        {c.id} · {c.name}
                      </span>
                      <span>
                        {c.cost} / {c.revenue}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear Recorded History"
        message="This removes all locally stored optimization and benchmark history logs from your browser."
        confirmLabel="Clear History"
        onConfirm={() => {
          clearOptimizationHistory()
          clearBenchmarkHistory()
          setConfirmClearOpen(false)
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  )
}
