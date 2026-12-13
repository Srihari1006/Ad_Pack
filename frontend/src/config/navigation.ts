import type { LucideIcon } from 'lucide-react'
import {
  BarChart3,
  Cpu,
  FileSpreadsheet,
  FolderKanban,
  LayoutDashboard,
  Settings,
} from 'lucide-react'

export interface NavItem {
  path: string
  label: string
  shortLabel: string
  description: string
  section: 'Analytics' | 'Workspace' | 'System'
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  {
    path: '/',
    label: 'Overview Dashboard',
    shortLabel: 'Overview',
    description: 'Executive summary of marketplace budget allocation & algorithm health.',
    section: 'Analytics',
    icon: LayoutDashboard,
  },
  {
    path: '/campaigns',
    label: 'Campaign Manager',
    shortLabel: 'Campaigns',
    description: 'Create, inspect, and curate sponsored-listing campaign requests.',
    section: 'Workspace',
    icon: FolderKanban,
  },
  {
    path: '/studio',
    label: 'Optimization Studio',
    shortLabel: 'Optimize',
    description: 'Compare Greedy ratio selection against optimal 0/1 Knapsack DP.',
    section: 'Workspace',
    icon: Cpu,
  },
  {
    path: '/benchmarks',
    label: 'Benchmark Lab',
    shortLabel: 'Benchmarks',
    description: 'Run reproducible performance and memory experiments across dataset scales.',
    section: 'Analytics',
    icon: BarChart3,
  },
  {
    path: '/reports',
    label: 'Reports & History',
    shortLabel: 'Reports',
    description: 'Audit historical allocation runs, revenue gaps, and export summaries.',
    section: 'Analytics',
    icon: FileSpreadsheet,
  },
  {
    path: '/settings',
    label: 'Settings',
    shortLabel: 'Settings',
    description: 'Configure theme preferences, API endpoints, and integer budget bounds.',
    section: 'System',
    icon: Settings,
  },
]

export function getNavItemByPath(pathname: string): NavItem {
  return NAV_ITEMS.find((item) => item.path === pathname) ?? NAV_ITEMS[0]
}
