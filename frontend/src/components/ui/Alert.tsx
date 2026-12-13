import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'
import type { ReactNode } from 'react'

type AlertVariant = 'error' | 'warning' | 'info' | 'success'

interface AlertProps {
  variant?: AlertVariant
  title?: string
  children: ReactNode
  className?: string
}

const ALERT_STYLES: Record<
  AlertVariant,
  { container: string; icon: typeof Info; iconColor: string }
> = {
  error: {
    container:
      'border-rose-500/30 bg-rose-50 text-rose-800 dark:bg-rose-500/10 dark:text-rose-200',
    icon: XCircle,
    iconColor: 'text-rose-500',
  },
  warning: {
    container:
      'border-amber-500/30 bg-amber-50 text-amber-900 dark:bg-amber-500/10 dark:text-amber-200',
    icon: AlertTriangle,
    iconColor: 'text-amber-500',
  },
  info: {
    container:
      'border-blue-500/30 bg-blue-50 text-blue-900 dark:bg-blue-500/10 dark:text-blue-200',
    icon: Info,
    iconColor: 'text-blue-500',
  },
  success: {
    container:
      'border-emerald-500/30 bg-emerald-50/80 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200',
    icon: CheckCircle2,
    iconColor: 'text-emerald-500',
  },
}

export function Alert({ variant = 'info', title, children, className = '' }: AlertProps) {
  const style = ALERT_STYLES[variant]
  const Icon = style.icon

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-xs ${style.container} ${className}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconColor}`} />
      <div className="min-w-0 flex-1 space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <div className="leading-relaxed opacity-95">{children}</div>
      </div>
    </div>
  )
}
