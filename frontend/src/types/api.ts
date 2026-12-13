export interface HealthResponse {
  status: 'ok' | 'degraded'
  app_name: string
  version: string
  environment: string
  storage_backend: string
  algorithms_ready: boolean
}

export interface ApiErrorInfo {
  status: number
  message: string
}
