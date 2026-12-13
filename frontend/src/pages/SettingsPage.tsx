import { CheckCircle2, Info, Palette, Server, Sliders } from 'lucide-react'
import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  FormField,
  Input,
} from '@/components/ui'
import { env } from '@/config/env'
import type { ApiHealthState } from '@/hooks/useApiHealth'
import { useTheme } from '@/hooks/useTheme'
import { useToast } from '@/hooks/useToast'
import { useWorkspace } from '@/hooks/useWorkspace'

export function SettingsPage() {
  const { theme } = useTheme()
  const { health } = useOutletContext<{ health: ApiHealthState }>()
  const {
    availableBudget,
    setAvailableBudget,
    currencyUnitLabel,
    setCurrencyUnitLabel,
  } = useWorkspace()
  const { pushToast } = useToast()

  const [budgetDraft, setBudgetDraft] = useState(String(availableBudget))
  const [unitDraft, setUnitDraft] = useState(currencyUnitLabel)

  function handleSavePreferences() {
    const parsed = Number(budgetDraft)
    if (!Number.isInteger(parsed) || parsed < 0) {
      pushToast({
        title: 'Invalid budget',
        description: 'Default available budget must be a non-negative integer.',
        variant: 'error',
      })
      return
    }
    setAvailableBudget(parsed)
    setCurrencyUnitLabel(unitDraft)
    pushToast({
      title: 'Preferences saved',
      description: `Default budget set to ${parsed} ${unitDraft.trim() || 'Units'}.`,
      variant: 'success',
    })
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-blue-500" />
            <CardTitle>Appearance &amp; Theme</CardTitle>
          </div>
          <CardDescription>
            Global dark/light preference persisted automatically in browser storage
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200/80 p-4 dark:border-slate-800">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Interface Theme</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Active mode: <span className="font-semibold capitalize">{theme}</span>
              </p>
            </div>
            <ThemeSwitcher />
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>
              Saved under localStorage key <code className="font-mono">adpack-theme</code>.
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-violet-500" />
            <CardTitle>Application Preferences</CardTitle>
          </div>
          <CardDescription>
            Default integer budget and currency unit label displayed across dashboards
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormField label="Default Available Budget" htmlFor="settings-budget-input">
              <Input
                id="settings-budget-input"
                type="number"
                min={0}
                step={1}
                mono
                value={budgetDraft}
                onChange={(e) => setBudgetDraft(e.target.value)}
              />
            </FormField>
            <FormField label="Display Unit Label" htmlFor="settings-unit-input">
              <Input
                id="settings-unit-input"
                type="text"
                value={unitDraft}
                onChange={(e) => setUnitDraft(e.target.value)}
                placeholder="Units / USD / Paise"
              />
            </FormField>
          </div>
          <Button variant="primary" size="sm" onClick={handleSavePreferences}>
            Save Preferences
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Server className="h-4 w-4 text-emerald-500" />
            <CardTitle>Backend Connection Status</CardTitle>
          </div>
          <CardDescription>Live FastAPI health probe and runtime environment details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 px-3.5 py-2.5 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">API Base URL</span>
            <code className="break-all text-right font-mono text-slate-900 dark:text-slate-100">
              {env.apiBaseUrl}
            </code>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-slate-200/80 px-3.5 py-2.5 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Health Status</span>
            <Badge variant={health.data ? 'emerald' : 'amber'}>
              {health.data ? `${health.data.status.toUpperCase()} (v${health.data.version})` : 'Offline'}
            </Badge>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-slate-200/80 px-3.5 py-2.5 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Algorithms Ready</span>
            <Badge variant={health.data?.algorithms_ready ? 'blue' : 'amber'}>
              {health.data?.algorithms_ready ? 'Greedy + 0/1 Knapsack DP' : 'Unavailable'}
            </Badge>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-slate-200/80 px-3.5 py-2.5 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">Storage Backend</span>
            <span className="font-mono uppercase text-slate-900 dark:text-slate-100">
              {health.data?.storage_backend ?? 'sqlite'}
            </span>
          </div>
          <div className="pt-1">
            <Button variant="outline" size="sm" onClick={() => void health.refresh()}>
              Re-check Backend Health
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-blue-500" />
            <CardTitle>About AdPack</CardTitle>
          </div>
          <CardDescription>
            Intelligent Advertising Budget Allocation Platform
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          <p>
            AdPack models marketplace sponsored-listing allocation as a{' '}
            <strong className="text-slate-900 dark:text-white">0/1 Knapsack problem</strong>: each
            campaign request has an integer cost and an estimated expected revenue, and can be
            selected at most once within the available integer budget <code className="font-mono">B</code>.
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200/80 p-3 dark:border-slate-800">
              <p className="font-semibold text-blue-600 dark:text-blue-400">Greedy Baseline</p>
              <p className="mt-1 font-mono text-[11px]">Time: O(n log n) · Space: O(n)</p>
              <p className="mt-1 text-slate-500 dark:text-slate-400">
                Fast ratio-sorted heuristic; not guaranteed optimal.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200/80 p-3 dark:border-slate-800">
              <p className="font-semibold text-violet-600 dark:text-violet-400">0/1 Knapsack DP</p>
              <p className="mt-1 font-mono text-[11px]">Time: O(nB) · Space: O(nB)</p>
              <p className="mt-1 text-slate-500 dark:text-slate-400">
                Guaranteed optimal subset via 2D table + backtracking.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
