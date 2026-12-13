import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useToast } from '@/hooks/useToast'
import type { ToastVariant } from '@/types/workspace'

const STYLES: Record<ToastVariant, { border: string; icon: typeof CheckCircle2; iconClass: string }> = {
  success: {
    border: 'border-emerald-500/30',
    icon: CheckCircle2,
    iconClass: 'text-emerald-500',
  },
  error: {
    border: 'border-rose-500/30',
    icon: XCircle,
    iconClass: 'text-rose-500',
  },
  warning: {
    border: 'border-amber-500/30',
    icon: AlertTriangle,
    iconClass: 'text-amber-500',
  },
  info: {
    border: 'border-blue-500/30',
    icon: Info,
    iconClass: 'text-blue-500',
  },
}

export function ToastContainer() {
  const { toasts, dismissToast } = useToast()

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 bottom-3 z-50 flex flex-col gap-2 sm:inset-x-auto sm:right-4 sm:bottom-4 sm:w-full sm:max-w-sm"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const config = STYLES[toast.variant]
          const Icon = config.icon
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-3.5 shadow-lg dark:bg-[#0d1628] ${config.border}`}
            >
              <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${config.iconClass}`} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="cursor-pointer rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
