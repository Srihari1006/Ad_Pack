import { Pencil, Trash2 } from 'lucide-react'
import { Badge, IconButton } from '@/components/ui'
import type { Campaign } from '@/types/campaign'
import { getCampaignStatus } from '@/utils/campaignHelpers'

interface CampaignMobileListProps {
  campaigns: Campaign[]
  availableBudget: number
  dpSelectedIds: ReadonlySet<string>
  currencyUnitLabel: string
  onEdit: (campaign: Campaign) => void
  onDelete: (campaign: Campaign) => void
}

export function CampaignMobileList({
  campaigns,
  availableBudget,
  dpSelectedIds,
  currencyUnitLabel,
  onEdit,
  onDelete,
}: CampaignMobileListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {campaigns.map((item) => {
        const status = getCampaignStatus(item, availableBudget, dpSelectedIds)
        const budgetShare =
          availableBudget > 0 ? Math.min(999, Math.round((item.cost / availableBudget) * 100)) : 0

        return (
          <div
            key={item.id}
            className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/50"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {item.id}
                  </span>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </div>
                <h4 className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {item.name}
                </h4>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {item.category ?? 'Uncategorized'}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <IconButton
                  tone="primary"
                  onClick={() => onEdit(item)}
                  aria-label={`Edit ${item.name}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </IconButton>
                <IconButton
                  tone="danger"
                  onClick={() => onDelete(item)}
                  aria-label={`Delete ${item.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </IconButton>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800/80">
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Cost ({currencyUnitLabel})
                </p>
                <p className="font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                  {item.cost}
                  {availableBudget > 0 && (
                    <span className="ml-1 text-[10px] font-normal text-slate-400">
                      ({budgetShare}%)
                    </span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Expected Rev
                </p>
                <p className="font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                  {item.expected_revenue}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">ROI Ratio</p>
                <p className="font-mono font-semibold text-violet-600 tabular-nums dark:text-violet-400">
                  {item.revenue_to_cost_ratio.toFixed(2)}x
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
