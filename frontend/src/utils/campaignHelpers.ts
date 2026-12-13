import type { BadgeVariant } from '@/components/ui'
import type { Campaign } from '@/types/campaign'

export type CampaignSortField =
  | 'id'
  | 'name'
  | 'cost'
  | 'expected_revenue'
  | 'revenue_to_cost_ratio'
export type SortDirection = 'asc' | 'desc'
export type CampaignStatusKind = 'exceeds_budget' | 'selected_dp' | 'high_roi' | 'eligible'

export interface CampaignStatusInfo {
  kind: CampaignStatusKind
  label: string
  variant: BadgeVariant
}

export interface CampaignValidationInput {
  isEditing: boolean
  customId: string
  name: string
  costRaw: string
  revenueRaw: string
}

export interface CampaignValidationErrors {
  id?: string
  name?: string
  cost?: string
  expected_revenue?: string
}

export function getCampaignStatus(
  campaign: Campaign,
  availableBudget: number,
  dpSelectedIds: ReadonlySet<string>,
): CampaignStatusInfo {
  if (campaign.cost > availableBudget) {
    return { kind: 'exceeds_budget', label: 'Exceeds Budget', variant: 'rose' }
  }
  if (dpSelectedIds.has(campaign.id)) {
    return { kind: 'selected_dp', label: 'Selected (DP)', variant: 'emerald' }
  }
  if (campaign.revenue_to_cost_ratio >= 2) {
    return { kind: 'high_roi', label: 'High ROI', variant: 'violet' }
  }
  return { kind: 'eligible', label: 'Eligible', variant: 'blue' }
}

export function validateCampaignForm(input: CampaignValidationInput): {
  errors: CampaignValidationErrors
  parsedCost: number
  parsedRevenue: number
} {
  const errors: CampaignValidationErrors = {}
  const trimmedName = input.name.trim()
  const trimmedId = input.customId.trim()

  if (!trimmedName) {
    errors.name = 'Campaign name is required.'
  } else if (trimmedName.length > 120) {
    errors.name = 'Campaign name must be 120 characters or fewer.'
  }

  if (!input.isEditing && input.customId.length > 0 && !trimmedId) {
    errors.id = 'Custom ID cannot be only whitespace.'
  } else if (!input.isEditing && trimmedId.length > 64) {
    errors.id = 'Campaign ID must be 64 characters or fewer.'
  }

  const parsedCost = Number(input.costRaw)
  if (!input.costRaw.trim() || !Number.isInteger(parsedCost) || parsedCost <= 0) {
    errors.cost = 'Advertising cost must be a positive integer (>= 1).'
  }

  const parsedRevenue = Number(input.revenueRaw)
  if (!input.revenueRaw.trim() || !Number.isInteger(parsedRevenue) || parsedRevenue < 0) {
    errors.expected_revenue = 'Expected revenue must be a non-negative integer (>= 0).'
  }

  return { errors, parsedCost, parsedRevenue }
}

export function filterAndSortCampaigns(
  campaigns: Campaign[],
  options: {
    search: string
    categoryFilter: string
    ratioFilter: 'ALL' | 'HIGH' | 'STANDARD'
    statusFilter: 'ALL' | CampaignStatusKind
    sortField: CampaignSortField
    sortDir: SortDirection
    availableBudget: number
    dpSelectedIds: ReadonlySet<string>
  },
): Campaign[] {
  const query = options.search.trim().toLowerCase()

  const filtered = campaigns.filter((c) => {
    if (query) {
      const matches =
        c.id.toLowerCase().includes(query) ||
        c.name.toLowerCase().includes(query) ||
        (c.category ?? '').toLowerCase().includes(query)
      if (!matches) return false
    }
    if (options.categoryFilter !== 'ALL' && (c.category ?? '') !== options.categoryFilter) {
      return false
    }
    if (options.ratioFilter === 'HIGH' && c.revenue_to_cost_ratio < 2) return false
    if (options.ratioFilter === 'STANDARD' && c.revenue_to_cost_ratio >= 2) return false
    if (options.statusFilter !== 'ALL') {
      const status = getCampaignStatus(c, options.availableBudget, options.dpSelectedIds)
      if (status.kind !== options.statusFilter) return false
    }
    return true
  })

  return [...filtered].sort((a, b) => {
    const valA = a[options.sortField]
    const valB = b[options.sortField]
    const cmp =
      typeof valA === 'number' && typeof valB === 'number'
        ? valA - valB
        : String(valA).localeCompare(String(valB))
    return options.sortDir === 'asc' ? cmp : -cmp
  })
}
