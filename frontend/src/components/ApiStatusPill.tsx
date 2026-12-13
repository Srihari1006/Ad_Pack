import { RefreshCw } from 'lucide-react'
import type { ApiHealthState } from '@/hooks/useApiHealth'

export function ApiStatusPill({ health }: { health: ApiHealthState }) {
  const isOnline = Boolean(health.data && health.data.status === 'ok')
  const statusLabel = health.loading
    ? 'Checking API...'
    : isOnline
      ? 'API Connected'
      : 'API Offline'

  return (
    <button
      type="button"
      onClick={() => void health.refresh()}
      aria-label={`${statusLabel}. Click to refresh backend health status.`}
      title={
        isOnline
          ? `Connected to ${health.data?.app_name} v${health.data?.version}`
          : health.error ?? 'Checking FastAPI backend status'
      }
      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:px-3 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full ${
          health.loading
            ? 'animate-pulse bg-amber-400'
            : isOnline
              ? 'bg-emerald-500'
              : 'bg-rose-500'
        }`}
      />
      <span className="hidden sm:inline">{statusLabel}</span>
      <span className="sr-only sm:hidden">{statusLabel}</span>
      <RefreshCw
        aria-hidden="true"
        className={`h-3 w-3 text-slate-400 ${health.loading ? 'animate-spin' : ''}`}
      />
    </button>
  )
}
