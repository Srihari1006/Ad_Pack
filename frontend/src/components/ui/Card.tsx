import type { HTMLAttributes, ReactNode } from 'react'

type CardVariant = 'default' | 'subtle' | 'accent-blue' | 'accent-violet'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  variant?: CardVariant
}

const CARD_VARIANTS: Record<CardVariant, string> = {
  default:
    'border-slate-200/90 bg-white dark:border-slate-800/90 dark:bg-[#0b1221]',
  subtle:
    'border-slate-200/80 bg-slate-50/70 dark:border-slate-800/80 dark:bg-slate-900/50',
  'accent-blue':
    'border-blue-500/40 bg-white dark:border-blue-500/35 dark:bg-[#0b1221]',
  'accent-violet':
    'border-violet-500/40 bg-white dark:border-violet-500/35 dark:bg-[#0b1221]',
}

export function Card({
  children,
  variant = 'default',
  className = '',
  ...rest
}: CardProps) {
  return (
    <div
      className={`rounded-xl border shadow-xs transition-colors ${CARD_VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}

export function CardHeader({
  children,
  className = '',
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`flex flex-col gap-1 border-b border-slate-100 px-5 py-4 dark:border-slate-800/80 ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}

export function CardTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <h3 className={`text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100 ${className}`}>
      {children}
    </h3>
  )
}

export function CardDescription({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return <p className={`text-xs text-slate-500 dark:text-slate-400 ${className}`}>{children}</p>
}

export function CardContent({
  children,
  className = '',
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`px-5 py-4 ${className}`} {...rest}>
      {children}
    </div>
  )
}

export function CardFooter({
  children,
  className = '',
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 dark:border-slate-800/80 ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}
