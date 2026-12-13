import { apiClient } from '@/api/client'
import type { BenchmarkRequest, BenchmarkSuiteResponse } from '@/types/benchmark'

export const benchmarkService = {
  async runSuite(payload: BenchmarkRequest): Promise<BenchmarkSuiteResponse> {
    const { data } = await apiClient.post<BenchmarkSuiteResponse>('/benchmark', payload)
    return data
  },
}
