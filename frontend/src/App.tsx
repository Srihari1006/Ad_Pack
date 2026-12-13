import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Skeleton } from '@/components/ui/Skeleton'
import { ToastContainer } from '@/components/ui/ToastContainer'
import { ThemeProvider } from '@/hooks/ThemeProvider'
import { ToastProvider } from '@/hooks/ToastProvider'
import { WorkspaceProvider } from '@/hooks/WorkspaceProvider'
import { AppLayout } from '@/layout/AppLayout'

const OverviewDashboardPage = lazy(() =>
  import('@/pages/OverviewDashboardPage').then((m) => ({ default: m.OverviewDashboardPage })),
)
const CampaignManagerPage = lazy(() =>
  import('@/pages/CampaignManagerPage').then((m) => ({ default: m.CampaignManagerPage })),
)
const OptimizationStudioPage = lazy(() =>
  import('@/pages/OptimizationStudioPage').then((m) => ({ default: m.OptimizationStudioPage })),
)
const BenchmarkLabPage = lazy(() =>
  import('@/pages/BenchmarkLabPage').then((m) => ({ default: m.BenchmarkLabPage })),
)
const ReportsHistoryPage = lazy(() =>
  import('@/pages/ReportsHistoryPage').then((m) => ({ default: m.ReportsHistoryPage })),
)
const SettingsPage = lazy(() =>
  import('@/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })),
)

function PageLoader() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
      <Skeleton className="h-72 w-full" />
    </div>
  )
}

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <WorkspaceProvider>
          <BrowserRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route element={<AppLayout />}>
                  <Route path="/" element={<OverviewDashboardPage />} />
                  <Route path="/campaigns" element={<CampaignManagerPage />} />
                  <Route path="/studio" element={<OptimizationStudioPage />} />
                  <Route path="/benchmarks" element={<BenchmarkLabPage />} />
                  <Route path="/reports" element={<ReportsHistoryPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
          <ToastContainer />
        </WorkspaceProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}

export default App
