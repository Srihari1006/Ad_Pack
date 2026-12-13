import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'

const BASE_CONTROL_CLASS =
  'w-full rounded-lg border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-blue-400'

interface FormFieldProps {
  label: string
  htmlFor: string
  required?: boolean
  error?: string
  hint?: string
  children: ReactNode
}

export function FormField({
  label,
  htmlFor,
  required = false,
  error,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-xs font-medium text-slate-700 dark:text-slate-300"
      >
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-rose-500">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-slate-500 dark:text-slate-400">{hint}</p>
      ) : null}
    </div>
  )
}

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  mono?: boolean
  controlSize?: 'sm' | 'md'
  leadingIcon?: ReactNode
  invalid?: boolean
}

export function Input({
  mono = false,
  controlSize = 'md',
  leadingIcon,
  invalid = false,
  className = '',
  ...rest
}: InputProps) {
  const sizeClass = controlSize === 'sm' ? 'py-1.5 text-xs' : 'py-2 text-sm'
  const paddingClass = leadingIcon ? 'pr-3 pl-8' : 'px-3'
  const fontClass = mono ? 'font-mono tabular-nums' : ''
  const invalidClass = invalid
    ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500'
    : ''

  if (leadingIcon) {
    return (
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-slate-400">
          {leadingIcon}
        </span>
        <input
          className={`${BASE_CONTROL_CLASS} ${sizeClass} ${paddingClass} ${fontClass} ${invalidClass} ${className}`}
          {...rest}
        />
      </div>
    )
  }

  return (
    <input
      className={`${BASE_CONTROL_CLASS} ${sizeClass} ${paddingClass} ${fontClass} ${invalidClass} ${className}`}
      {...rest}
    />
  )
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  controlSize?: 'sm' | 'md'
}

export function Select({
  controlSize = 'sm',
  className = '',
  children,
  ...rest
}: SelectProps) {
  const sizeClass = controlSize === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-sm'
  return (
    <select className={`${BASE_CONTROL_CLASS} w-auto ${sizeClass} ${className}`} {...rest}>
      {children}
    </select>
  )
}
