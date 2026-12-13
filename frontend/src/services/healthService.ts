import { apiClient } from '@/api/client'
import type { HealthResponse } from '@/types/api'

export const healthService = {
  async getHealth(): Promise<HealthResponse> {
    const { data } = await apiClient.get<HealthResponse>('/health')
    return data
  },
}
