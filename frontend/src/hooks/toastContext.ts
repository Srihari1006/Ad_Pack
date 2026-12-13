import { createContext } from 'react'
import type { ToastContextValue } from '@/types/workspace'

export const ToastContext = createContext<ToastContextValue | null>(null)
