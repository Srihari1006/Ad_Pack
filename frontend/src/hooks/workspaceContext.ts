import { createContext } from 'react'
import type { Campaign, CampaignCreateInput, CampaignUpdateInput } from '@/types/campaign'
import type { OptimizationCampaignInput, OptimizationComparisonResponse } from '@/types/optimization'
import type { BenchmarkRunRecord, OptimizationRunRecord } from '@/types/workspace'

export interface WorkspaceContextValue {
  campaigns: Campaign[]
  campaignsLoading: boolean
  campaignsError: string | null
  availableBudget: number
  setAvailableBudget: (budget: number) => void
  currencyUnitLabel: string
  setCurrencyUnitLabel: (label: string) => void
  optimizationHistory: OptimizationRunRecord[]
  benchmarkHistory: BenchmarkRunRecord[]
  refreshCampaigns: () => Promise<void>
  createCampaign: (payload: CampaignCreateInput) => Promise<Campaign>
  updateCampaign: (campaignId: string, payload: CampaignUpdateInput) => Promise<Campaign>
  deleteCampaign: (campaignId: string) => Promise<void>
  seedWorkedExampleCampaigns: () => Promise<void>
  seedMarketplacePreset: () => Promise<void>
  executeOptimization: (
    budget: number,
    selectedCampaigns: OptimizationCampaignInput[],
  ) => Promise<OptimizationComparisonResponse>
  recordBenchmarkSuite: (record: BenchmarkRunRecord) => void
  clearOptimizationHistory: () => void
  clearBenchmarkHistory: () => void
}

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)
