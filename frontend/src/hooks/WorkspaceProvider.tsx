import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { normalizeApiError } from '@/api/client'
import { useToast } from '@/hooks/useToast'
import { WorkspaceContext } from '@/hooks/workspaceContext'
import { campaignService } from '@/services/campaignService'
import { optimizationService } from '@/services/optimizationService'
import type { Campaign, CampaignCreateInput, CampaignUpdateInput } from '@/types/campaign'
import type { OptimizationCampaignInput, OptimizationComparisonResponse } from '@/types/optimization'
import type { BenchmarkRunRecord, OptimizationRunRecord } from '@/types/workspace'

const BUDGET_KEY = 'adpack-available-budget'
const CURRENCY_KEY = 'adpack-currency-unit'
const OPT_HISTORY_KEY = 'adpack-optimization-history'
const BENCH_HISTORY_KEY = 'adpack-benchmark-history'

function readStoredNumber(key: string, fallback: number): number {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = Number(raw)
    return Number.isInteger(parsed) && parsed >= 0 ? parsed : fallback
  } catch {
    return fallback
  }
}

function readStoredString(key: string, fallback: string): string {
  try {
    return window.localStorage.getItem(key) || fallback
  } catch {
    return fallback
  }
}

function readStoredArray<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

const WORKED_EXAMPLE_SEED: CampaignCreateInput[] = [
  { id: 'A', name: 'Campaign A (High-Ratio)', cost: 6, expected_revenue: 10, category: 'Sponsored Search' },
  { id: 'B', name: 'Campaign B (Display Slot)', cost: 5, expected_revenue: 6, category: 'Homepage' },
  { id: 'C', name: 'Campaign C (Category Boost)', cost: 5, expected_revenue: 6, category: 'Category' },
]

