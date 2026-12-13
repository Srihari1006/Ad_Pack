import { ChevronRight, Cpu, Menu } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ApiStatusPill } from '@/components/ApiStatusPill'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import { Button } from '@/components/ui'
import type { NavItem } from '@/config/navigation'
import type { ApiHealthState } from '@/hooks/useApiHealth'

interface TopNavbarProps {
  currentRoute: NavItem
  health: ApiHealthState
  onOpenMobileMenu: () => void
}

export function TopNavbar({ currentRoute, health, onOpenMobileMenu }: TopNavbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/90 bg-white/85 px-4 backdrop-blur-md sm:px-6 dark:border-slate-800/90 dark:bg-[#080d1a]/85">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 lg:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <nav
            aria-label="Breadcrumb"
            className="hidden items-center gap-1.5 text-xs text-slate-500 sm:flex dark:text-slate-400"
          >
            <span>AdPack</span>
            <ChevronRight className="h-3 w-3" />
            <span>{currentRoute.section}</span>
            <ChevronRight className="h-3 w-3" />
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {currentRoute.shortLabel}
            </span>
          </nav>
          <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg dark:text-white">
            {currentRoute.label}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        {currentRoute.path !== '/studio' && (
          <Link to="/studio" className="hidden md:block">
            <Button variant="outline" size="sm">
              <Cpu className="h-3.5 w-3.5 text-blue-500" />
              <span>Optimize</span>
            </Button>
          </Link>
        )}
        <ApiStatusPill health={health} />
        <div className="hidden sm:block">
          <ThemeSwitcher />
        </div>
        <div className="sm:hidden">
          <ThemeSwitcher compact />
        </div>
      </div>
    </header>
  )
}
