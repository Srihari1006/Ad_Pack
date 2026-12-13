import {
  BarChart3,
  Clock,
  Download,
  HardDrive,
  Percent,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  TrendingUp,
} from 'lucide-react'
import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { normalizeApiError } from '@/api/client'
import { BenchmarkHistoryBar } from '@/components/benchmark/BenchmarkHistoryBar'
import { BenchmarkSummaryCards } from '@/components/benchmark/BenchmarkSummaryCards'
import { ChartCard } from '@/components/charts/ChartCard'
import {
  CHART_AXIS_TICK,
  CHART_GRID_PROPS,
  CHART_PALETTE,
  CHART_TOOLTIP_STYLE,
} from '@/components/charts/chartTheme'
import { AlgorithmExplainer } from '@/components/optimization/AlgorithmExplainer'
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  FormField,
  IconButton,
  Input,
  PageHeader,
  Skeleton,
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
import { benchmarkService } from '@/services/benchmarkService'
import type { BenchmarkCaseSpec, BenchmarkSuiteResponse } from '@/types/benchmark'

const DEFAULT_CASES: BenchmarkCaseSpec[] = [
  { dataset_name: 'Small (n=10, B=50)', campaign_count: 10, budget: 50, seed: 101, repetitions: 5 },
  { dataset_name: 'Small (n=10, B=100)', campaign_count: 10, budget: 100, seed: 102, repetitions: 5 },
  { dataset_name: 'Medium (n=20, B=250)', campaign_count: 20, budget: 250, seed: 202, repetitions: 5 },
  { dataset_name: 'Large (n=30, B=500)', campaign_count: 30, budget: 500, seed: 303, repetitions: 5 },
]

