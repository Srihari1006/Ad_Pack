import { CheckSquare, Cpu, Play, Sparkles, Square } from 'lucide-react'
import { useMemo, useState } from 'react'
import { normalizeApiError } from '@/api/client'
import { AlgorithmExplainer } from '@/components/optimization/AlgorithmExplainer'
import { AlgorithmOutcomeCard } from '@/components/optimization/AlgorithmOutcomeCard'
import { SelectionDiffMatrix } from '@/components/optimization/SelectionDiffMatrix'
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
  Input,
  Skeleton,
} from '@/components/ui'
import { useToast } from '@/hooks/useToast'
import { useWorkspace } from '@/hooks/useWorkspace'
import type { OptimizationCampaignInput, OptimizationComparisonResponse } from '@/types/optimization'

export function OptimizationStudioPage() {
  const {
    campaigns,
    campaignsLoading,
    availableBudget,
    setAvailableBudget,
    currencyUnitLabel,
    optimizationHistory,
    seedWorkedExampleCampaigns,
    executeOptimization,
  } = useWorkspace()
  const { pushToast } = useToast()

  const [budgetInput, setBudgetInput] = useState<string>(String(availableBudget))
  const [deselectedIds, setDeselectedIds] = useState<Set<string>>(() => new Set())
  const [running, setRunning] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [latestResult, setLatestResult] = useState<{
    budget: number
    inputs: OptimizationCampaignInput[]
    response: OptimizationComparisonResponse
  } | null>(() =>
    optimizationHistory[0]
      ? {
          budget: optimizationHistory[0].budget,
          inputs: optimizationHistory[0].inputCampaigns,
          response: optimizationHistory[0].result,
        }
      : null,
  )

  const selectedCampaigns = useMemo(
    () => campaigns.filter((c) => !deselectedIds.has(c.id)),
    [campaigns, deselectedIds],
  )

  const totalSelectedCost = useMemo(
    () => selectedCampaigns.reduce((sum, item) => sum + item.cost, 0),
    [selectedCampaigns],
  )

  function toggleCampaign(id: string) {
    setDeselectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function handleRunOptimization() {
    const parsedBudget = Number(budgetInput)
    if (!budgetInput.trim() || !Number.isInteger(parsedBudget) || parsedBudget < 0) {
      setErrorMsg('Budget must be a non-negative integer (>= 0).')
      return
    }
    if (selectedCampaigns.length === 0) {
      setErrorMsg('Select at least one campaign to optimize.')
      return
    }

    setErrorMsg(null)
    setRunning(true)
    const inputs: OptimizationCampaignInput[] = selectedCampaigns.map((c) => ({
      id: c.id,
      name: c.name,
      cost: c.cost,
      revenue: c.expected_revenue,
    }))

    try {
      const response = await executeOptimization(parsedBudget, inputs)
      setLatestResult({ budget: parsedBudget, inputs, response })
      pushToast({
        title: 'Optimization complete',
        description: response.dp_is_strictly_better
          ? `0/1 Knapsack DP gained +${response.revenue_gap} ${currencyUnitLabel} (+${response.improvement_pct}%) over Greedy.`
          : `Both algorithms achieved ${response.knapsack_dp.total_revenue} ${currencyUnitLabel}.`,
        variant: 'success',
      })
    } catch (err) {
      const normalized = normalizeApiError(err)
      setErrorMsg(normalized.message)
      pushToast({
        title: 'Optimization failed',
        description: normalized.message,
        variant: 'error',
      })
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Optimization Input Configuration</CardTitle>
            <CardDescription>
              Configure total integer budget and choose candidate campaigns to run both solvers
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="blue">{selectedCampaigns.length} Selected</Badge>
            <Badge variant="neutral">Candidate Cost: {totalSelectedCost}</Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-40">
                <FormField label={`Available Budget (${currencyUnitLabel})`} htmlFor="studio-budget-input">
                  <Input
                    id="studio-budget-input"
                    type="number"
                    min={0}
                    step={1}
                    mono
                    className="font-semibold"
                    value={budgetInput}
                    onChange={(e) => {
                      setBudgetInput(e.target.value)
                      const val = Number(e.target.value)
                      if (Number.isInteger(val) && val >= 0) {
                        setAvailableBudget(val)
                      }
                    }}
                  />
                </FormField>
              </div>

              <div className="flex flex-wrap gap-1.5 pb-0.5">
                {[10, 25, 50, 100].map((preset) => (
                  <Button
                    key={preset}
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setBudgetInput(String(preset))
                      setAvailableBudget(preset)
                    }}
                  >
                    B = {preset}
                  </Button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeselectedIds(new Set())}
                disabled={campaigns.length === 0}
              >
                Select All
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDeselectedIds(new Set(campaigns.map((c) => c.id)))}
                disabled={selectedCampaigns.length === 0}
              >
                Clear Selection
              </Button>
              <Button
                variant="primary"
                isLoading={running}
                onClick={() => void handleRunOptimization()}
                disabled={campaignsLoading || campaigns.length === 0}
              >
                {!running && <Play className="h-4 w-4" />}
                <span>{running ? 'Optimizing...' : 'Run Optimization'}</span>
              </Button>
            </div>
          </div>

          {campaignsLoading ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          ) : campaigns.length === 0 ? (
            <EmptyState
              icon={Cpu}
              title="No campaigns available to optimize"
              description="Load the A/B/C worked example or create campaigns in Campaign Manager first."
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setBudgetInput('10')
                    void seedWorkedExampleCampaigns()
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Load A/B/C Example (B = 10)</span>
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {campaigns.map((c) => {
                const checked = !deselectedIds.has(c.id)
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCampaign(c.id)}
                    aria-pressed={checked}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      checked
                        ? 'border-blue-500/50 bg-blue-50/70 dark:border-blue-500/40 dark:bg-blue-500/10'
                        : 'border-slate-200/80 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {checked ? (
                        <CheckSquare className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                      ) : (
                        <Square className="h-4 w-4 shrink-0 text-slate-400" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                          <span className="font-mono text-blue-600 dark:text-blue-400">{c.id}</span>{' '}
                          · {c.name}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          Cost {c.cost} · Rev {c.expected_revenue} ({c.revenue_to_cost_ratio.toFixed(2)}x)
                        </p>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {running && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      )}

      {!running && latestResult && (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <AlgorithmOutcomeCard
              title="Greedy Baseline"
              subtitle="O(n log n) descending revenue-to-cost ratio"
              badgeLabel="Heuristic"
              accent="blue"
              budget={latestResult.budget}
              currencyUnitLabel={currencyUnitLabel}
              outcome={latestResult.response.greedy}
            />
            <AlgorithmOutcomeCard
              title="0/1 Knapsack Dynamic Programming"
              subtitle="O(nB) optimal 2D table + reconstruction"
              badgeLabel="Optimal"
              accent="violet"
              budget={latestResult.budget}
              currencyUnitLabel={currencyUnitLabel}
              outcome={latestResult.response.knapsack_dp}
            />
          </div>

          <SelectionDiffMatrix
            inputCampaigns={latestResult.inputs}
            comparison={latestResult.response}
            currencyUnitLabel={currencyUnitLabel}
          />
        </>
      )}

      <AlgorithmExplainer defaultOpen={latestResult === null} />
    </div>
  )
}
