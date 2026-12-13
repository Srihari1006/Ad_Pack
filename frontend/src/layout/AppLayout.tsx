import { motion } from 'framer-motion'
import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { getNavItemByPath } from '@/config/navigation'
import { useApiHealth } from '@/hooks/useApiHealth'
import { MobileNav } from '@/layout/MobileNav'
import { Sidebar } from '@/layout/Sidebar'
import { TopNavbar } from '@/layout/TopNavbar'

export function AppLayout() {
  const location = useLocation()
  const currentRoute = getNavItemByPath(location.pathname)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const health = useApiHealth()

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Sidebar />
      <MobileNav open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavbar
          currentRoute={currentRoute}
          health={health}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-5 flex flex-col gap-1">
            <p className="text-sm text-slate-500 dark:text-slate-400">{currentRoute.description}</p>
          </div>

          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            <Outlet context={{ health }} />
          </motion.div>
        </main>
      </div>
    </div>
  )
}
