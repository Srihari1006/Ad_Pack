import type { BenchmarkSuiteResponse } from '@/types/benchmark'
import type { OptimizationCampaignInput, OptimizationComparisonResponse } from '@/types/optimization'

export interface OptimizationRunRecord {
  id: string
  timestamp: string
  budget: number
  inputCampaigns: OptimizationCampaignInput[]
  result: OptimizationComparisonResponse
}

export interface BenchmarkRunRecord {
  id: string
  timestamp: string
  source: 'backend_measured'
  suite: BenchmarkSuiteResponse
}

export type ToastVariant = 'success' | 'error' | 'info' | 'warning'

export interface ToastItem {
  id: string
  title: string
  description?: string
  variant: ToastVariant
}

export interface ToastContextValue {
  toasts: ToastItem[]
  pushToast: (toast: Omit<ToastItem, 'id'>) => void
  dismissToast: (id: string) => void
}
