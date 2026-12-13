import { useContext } from 'react'
import { ThemeContext } from '@/hooks/themeContext'
import type { ThemeContextValue } from '@/types/theme'

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme must be used inside a ThemeProvider')
  }
  return ctx
}
