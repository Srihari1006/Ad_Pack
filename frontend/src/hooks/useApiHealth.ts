import { useCallback, useEffect, useState } from 'react'
import { normalizeApiError } from '@/api/client'
import { healthService } from '@/services/healthService'
import type { HealthResponse } from '@/types/api'

export interface ApiHealthState {
  data: HealthResponse | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
}

export function useApiHealth(): ApiHealthState {
  const [data, setData] = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await healthService.getHealth()
      setData(response)
    } catch (err) {
      setData(null)
      setError(normalizeApiError(err).message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    healthService
      .getHealth()
      .then((response) => {
        if (active) {
          setData(response)
          setError(null)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (active) {
          setData(null)
          setError(normalizeApiError(err).message)
          setLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [])

  return { data, loading, error, refresh }
}
