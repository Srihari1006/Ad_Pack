import { FolderKanban, Pencil, Plus, Search, Sparkles, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { normalizeApiError } from '@/api/client'
import { CampaignFormModal } from '@/components/campaigns/CampaignFormModal'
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

type SortField = 'id' | 'name' | 'cost' | 'expected_revenue' | 'revenue_to_cost_ratio'
type SortDir = 'asc' | 'desc'

export function CampaignManagerPage() {
  const {
    campaigns,
    campaignsLoading,
    campaignsError,
    currencyUnitLabel,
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
  const [sortField, setSortField] = useState<SortField>('id')
  const [sortDir, setSortDir] = useState<SortDir>('asc')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null)
  const [deletingCampaign, setDeletingCampaign] = useState<Campaign | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)

  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const item of campaigns) {
      if (item.category) set.add(item.category)
    }
    return ['ALL', ...Array.from(set).sort()]
  }, [campaigns])

  const filteredAndSorted = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = campaigns.filter((c) => {
      if (query) {
        const matches =
          c.id.toLowerCase().includes(query) ||
          c.name.toLowerCase().includes(query) ||
          (c.category ?? '').toLowerCase().includes(query)
        if (!matches) return false
      }
      if (categoryFilter !== 'ALL' && (c.category ?? '') !== categoryFilter) {
        return false
      }
      if (ratioFilter === 'HIGH' && c.revenue_to_cost_ratio < 2) return false
      if (ratioFilter === 'STANDARD' && c.revenue_to_cost_ratio >= 2) return false
      return true
    })

    return [...filtered].sort((a, b) => {
      const valA = a[sortField]
      const valB = b[sortField]
      let cmp = 0
      if (typeof valA === 'number' && typeof valB === 'number') {
        cmp = valA - valB
      } else {
        cmp = String(valA).localeCompare(String(valB))
      }
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [campaigns, search, categoryFilter, ratioFilter, sortField, sortDir])

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir(field === 'revenue_to_cost_ratio' || field === 'expected_revenue' ? 'desc' : 'asc')
    }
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
            <Button variant="outline" size="sm" onClick={() => void seedWorkedExampleCampaigns()}>
              <Sparkles className="h-3.5 w-3.5" />
              <span>Load A/B/C Example</span>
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
          {campaignsError}
        </Alert>
      )}

      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Campaign Requests Inventory</CardTitle>
            <CardDescription>
              Create, edit, filter, and sort sponsored-listing campaign requests
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-[200px] flex-1 sm:flex-initial">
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
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : filteredAndSorted.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title={campaigns.length === 0 ? 'No campaigns added yet' : 'No campaigns match your filters'}
              description={
                campaigns.length === 0
                  ? 'Add your first advertising campaign or load the A/B/C worked example to test Greedy vs. 0/1 Knapsack DP.'
                  : 'Try clearing your search query or switching category/ratio filters.'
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
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearch('')
                      setCategoryFilter('ALL')
                      setRatioFilter('ALL')
                    }}
                  >
                    Reset Filters
                  </Button>
                )
              }
            />
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    {(
                      [
                        ['id', 'ID'],
                        ['name', 'Campaign Name'],
                        ['cost', `Cost (${currencyUnitLabel})`],
                        ['expected_revenue', `Revenue (${currencyUnitLabel})`],
                        ['revenue_to_cost_ratio', 'Ratio'],
                      ] as Array<[SortField, string]>
                    ).map(([field, label]) => (
                      <TableHeaderCell key={field}>
                        <SortableHeaderButton
                          label={label}
                          active={sortField === field}
                          onClick={() => handleSort(field)}
                        />
                      </TableHeaderCell>
                    ))}
                    <TableHeaderCell>Category</TableHeaderCell>
                    <TableHeaderCell align="right">Actions</TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredAndSorted.map((item) => (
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
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <CampaignFormModal
        open={modalOpen}
        editingCampaign={editingCampaign}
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
