import { RefreshCw } from 'lucide-react'
import type { ApiHealthState } from '@/hooks/useApiHealth'

export function ApiStatusPill({ health }: { health: ApiHealthState }) {
  const isOnline = Boolean(health.data && health.data.status === 'ok')

  return (
    <button
      type="button"
      onClick={() => void health.refresh()}
      title={
        isOnline
          ? `Connected to ${health.data?.app_name} v${health.data?.version}`
          : health.error ?? 'Checking FastAPI backend status'
      }
      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      <span
        className={`h-2 w-2 rounded-full ${
          health.loading
            ? 'animate-pulse bg-amber-400'
            : isOnline
              ? 'bg-emerald-500'
              : 'bg-rose-500'
        }`}
      />
      <span className="hidden sm:inline">
        {health.loading ? 'Checking API...' : isOnline ? 'API Connected' : 'API Offline'}
      </span>
      <RefreshCw className={`h-3 w-3 text-slate-400 ${health.loading ? 'animate-spin' : ''}`} />
    </button>
  )
}
