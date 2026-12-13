import { FolderKanban, Pencil, Plus, RefreshCw, Search, Sparkles, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { normalizeApiError } from '@/api/client'
import { CampaignFormModal } from '@/components/campaigns/CampaignFormModal'
import { CampaignMobileList } from '@/components/campaigns/CampaignMobileList'
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  EmptyState,
  IconButton,
  Input,
  PageHeader,
  Select,
  Skeleton,
  SortableHeaderButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeaderCell,
  TableRow,
} from '@/components/ui'
import { useToast } from '@/hooks/useToast'
import { useWorkspace } from '@/hooks/useWorkspace'
import type { Campaign } from '@/types/campaign'
import {
  filterAndSortCampaigns,
  getCampaignStatus,
  type CampaignSortField,
  type CampaignStatusKind,
  type SortDirection,
} from '@/utils/campaignHelpers'

export function CampaignManagerPage() {
  const {
    campaigns,
    campaignsLoading,
    campaignsError,
    availableBudget,
    setAvailableBudget,
    currencyUnitLabel,
    optimizationHistory,
    refreshCampaigns,
    createCampaign,
    updateCampaign,
    deleteCampaign,
    seedWorkedExampleCampaigns,
    seedMarketplacePreset,
  } = useWorkspace()
  const { pushToast } = useToast()

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [ratioFilter, setRatioFilter] = useState<'ALL' | 'HIGH' | 'STANDARD'>('ALL')
  const [statusFilter, setStatusFilter] = useState<'ALL' | CampaignStatusKind>('ALL')
  const [sortField, setSortField] = useState<CampaignSortField>('id')
  const [sortDir, setSortDir] = useState<SortDirection>('asc')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null)
  const [deletingCampaign, setDeletingCampaign] = useState<Campaign | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const dpSelectedIds = useMemo(
    () => new Set(optimizationHistory[0]?.result.knapsack_dp.selected_campaign_ids ?? []),
    [optimizationHistory],
  )

  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const item of campaigns) {
      if (item.category) set.add(item.category)
    }
    return ['ALL', ...Array.from(set).sort()]
  }, [campaigns])

  const filteredAndSorted = useMemo(
    () =>
      filterAndSortCampaigns(campaigns, {
        search,
        categoryFilter,
        ratioFilter,
        statusFilter,
        sortField,
        sortDir,
        availableBudget,
        dpSelectedIds,
      }),
    [
      campaigns,
      search,
      categoryFilter,
      ratioFilter,
      statusFilter,
      sortField,
      sortDir,
      availableBudget,
      dpSelectedIds,
    ],
  )

  const summary = useMemo(() => {
    const totalCost = campaigns.reduce((acc, c) => acc + c.cost, 0)
    const totalRevenue = campaigns.reduce((acc, c) => acc + c.expected_revenue, 0)
    const eligibleCount = campaigns.filter((c) => c.cost <= availableBudget).length
    return { totalCost, totalRevenue, eligibleCount }
  }, [campaigns, availableBudget])

  function handleSort(field: CampaignSortField) {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir(field === 'revenue_to_cost_ratio' || field === 'expected_revenue' ? 'desc' : 'asc')
    }
  }

  function resetAllFilters() {
    setSearch('')
    setCategoryFilter('ALL')
    setRatioFilter('ALL')
    setStatusFilter('ALL')
  }

  async function confirmDelete() {
    if (!deletingCampaign) return
    setDeleteBusy(true)
    try {
      await deleteCampaign(deletingCampaign.id)
      setDeletingCampaign(null)
    } catch (err) {
      pushToast({
        title: 'Delete failed',
        description: normalizeApiError(err).message,
        variant: 'error',
      })
    } finally {
      setDeleteBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badges={
          <>
            <Badge variant="blue">{campaigns.length} Campaigns</Badge>
            <Badge variant="emerald">
              {summary.eligibleCount}/{campaigns.length} Fit Budget
            </Badge>
            <Button variant="outline" size="sm" onClick={() => void seedWorkedExampleCampaigns()}>
              <Sparkles className="h-3.5 w-3.5" />
              <span>Load Demo A/B/C</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => void seedMarketplacePreset()}>
              <span>Load Sample Batch</span>
            </Button>
          </>
        }
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setEditingCampaign(null)
              setModalOpen(true)
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Add Campaign</span>
          </Button>
        }
      />

      {campaignsError && (
        <Alert variant="error" title="Failed to synchronize campaigns">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{campaignsError}</span>
            <Button variant="outline" size="xs" onClick={() => void refreshCampaigns()}>
              <RefreshCw className="h-3 w-3" />
              <span>Retry</span>
            </Button>
          </div>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card variant="subtle">
          <CardContent className="flex items-center justify-between gap-3 py-3.5">
            <div>
              <p className="text-[11px] font-medium text-slate-500 uppercase dark:text-slate-400">
                Active Advertising Budget
              </p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Used for eligibility status indicators
              </p>
            </div>
            <div className="w-28">
              <Input
                type="number"
                controlSize="sm"
                mono
                min={0}
                step={1}
                aria-label="Active advertising budget"
                value={String(availableBudget)}
                onChange={(e) => {
                  const val = Number(e.target.value)
                  if (Number.isInteger(val) && val >= 0) {
                    setAvailableBudget(val)
                  }
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card variant="subtle">
          <CardContent className="py-3.5">
            <p className="text-[11px] font-medium text-slate-500 uppercase dark:text-slate-400">
              Total Requested Cost
            </p>
            <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-white">
              {summary.totalCost.toLocaleString()} {currencyUnitLabel}
            </p>
          </CardContent>
        </Card>

        <Card variant="subtle">
          <CardContent className="py-3.5">
            <p className="text-[11px] font-medium text-slate-500 uppercase dark:text-slate-400">
              Total Expected Revenue
            </p>
            <p className="mt-1 font-mono text-lg font-bold text-blue-600 tabular-nums dark:text-blue-400">
              {summary.totalRevenue.toLocaleString()} {currencyUnitLabel}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <CardTitle>Campaign Requests Inventory</CardTitle>
            <CardDescription>
              Create, edit, filter, and sort sponsored-listing campaign requests
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-[190px] flex-1 sm:flex-initial">
              <Input
                type="search"
                controlSize="sm"
                leadingIcon={<Search className="h-3.5 w-3.5" />}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search ID, name, category..."
                aria-label="Search campaigns"
              />
            </div>

            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | CampaignStatusKind)}
              aria-label="Filter by status"
            >
              <option value="ALL">All Statuses</option>
              <option value="selected_dp">Selected (DP)</option>
              <option value="high_roi">High ROI</option>
              <option value="eligible">Eligible</option>
              <option value="exceeds_budget">Exceeds Budget</option>
            </Select>

            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'ALL' ? 'All Categories' : cat}
                </option>
              ))}
            </Select>

            <Select
              value={ratioFilter}
              onChange={(e) => setRatioFilter(e.target.value as 'ALL' | 'HIGH' | 'STANDARD')}
              aria-label="Filter by ratio"
            >
              <option value="ALL">All Ratios</option>
              <option value="HIGH">High Ratio (&ge; 2.0x)</option>
              <option value="STANDARD">Standard (&lt; 2.0x)</option>
            </Select>
          </div>
        </CardHeader>

        <CardContent>
          {campaignsLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : filteredAndSorted.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title={campaigns.length === 0 ? 'No campaigns added yet' : 'No campaigns match your filters'}
              description={
                campaigns.length === 0
                  ? 'Add your first advertising campaign or load the A/B/C demo dataset to test Greedy vs. 0/1 Knapsack DP.'
                  : 'Try clearing your search query or switching status, category, or ratio filters.'
              }
              action={
                campaigns.length === 0 ? (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setEditingCampaign(null)
                      setModalOpen(true)
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add First Campaign</span>
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" onClick={resetAllFilters}>
                    Reset Filters
                  </Button>
                )
              }
            />
          ) : (
            <>
              <CampaignMobileList
                campaigns={filteredAndSorted}
                availableBudget={availableBudget}
                dpSelectedIds={dpSelectedIds}
                currencyUnitLabel={currencyUnitLabel}
                onEdit={(item) => {
                  setEditingCampaign(item)
                  setModalOpen(true)
                }}
                onDelete={(item) => setDeletingCampaign(item)}
              />

              <TableContainer className="hidden md:block">
                <Table>
                  <TableHead>
                    <TableRow>
                      {(
                        [
                          ['id', 'ID'],
                          ['name', 'Campaign Name'],
                          ['cost', `Cost (${currencyUnitLabel})`],
                          ['expected_revenue', `Expected Rev (${currencyUnitLabel})`],
                          ['revenue_to_cost_ratio', 'ROI Ratio'],
                        ] as Array<[CampaignSortField, string]>
                      ).map(([field, label]) => (
                        <TableHeaderCell key={field}>
                          <SortableHeaderButton
                            label={label}
                            active={sortField === field}
                            onClick={() => handleSort(field)}
                          />
                        </TableHeaderCell>
                      ))}
                      <TableHeaderCell>Status</TableHeaderCell>
                      <TableHeaderCell>Category</TableHeaderCell>
                      <TableHeaderCell align="right">Actions</TableHeaderCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredAndSorted.map((item) => {
                      const status = getCampaignStatus(item, availableBudget, dpSelectedIds)
                      return (
                        <TableRow key={item.id} interactive>
                          <TableCell mono className="font-semibold text-blue-600 dark:text-blue-400">
                            {item.id}
                          </TableCell>
                          <TableCell className="font-medium text-slate-900 dark:text-slate-100">
                            {item.name}
                          </TableCell>
                          <TableCell mono>{item.cost}</TableCell>
                          <TableCell mono>{item.expected_revenue}</TableCell>
                          <TableCell>
                            <Badge variant={item.revenue_to_cost_ratio >= 2 ? 'violet' : 'blue'}>
                              {item.revenue_to_cost_ratio.toFixed(2)}x
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={status.variant}>{status.label}</Badge>
                          </TableCell>
                          <TableCell className="text-slate-500 dark:text-slate-400">
                            {item.category ?? '—'}
                          </TableCell>
                          <TableCell align="right">
                            <div className="inline-flex items-center gap-1">
                              <IconButton
                                tone="primary"
                                onClick={() => {
                                  setEditingCampaign(item)
                                  setModalOpen(true)
                                }}
                                aria-label={`Edit ${item.name}`}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </IconButton>
                              <IconButton
                                tone="danger"
                                onClick={() => setDeletingCampaign(item)}
                                aria-label={`Delete ${item.name}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </IconButton>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
        </CardContent>
      </Card>

      <CampaignFormModal
        open={modalOpen}
        editingCampaign={editingCampaign}
        availableBudget={availableBudget}
        currencyUnitLabel={currencyUnitLabel}
        onClose={() => setModalOpen(false)}
        onCreate={async (payload) => {
          await createCampaign(payload)
        }}
        onUpdate={async (id, payload) => {
          await updateCampaign(id, payload)
        }}
      />

      <ConfirmDialog
        open={deletingCampaign !== null}
        title="Delete Campaign Request"
        message={
          deletingCampaign
            ? `Are you sure you want to permanently remove "${deletingCampaign.name}" (${deletingCampaign.id})?`
            : ''
        }
        confirmLabel="Delete Campaign"
        busy={deleteBusy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeletingCampaign(null)}
      />
    </div>
  )
}