function downloadTextFile(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function BenchmarkLabPage() {
  const { benchmarkHistory, recordBenchmarkSuite, currencyUnitLabel } = useWorkspace()
  const { pushToast } = useToast()

  const [cases, setCases] = useState<BenchmarkCaseSpec[]>(DEFAULT_CASES)
  const [newName, setNewName] = useState('')
  const [newCount, setNewCount] = useState('40')
  const [newBudget, setNewBudget] = useState('750')
  const [newSeed, setNewSeed] = useState('404')
  const [newReps, setNewReps] = useState('5')

  const [running, setRunning] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [activeRecordId, setActiveRecordId] = useState<string | null>(
    () => benchmarkHistory[0]?.id ?? null,
  )
  const [activeSuite, setActiveSuite] = useState<BenchmarkSuiteResponse | null>(
    () => benchmarkHistory[0]?.suite ?? null,
  )

  function handleAddCase() {
    const count = Number(newCount)
    const budget = Number(newBudget)
    const seed = Number(newSeed)
    const reps = Number(newReps)
    if (
      !Number.isInteger(count) ||
      count < 1 ||
      !Number.isInteger(budget) ||
      budget < 0 ||
      !Number.isInteger(seed) ||
      !Number.isInteger(reps) ||
      reps < 1
    ) {
      pushToast({
        title: 'Invalid benchmark configuration',
        description: 'Campaign count >= 1, budget >= 0, and repetitions >= 1 must be integers.',
        variant: 'error',
      })
      return
    }

    setCases((prev) => [
      ...prev,
      {
        dataset_name: newName.trim() || `Custom (n=${count}, B=${budget})`,
        campaign_count: count,
        budget,
        seed,
        repetitions: Math.min(50, reps),
      },
    ])
    setNewName('')
  }

  async function handleRunBenchmark() {
    if (cases.length === 0) return
    setRunning(true)
    setErrorMsg(null)
    try {
      const response = await benchmarkService.runSuite({ cases })
      const recordId = `bench-${Date.now()}`
      setActiveSuite(response)
      setActiveRecordId(recordId)
      recordBenchmarkSuite({
        id: recordId,
        timestamp: new Date().toISOString(),
        source: 'backend_measured',
        suite: response,
      })
      pushToast({
        title: 'Benchmark suite complete',
        description: `Measured ${response.total_cases} case(s) using time.perf_counter() & tracemalloc.`,
        variant: 'success',
      })
    } catch (err) {
      const normalized = normalizeApiError(err)
      setErrorMsg(normalized.message)
      pushToast({
        title: 'Benchmark execution failed',
        description: normalized.message,
        variant: 'error',
      })
    } finally {
      setRunning(false)
    }
  }

  function handleExportCsv() {
    if (!activeSuite) return
    const headers = [
      'Dataset',
      'CampaignCount',
      'Budget',
      'Seed',
      'Repetitions',
      'GreedyCost',
      'GreedyRevenue',
      'GreedySelectedCount',
      'GreedyMedianTimeMs',
      'GreedyPeakMemoryKB',
      'DPCost',
      'DPRevenue',
      'DPSelectedCount',
      'DPMedianTimeMs',
      'DPPeakMemoryKB',
      'RevenueGap',
      'ImprovementPct',
      'Winner',
    ]
    const rows = activeSuite.results.map((r) => [
      `"${r.dataset_name.replace(/"/g, '""')}"`,
      r.campaign_count,
      r.budget,
      r.seed,
      r.repetitions,
      r.greedy_cost,
      r.greedy_revenue,
      r.greedy_selected_count,
      r.greedy_median_time_ms,
      r.greedy_peak_memory_kb ?? '',
      r.dp_cost,
      r.dp_revenue,
      r.dp_selected_count,
      r.dp_median_time_ms,
      r.dp_peak_memory_kb ?? '',
      r.revenue_gap,
      r.improvement_pct,
      r.higher_revenue_algorithm,
    ])
    downloadTextFile(
      'adpack-benchmark-results.csv',
      [headers.join(','), ...rows.map((row) => row.join(','))].join('\n'),
      'text/csv;charset=utf-8;',
    )
    pushToast({ title: 'Exported benchmark CSV', variant: 'success' })
  }

  function handleExportJson() {
    if (!activeSuite) return
    downloadTextFile(
      'adpack-benchmark-results.json',
      JSON.stringify(activeSuite, null, 2),
      'application/json',
    )
    pushToast({ title: 'Exported benchmark JSON', variant: 'success' })
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badges={
          <>
            <Badge variant="blue">Measured: time.perf_counter()</Badge>
            <Badge variant="violet">Estimated Memory: tracemalloc</Badge>
            {activeSuite && <Badge variant="emerald">{activeSuite.total_cases} Measured Case(s)</Badge>}
          </>
        }
        actions={
          <>
            {activeSuite && (
              <>
                <Button variant="outline" size="sm" onClick={handleExportCsv}>
                  <Download className="h-3.5 w-3.5" />
                  <span>CSV</span>
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportJson}>
                  <Download className="h-3.5 w-3.5" />
                  <span>JSON</span>
                </Button>
              </>
            )}
            <Button variant="outline" size="sm" onClick={() => setCases(DEFAULT_CASES)}>
              Reset Default Matrix
            </Button>
            <Button
              variant="primary"
              isLoading={running}
              onClick={() => void handleRunBenchmark()}
              disabled={cases.length === 0}
            >
              {!running && <Play className="h-4 w-4" />}
              <span>{running ? 'Running Benchmarks...' : 'Run Benchmark Suite'}</span>
            </Button>
          </>
        }
      />

      {errorMsg && (
        <Alert variant="error" title="Benchmark error">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{errorMsg}</span>
            <Button variant="outline" size="xs" onClick={() => void handleRunBenchmark()}>
              <RefreshCw className="h-3 w-3" />
              <span>Retry Suite</span>
            </Button>
          </div>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Benchmark Dataset Matrix Configuration</CardTitle>
          <CardDescription>
            Identical seeded datasets are supplied to both Greedy and DP. Dataset generation is
            excluded from runtime measurement.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <FormField label="Dataset Label" htmlFor="bench-label-input">
                <Input
                  id="bench-label-input"
                  type="text"
                  controlSize="sm"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Stress (n=40, B=750)"
                />
              </FormField>
            </div>
            <FormField label="Campaigns (n)" htmlFor="bench-count-input">
              <Input
                id="bench-count-input"
                type="number"
                controlSize="sm"
                mono
                min={1}
                value={newCount}
                onChange={(e) => setNewCount(e.target.value)}
              />
            </FormField>
            <FormField label="Budget (B)" htmlFor="bench-budget-input">
              <Input
                id="bench-budget-input"
                type="number"
                controlSize="sm"
                mono
                min={0}
                value={newBudget}
                onChange={(e) => setNewBudget(e.target.value)}
              />
            </FormField>
            <FormField label="Random Seed" htmlFor="bench-seed-input">
              <Input
                id="bench-seed-input"
                type="number"
                controlSize="sm"
                mono
                value={newSeed}
                onChange={(e) => setNewSeed(e.target.value)}
              />
            </FormField>
            <div className="flex items-end gap-2">
              <div className="w-20">
                <FormField label="Reps" htmlFor="bench-reps-input">
                  <Input
                    id="bench-reps-input"
                    type="number"
                    controlSize="sm"
                    mono
                    min={1}
                    max={50}
                    value={newReps}
                    onChange={(e) => setNewReps(e.target.value)}
                  />
                </FormField>
              </div>
              <Button variant="outline" size="sm" onClick={handleAddCase} className="flex-1">
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </Button>
            </div>
          </div>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeaderCell>Dataset</TableHeaderCell>
                  <TableHeaderCell>Campaigns (n)</TableHeaderCell>
                  <TableHeaderCell>Budget (B)</TableHeaderCell>
                  <TableHeaderCell>Random Seed</TableHeaderCell>
                  <TableHeaderCell>Repetitions</TableHeaderCell>
                  <TableHeaderCell align="right">Remove</TableHeaderCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {cases.map((c, idx) => (
                  <TableRow key={`${c.dataset_name}-${idx}`}>
                    <TableCell className="font-medium text-slate-900 dark:text-white">
                      {c.dataset_name}
                    </TableCell>
                    <TableCell mono>{c.campaign_count}</TableCell>
                    <TableCell mono>{c.budget}</TableCell>
                    <TableCell mono>{c.seed}</TableCell>
                    <TableCell mono>{c.repetitions}</TableCell>
                    <TableCell align="right">
                      <IconButton
                        tone="danger"
                        onClick={() => setCases((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label={`Remove ${c.dataset_name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <BenchmarkHistoryBar
        history={benchmarkHistory}
        activeId={activeRecordId}
        onSelect={(record) => {
          setActiveRecordId(record.id)
          setActiveSuite(record.suite)
        }}
      />

      {running && (
        <div className="space-y-4">
          <Alert variant="info">
            Running {cases.length} reproducible benchmark suite(s) on FastAPI backend with{' '}
            <code className="font-mono">time.perf_counter()</code> and{' '}
            <code className="font-mono">tracemalloc</code>...
          </Alert>
          <BenchmarkSummaryCards results={[]} currencyUnitLabel={currencyUnitLabel} loading />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      )}

      {!running && !activeSuite && (
        <Card>
          <CardContent>
            <EmptyState
              icon={BarChart3}
              title="No benchmark measurements recorded yet"
              description="Click 'Run Benchmark Suite' to measure Greedy vs. 0/1 Knapsack DP across multiple dataset sizes (10, 20, 30) and budget capacities."
              action={
                <Button variant="primary" size="sm" onClick={() => void handleRunBenchmark()}>
                  <Play className="h-3.5 w-3.5" />
                  <span>Run Default Matrix Now</span>
                </Button>
              }
            />
          </CardContent>
        </Card>
      )}

      {!running && activeSuite && (
        <div className="space-y-6">
          <BenchmarkSummaryCards
            results={activeSuite.results}
            currencyUnitLabel={currencyUnitLabel}
          />

          <Alert variant="success" title="Measurement Methodology">
            <p>{activeSuite.methodology_note}</p>
            {activeSuite.saved_artifact_path && (
              <p className="mt-1 font-mono text-[11px]">
                Saved reproducible inputs &amp; seeds: {activeSuite.saved_artifact_path}
              </p>
            )}
          </Alert>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ChartCard
              title={`Expected Revenue Comparison (${currencyUnitLabel})`}
              description="Greedy baseline vs. 0/1 Knapsack DP optimal revenue"
              icon={TrendingUp}
              iconColorClass="text-blue-500"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activeSuite.results}>
                  <CartesianGrid {...CHART_GRID_PROPS} />
                  <XAxis dataKey="dataset_name" tick={CHART_AXIS_TICK} />
                  <YAxis tick={CHART_AXIS_TICK} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar
                    dataKey="greedy_revenue"
                    name="Greedy Revenue"
                    fill={CHART_PALETTE.greedy}
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="dp_revenue"
                    name="DP Optimal Revenue"
                    fill={CHART_PALETTE.dp}
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="DP Revenue Improvement (%)"
              description="((DP revenue - Greedy revenue) / Greedy revenue) × 100"
              icon={Percent}
              iconColorClass="text-emerald-500"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activeSuite.results}>
                  <CartesianGrid {...CHART_GRID_PROPS} />
                  <XAxis dataKey="dataset_name" tick={CHART_AXIS_TICK} />
                  <YAxis tick={CHART_AXIS_TICK} unit="%" />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar
                    dataKey="improvement_pct"
                    name="Improvement %"
                    fill={CHART_PALETTE.gain}
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Measured Median Execution Time (ms)"
              description="Measured via Python time.perf_counter()"
              icon={Clock}
              iconColorClass="text-blue-500"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activeSuite.results}>
                  <CartesianGrid {...CHART_GRID_PROPS} />
                  <XAxis dataKey="dataset_name" tick={CHART_AXIS_TICK} />
                  <YAxis tick={CHART_AXIS_TICK} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Line
                    type="monotone"
                    dataKey="greedy_median_time_ms"
                    name="Greedy (ms)"
                    stroke={CHART_PALETTE.greedy}
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="dp_median_time_ms"
                    name="0/1 Knapsack DP (ms)"
                    stroke={CHART_PALETTE.dp}
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title="Estimated Peak Memory (KB)"
              description="Estimated Python heap peak via tracemalloc"
              icon={HardDrive}
              iconColorClass="text-violet-500"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activeSuite.results}>
                  <CartesianGrid {...CHART_GRID_PROPS} />
                  <XAxis dataKey="dataset_name" tick={CHART_AXIS_TICK} />
                  <YAxis tick={CHART_AXIS_TICK} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Bar
                    dataKey="greedy_peak_memory_kb"
                    name="Greedy Est. KB"
                    fill={CHART_PALETTE.greedy}
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="dp_peak_memory_kb"
                    name="DP Est. KB"
                    fill={CHART_PALETTE.dp}
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Measured Benchmark Results Table</CardTitle>
              <CardDescription>
                Exact comparison across identical seeded datasets ({currencyUnitLabel})
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 md:hidden">
                {activeSuite.results.map((r) => (
                  <div
                    key={`${r.dataset_name}-${r.seed}-mobile`}
                    className="rounded-xl border border-slate-200/80 p-3.5 text-xs dark:border-slate-800"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {r.dataset_name}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          n={r.campaign_count} · B={r.budget} · seed={r.seed} · reps={r.repetitions}
                        </p>
                      </div>
                      <Badge variant={r.revenue_gap > 0 ? 'emerald' : 'neutral'}>
                        +{r.revenue_gap} ({r.improvement_pct}%)
                      </Badge>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5 font-mono dark:bg-slate-900/70">
                      <div>
                        <p className="font-sans text-[10px] text-slate-500 dark:text-slate-400">
                          Greedy (Cost / Rev)
                        </p>
                        <p className="mt-0.5 text-blue-600 dark:text-blue-400">
                          {r.greedy_cost} / {r.greedy_revenue} ({r.greedy_selected_count})
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                          {r.greedy_median_time_ms.toFixed(4)} ms · {r.greedy_peak_memory_kb ?? '—'} KB
                        </p>
                      </div>
                      <div>
                        <p className="font-sans text-[10px] text-slate-500 dark:text-slate-400">
                          0/1 DP (Cost / Rev)
                        </p>
                        <p className="mt-0.5 font-semibold text-violet-600 dark:text-violet-400">
                          {r.dp_cost} / {r.dp_revenue} ({r.dp_selected_count})
                        </p>
                        <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                          {r.dp_median_time_ms.toFixed(4)} ms · {r.dp_peak_memory_kb ?? '—'} KB
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden md:block">
                <TableContainer>
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableHeaderCell>Dataset (Seed)</TableHeaderCell>
                        <TableHeaderCell>n / B</TableHeaderCell>
                        <TableHeaderCell>Greedy (Cost / Rev / #)</TableHeaderCell>
                        <TableHeaderCell>DP (Cost / Rev / #)</TableHeaderCell>
                        <TableHeaderCell>Higher Revenue</TableHeaderCell>
                        <TableHeaderCell>Gain</TableHeaderCell>
                        <TableHeaderCell>Runtime (G / DP ms)</TableHeaderCell>
                        <TableHeaderCell>Est. Memory (KB)</TableHeaderCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {activeSuite.results.map((r) => (
                        <TableRow key={`${r.dataset_name}-${r.seed}`} interactive>
                          <TableCell>
                            <p className="font-medium text-slate-900 dark:text-white">
                              {r.dataset_name}
                            </p>
                            <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              seed={r.seed} · reps={r.repetitions}
                            </p>
                          </TableCell>
                          <TableCell mono>
                            {r.campaign_count} / {r.budget}
                          </TableCell>
                          <TableCell mono>
                            {r.greedy_cost} / {r.greedy_revenue} ({r.greedy_selected_count})
                          </TableCell>
                          <TableCell mono className="font-semibold text-violet-600 dark:text-violet-400">
                            {r.dp_cost} / {r.dp_revenue} ({r.dp_selected_count})
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                r.higher_revenue_algorithm === 'knapsack_dp'
                                  ? 'violet'
                                  : r.higher_revenue_algorithm === 'greedy'
                                    ? 'blue'
                                    : 'neutral'
                              }
                            >
                              {r.higher_revenue_algorithm === 'knapsack_dp'
                                ? '0/1 Knapsack DP'
                                : r.higher_revenue_algorithm === 'greedy'
                                  ? 'Greedy'
                                  : 'Tie'}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={r.revenue_gap > 0 ? 'emerald' : 'neutral'}>
                              +{r.revenue_gap} ({r.improvement_pct}%)
                            </Badge>
                          </TableCell>
                          <TableCell mono>
                            {r.greedy_median_time_ms.toFixed(4)} / {r.dp_median_time_ms.toFixed(4)}
                          </TableCell>
                          <TableCell mono>
                            {r.greedy_peak_memory_kb ?? '—'} / {r.dp_peak_memory_kb ?? '—'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <AlgorithmExplainer defaultOpen={false} />
    </div>
  )
}
