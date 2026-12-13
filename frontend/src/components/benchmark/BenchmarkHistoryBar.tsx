import { History } from 'lucide-react'
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui'
import type { BenchmarkRunRecord } from '@/types/workspace'

interface BenchmarkHistoryBarProps {
  history: BenchmarkRunRecord[]
  activeId: string | null
  onSelect: (record: BenchmarkRunRecord) => void
}

export function BenchmarkHistoryBar({
  history,
  activeId,
  onSelect,
}: BenchmarkHistoryBarProps) {
  if (history.length === 0) return null

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-violet-500" />
          <div>
            <CardTitle>Measured Benchmark History</CardTitle>
            <CardDescription>
              Select any past Python benchmark suite run to inspect its measurements
            </CardDescription>
          </div>
        </div>
        <Badge variant="neutral">{history.length} Recorded</Badge>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {history.slice(0, 8).map((entry) => {
            const isActive = entry.id === activeId
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => onSelect(entry)}
                aria-pressed={isActive}
                className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                  isActive
                    ? 'border-blue-500 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-500/15 dark:text-blue-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <p className="font-semibold">
                  {entry.suite.total_cases} Case(s)
                </p>
                <p className="font-mono text-[11px] opacity-80">
                  {new Date(entry.timestamp).toLocaleTimeString()}
                </p>
              </button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
