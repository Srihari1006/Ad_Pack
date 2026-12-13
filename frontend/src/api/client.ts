import axios, { AxiosError } from 'axios'
import { env } from '@/config/env'
import type { ApiErrorInfo } from '@/types/api'

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export function normalizeApiError(error: unknown): ApiErrorInfo {
  if (error instanceof AxiosError) {
    const status = error.response?.status ?? 0
    const detail =
      (error.response?.data as { detail?: string } | undefined)?.detail ??
      error.message ??
      'Unexpected network error'
    return { status, message: detail }
  }
  if (error instanceof Error) {
    return { status: 0, message: error.message }
  }
  return { status: 0, message: 'Unknown error occurred' }
}
