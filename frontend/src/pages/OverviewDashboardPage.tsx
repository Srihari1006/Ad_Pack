import { Cpu, Play, Plus, RefreshCw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { normalizeApiError } from '@/api/client'
import { AlgorithmAndBudgetCharts } from '@/components/dashboard/AlgorithmAndBudgetCharts'
import { CampaignPerformanceCharts } from '@/components/dashboard/CampaignPerformanceCharts'
import { DashboardKpiGrid } from '@/components/dashboard/DashboardKpiGrid'
import { RecentActivitySection } from '@/components/dashboard/RecentActivitySection'
import { Alert, Badge, Button, PageHeader } from '@/components/ui'
import { useToast } from '@/hooks/useToast'
import { useWorkspace } from '@/hooks/useWorkspace'

export function OverviewDashboardPage() {
  const {
    campaigns,
    campaignsLoading,
    campaignsError,
    availableBudget,
    currencyUnitLabel,
    optimizationHistory,
    refreshCampaigns,
    seedWorkedExampleCampaigns,
    seedMarketplacePreset,
    executeOptimization,
  } = useWorkspace()
  const { pushToast } = useToast()
  const [runningQuickOptimize, setRunningQuickOptimize] = useState(false)

  const totalPotentialRevenue = useMemo(
    () => campaigns.reduce((acc, item) => acc + item.expected_revenue, 0),
    [campaigns],
  )

  const latestRun = optimizationHistory[0] ?? null

  async function handleQuickOptimize() {
    if (campaigns.length === 0) return
    setRunningQuickOptimize(true)
    try {
      const result = await executeOptimization(
        availableBudget,
        campaigns.map((c) => ({
          id: c.id,
          name: c.name,
          cost: c.cost,
          revenue: c.expected_revenue,
        })),
      )
      pushToast({
        title: 'Dashboard optimization complete',
        description: result.dp_is_strictly_better
          ? `DP optimal captured ${result.knapsack_dp.total_revenue} ${currencyUnitLabel} (+${result.improvement_pct}% over Greedy).`
          : `Both solvers achieved ${result.knapsack_dp.total_revenue} ${currencyUnitLabel}.`,
        variant: 'success',
      })
    } catch (err) {
      pushToast({
        title: 'Optimization failed',
        description: normalizeApiError(err).message,
        variant: 'error',
      })
    } finally {
      setRunningQuickOptimize(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badges={
          <>
            <Badge variant="blue">Live Portfolio Metrics</Badge>
            {latestRun && (
              <Badge variant={latestRun.result.dp_is_strictly_better ? 'violet' : 'emerald'}>
                Latest DP Gap: +{latestRun.result.revenue_gap} {currencyUnitLabel}
              </Badge>
            )}
          </>
        }
        actions={
          <>
            <Link to="/campaigns">
              <Button variant="outline" size="sm">
                <Plus className="h-3.5 w-3.5" />
                <span>Manage Campaigns</span>
              </Button>
            </Link>
            {campaigns.length > 0 && (
              <Button
                variant="secondary"
                size="sm"
                isLoading={runningQuickOptimize}
                onClick={() => void handleQuickOptimize()}
              >
                {!runningQuickOptimize && <Play className="h-3.5 w-3.5" />}
                <span>Run Live Optimization</span>
              </Button>
            )}
            <Link to="/studio">
              <Button variant="primary" size="sm">
                <Cpu className="h-3.5 w-3.5" />
                <span>Open Optimization Studio</span>
              </Button>
            </Link>
          </>
        }
      />

      {campaignsError && (
        <Alert variant="error" title="Backend synchronization failed">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{campaignsError}</span>
            <Button variant="outline" size="xs" onClick={() => void refreshCampaigns()}>
              <RefreshCw className="h-3 w-3" />
              <span>Retry Sync</span>
            </Button>
          </div>
        </Alert>
      )}

      <DashboardKpiGrid
        campaigns={campaigns}
        loading={campaignsLoading}
        availableBudget={availableBudget}
        currencyUnitLabel={currencyUnitLabel}
        totalPotentialRevenue={totalPotentialRevenue}
        latestRun={latestRun}
      />

      <CampaignPerformanceCharts
        campaigns={campaigns}
        loading={campaignsLoading}
        currencyUnitLabel={currencyUnitLabel}
        onSeedWorkedExample={seedWorkedExampleCampaigns}
        onSeedMarketplace={seedMarketplacePreset}
      />

      <AlgorithmAndBudgetCharts
        latestRun={latestRun}
        totalPotentialRevenue={totalPotentialRevenue}
        availableBudget={availableBudget}
        campaignCount={campaigns.length}
        currencyUnitLabel={currencyUnitLabel}
        runningQuickOptimize={runningQuickOptimize}
        loading={campaignsLoading}
        onQuickOptimize={handleQuickOptimize}
      />

      <RecentActivitySection
        campaigns={campaigns}
        campaignsLoading={campaignsLoading}
        optimizationHistory={optimizationHistory}
      />
    </div>
  )
}
