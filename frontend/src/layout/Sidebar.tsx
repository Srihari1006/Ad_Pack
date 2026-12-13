import { Layers3, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Badge, IconButton } from '@/components/ui'
import { NAV_ITEMS } from '@/config/navigation'

const SIDEBAR_STORAGE_KEY = 'adpack-sidebar-collapsed'
const SECTIONS: Array<'Analytics' | 'Workspace' | 'System'> = ['Analytics', 'Workspace', 'System']

function getInitialCollapsed(): boolean {
  if (typeof window === 'undefined') return false
  return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true'
}

export function SidebarContent({
  collapsed = false,
  onToggleCollapse,
  onNavigate,
}: {
  collapsed?: boolean
  onToggleCollapse?: () => void
  onNavigate?: () => void
}) {
  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div
          className={`flex h-16 items-center border-b border-slate-200/80 dark:border-slate-800/80 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-sm shadow-blue-600/25">
              <Layers3 className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                  AdPack
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Budget Optimizer
                </span>
              </div>
            )}
          </div>

          {onToggleCollapse && !collapsed && (
            <IconButton
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </IconButton>
          )}
        </div>

        <nav aria-label="Primary Navigation" className="space-y-5 px-2.5 py-5">
          {SECTIONS.map((section) => {
            const items = NAV_ITEMS.filter((item) => item.section === section)
            return (
              <div key={section}>
                {!collapsed ? (
                  <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase dark:text-slate-500">
                    {section}
                  </p>
                ) : (
                  <div className="mx-3 mb-2 border-t border-slate-200/70 dark:border-slate-800/80" />
                )}
                <ul className="space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon
                    return (
                      <li key={item.path}>
                        <NavLink
                          to={item.path}
                          end={item.path === '/'}
                          onClick={onNavigate}
                          title={collapsed ? item.label : undefined}
                          className={({ isActive }) =>
                            `group relative flex items-center rounded-lg py-2 text-sm font-medium transition-colors ${
                              collapsed ? 'justify-center px-2' : 'gap-3 px-3'
                            } ${
                              isActive
                                ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/12 dark:text-blue-300'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                            }`
                          }
                        >
                          {({ isActive }) => (
                            <>
                              {isActive && (
                                <span
                                  aria-hidden="true"
                                  className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-blue-600 dark:bg-blue-400"
                                />
                              )}
                              <Icon
                                className={`h-4 w-4 shrink-0 transition-colors ${
                                  isActive
                                    ? 'text-blue-600 dark:text-blue-400'
                                    : 'text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-300'
                                }`}
                              />
                              {!collapsed && <span className="truncate">{item.label}</span>}
                            </>
                          )}
                        </NavLink>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200/80 p-3 dark:border-slate-800/80">
        {collapsed ? (
          onToggleCollapse && (
            <div className="flex justify-center">
              <IconButton
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
                title="Expand sidebar"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </IconButton>
            </div>
          )
        ) : (
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/90 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                0/1 Knapsack Engine
              </span>
              <Badge variant="emerald">Active</Badge>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              Greedy O(n log n) &amp; 2D DP O(nB) solvers connected via FastAPI.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState<boolean>(getInitialCollapsed)

  function toggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next))
      return next
    })
  }

  return (
    <aside
      className={`hidden shrink-0 border-r border-slate-200/90 bg-white transition-[width] duration-200 lg:block dark:border-slate-800/90 dark:bg-[#090f1d] ${
        collapsed ? 'w-[76px]' : 'w-64'
      }`}
    >
      <div className="sticky top-0 h-screen overflow-y-auto">
        <SidebarContent collapsed={collapsed} onToggleCollapse={toggleCollapse} />
      </div>
    </aside>
  )
}
