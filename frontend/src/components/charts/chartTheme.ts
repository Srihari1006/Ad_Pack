import type { CSSProperties } from 'react'

export const CHART_TOOLTIP_STYLE: CSSProperties = {
  borderRadius: '0.75rem',
  border: '1px solid rgba(148, 163, 184, 0.25)',
  backgroundColor: '#0f172a',
  color: '#f8fafc',
  fontSize: '12px',
  boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.35)',
}

export const CHART_AXIS_TICK = {
  fontSize: 11,
  fill: '#94a3b8',
}

export const CHART_GRID_PROPS = {
  strokeDasharray: '3 3',
  strokeOpacity: 0.2,
} as const

export const CHART_PALETTE = {
  greedy: '#3b82f6',
  dp: '#8b5cf6',
  gain: '#10b981',
  categories: ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#06b6d4', '#ec4899'],
} as const