const MARKETPLACE_PRESET_SEED: CampaignCreateInput[] = [
  { name: 'Electronics Flash Banner', cost: 24, expected_revenue: 52, category: 'Electronics' },
  { name: 'Apparel Weekend Spotlight', cost: 18, expected_revenue: 34, category: 'Fashion' },
  { name: 'Home Kitchen Top Slot', cost: 15, expected_revenue: 31, category: 'Home & Living' },
  { name: 'Audio Gear Sponsored Card', cost: 12, expected_revenue: 25, category: 'Electronics' },
  { name: 'Fitness Tracker Carousel', cost: 20, expected_revenue: 38, category: 'Sports' },
  { name: 'Back-to-School Search Boost', cost: 10, expected_revenue: 19, category: 'Stationery' },
]

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { pushToast } = useToast()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [campaignsLoading, setCampaignsLoading] = useState<boolean>(true)
  const [campaignsError, setCampaignsError] = useState<string | null>(null)
  const [availableBudget, setAvailableBudgetState] = useState<number>(() =>
    readStoredNumber(BUDGET_KEY, 10),
  )
  const [currencyUnitLabel, setCurrencyUnitLabelState] = useState<string>(() =>
    readStoredString(CURRENCY_KEY, 'Units'),
  )
  const [optimizationHistory, setOptimizationHistory] = useState<OptimizationRunRecord[]>(() =>
    readStoredArray<OptimizationRunRecord>(OPT_HISTORY_KEY),
  )
  const [benchmarkHistory, setBenchmarkHistory] = useState<BenchmarkRunRecord[]>(() =>
    readStoredArray<BenchmarkRunRecord>(BENCH_HISTORY_KEY),
  )

  const setAvailableBudget = useCallback((budget: number) => {
    const safe = Math.max(0, Math.floor(budget))
    setAvailableBudgetState(safe)
    window.localStorage.setItem(BUDGET_KEY, String(safe))
  }, [])

  const setCurrencyUnitLabel = useCallback((label: string) => {
    const trimmed = label.trim() || 'Units'
    setCurrencyUnitLabelState(trimmed)
    window.localStorage.setItem(CURRENCY_KEY, trimmed)
  }, [])

  const refreshCampaigns = useCallback(async () => {
    setCampaignsLoading(true)
    setCampaignsError(null)
    try {
      const res = await campaignService.list()
      setCampaigns(res.items)
    } catch (err) {
      const normalized = normalizeApiError(err)
      setCampaignsError(normalized.message)
    } finally {
      setCampaignsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    campaignService
      .list()
      .then((res) => {
        if (active) {
          setCampaigns(res.items)
          setCampaignsError(null)
          setCampaignsLoading(false)
        }
      })
      .catch((err) => {
        if (active) {
          setCampaignsError(normalizeApiError(err).message)
          setCampaignsLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [])

  const createCampaign = useCallback(
    async (payload: CampaignCreateInput): Promise<Campaign> => {
      const created = await campaignService.create(payload)
      setCampaigns((prev) => [...prev, created])
      pushToast({
        title: 'Campaign created',
        description: `${created.name} (${created.id}) saved to backend.`,
        variant: 'success',
      })
      return created
    },
    [pushToast],
  )

  const updateCampaign = useCallback(
    async (campaignId: string, payload: CampaignUpdateInput): Promise<Campaign> => {
      const updated = await campaignService.update(campaignId, payload)
      setCampaigns((prev) => prev.map((item) => (item.id === campaignId ? updated : item)))
      pushToast({
        title: 'Campaign updated',
        description: `${updated.name} changes persisted.`,
        variant: 'success',
      })
      return updated
    },
    [pushToast],
  )

  const deleteCampaign = useCallback(
    async (campaignId: string): Promise<void> => {
      await campaignService.remove(campaignId)
      setCampaigns((prev) => prev.filter((item) => item.id !== campaignId))
      pushToast({
        title: 'Campaign removed',
        description: `Deleted campaign ${campaignId}.`,
        variant: 'info',
      })
    },
    [pushToast],
  )

  const seedItems = useCallback(
    async (items: CampaignCreateInput[], budgetToSet?: number, label?: string) => {
      let addedCount = 0
      const existingIds = new Set(campaigns.map((c) => c.id))
      const existingNames = new Set(campaigns.map((c) => c.name))

      for (const item of items) {
        if (item.id && existingIds.has(item.id)) continue
        if (!item.id && existingNames.has(item.name)) continue
        try {
          await campaignService.create(item)
          addedCount += 1
        } catch {
          // Ignore individual conflict during bulk seed
        }
      }
      await refreshCampaigns()
      if (typeof budgetToSet === 'number') {
        setAvailableBudget(budgetToSet)
      }
      pushToast({
        title: addedCount > 0 ? `${label ?? 'Sample'} loaded` : 'Already present',
        description:
          addedCount > 0
            ? `Added ${addedCount} campaign(s) to your persistent inventory.`
            : 'Those sample campaigns are already in your inventory.',
        variant: addedCount > 0 ? 'success' : 'info',
      })
    },
    [campaigns, pushToast, refreshCampaigns, setAvailableBudget],
  )

  const seedWorkedExampleCampaigns = useCallback(
    () => seedItems(WORKED_EXAMPLE_SEED, 10, 'Worked Example (A/B/C)'),
    [seedItems],
  )

  const seedMarketplacePreset = useCallback(
    () => seedItems(MARKETPLACE_PRESET_SEED, 50, 'Marketplace Sample'),
    [seedItems],
  )

  const executeOptimization = useCallback(
    async (
      budget: number,
      selectedCampaigns: OptimizationCampaignInput[],
    ): Promise<OptimizationComparisonResponse> => {
      const result = await optimizationService.compare({
        budget,
        campaigns: selectedCampaigns,
      })

      const record: OptimizationRunRecord = {
        id: `run-${Date.now()}`,
        timestamp: new Date().toISOString(),
        budget,
        inputCampaigns: selectedCampaigns,
        result,
      }

      setOptimizationHistory((prev) => {
        const next = [record, ...prev].slice(0, 30)
        window.localStorage.setItem(OPT_HISTORY_KEY, JSON.stringify(next))
        return next
      })
      setAvailableBudget(budget)

      return result
    },
    [setAvailableBudget],
  )

  const recordBenchmarkSuite = useCallback((record: BenchmarkRunRecord) => {
    setBenchmarkHistory((prev) => {
      const next = [record, ...prev].slice(0, 20)
      window.localStorage.setItem(BENCH_HISTORY_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const clearOptimizationHistory = useCallback(() => {
    setOptimizationHistory([])
    window.localStorage.removeItem(OPT_HISTORY_KEY)
    pushToast({ title: 'Optimization history cleared', variant: 'info' })
  }, [pushToast])

  const clearBenchmarkHistory = useCallback(() => {
    setBenchmarkHistory([])
    window.localStorage.removeItem(BENCH_HISTORY_KEY)
    pushToast({ title: 'Benchmark history cleared', variant: 'info' })
  }, [pushToast])

  return (
    <WorkspaceContext.Provider
      value={{
        campaigns,
        campaignsLoading,
        campaignsError,
        availableBudget,
        setAvailableBudget,
        currencyUnitLabel,
        setCurrencyUnitLabel,
        optimizationHistory,
        benchmarkHistory,
        refreshCampaigns,
        createCampaign,
        updateCampaign,
        deleteCampaign,
        seedWorkedExampleCampaigns,
        seedMarketplacePreset,
        executeOptimization,
        recordBenchmarkSuite,
        clearOptimizationHistory,
        clearBenchmarkHistory,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  )
}
