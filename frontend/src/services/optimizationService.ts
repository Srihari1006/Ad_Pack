import { apiClient } from '@/api/client'
import type {
  OptimizationComparisonResponse,
  OptimizationRequest,
} from '@/types/optimization'

export const optimizationService = {
  async compare(payload: OptimizationRequest): Promise<OptimizationComparisonResponse> {
    const { data } = await apiClient.post<OptimizationComparisonResponse>('/optimize', payload)
    return data
  },
}
