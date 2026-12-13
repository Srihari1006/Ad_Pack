import { ArrowUpDown } from 'lucide-react'
import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react'

export function TableContainer({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={`overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 ${className}`}
    >
      {children}
    </div>
  )
}

export function Table({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <table className={`w-full text-left text-xs ${className}`}>{children}</table>
}

export function TableHead({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <thead
      className={`bg-slate-50 text-slate-500 uppercase dark:bg-slate-900/80 dark:text-slate-400 ${className}`}
    >
      {children}
    </thead>
  )
}

export function TableBody({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <tbody className={`divide-y divide-slate-200 dark:divide-slate-800 ${className}`}>
      {children}
    </tbody>
  )
}

export function TableRow({
  children,
  interactive = false,
  className = '',
  ...rest
}: HTMLAttributes<HTMLTableRowElement> & { interactive?: boolean }) {
  return (
    <tr
      className={`${
        interactive ? 'transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-900/50' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </tr>
  )
}

export function TableHeaderCell({
  children,
  align = 'left',
  className = '',
  ...rest
}: ThHTMLAttributes<HTMLTableCellElement> & { align?: 'left' | 'right' | 'center' }) {
  const alignClass =
    align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'
  return (
    <th className={`px-4 py-3 font-semibold ${alignClass} ${className}`} {...rest}>
      {children}
    </th>
  )
}

export function TableCell({
  children,
  mono = false,
  align = 'left',
  className = '',
  ...rest
}: TdHTMLAttributes<HTMLTableCellElement> & {
  mono?: boolean
  align?: 'left' | 'right' | 'center'
}) {
  const alignClass =
    align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left'
  const monoClass = mono ? 'font-mono tabular-nums' : ''
  return (
    <td className={`px-4 py-3 ${alignClass} ${monoClass} ${className}`} {...rest}>
      {children}
    </td>
  )
}

export function SortableHeaderButton({
  label,
  active = false,
  onClick,
}: {
  label: string
  active?: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-slate-900 dark:hover:text-white ${
        active ? 'text-blue-600 dark:text-blue-400' : ''
      }`}
    >
      <span>{label}</span>
      <ArrowUpDown className="h-3 w-3" />
    </button>
  )
}
