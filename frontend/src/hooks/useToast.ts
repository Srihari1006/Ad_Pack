import { useContext } from 'react'
import { ToastContext } from '@/hooks/toastContext'
import type { ToastContextValue } from '@/types/workspace'

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) {
    throw new Error('useToast must be used inside a ToastProvider')
  }
  return ctx
}
