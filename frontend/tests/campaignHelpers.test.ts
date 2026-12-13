import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  filterAndSortCampaigns,
  getCampaignStatus,
  validateCampaignForm,
} from '../src/utils/campaignHelpers.ts'

const SAMPLE_CAMPAIGNS = [
  {
    id: 'A',
    name: 'Campaign A',
    cost: 6,
    expected_revenue: 10,
    category: 'Search',
    revenue_to_cost_ratio: 1.6667,
  },
  {
    id: 'B',
    name: 'Campaign B',
    cost: 5,
    expected_revenue: 12,
    category: 'Display',
    revenue_to_cost_ratio: 2.4,
  },
  {
    id: 'C',
    name: 'Campaign C',
    cost: 15,
    expected_revenue: 30,
    category: 'Video',
    revenue_to_cost_ratio: 2.0,
  },
]

describe('campaignHelpers', () => {
  it('validates positive integer cost and non-negative integer revenue', () => {
    const invalid = validateCampaignForm({
      isEditing: false,
      customId: '   ',
      name: '  ',
      costRaw: '0',
      revenueRaw: '-5',
    })
    assert.ok(invalid.errors.name)
    assert.ok(invalid.errors.id)
    assert.ok(invalid.errors.cost)
    assert.ok(invalid.errors.expected_revenue)

    const floatCost = validateCampaignForm({
      isEditing: false,
      customId: 'X1',
      name: 'Float Test',
      costRaw: '4.5',
      revenueRaw: '10',
    })
    assert.ok(floatCost.errors.cost)

    const valid = validateCampaignForm({
      isEditing: false,
      customId: 'A',
      name: 'Campaign A',
      costRaw: '6',
      revenueRaw: '10',
    })
    assert.deepEqual(valid.errors, {})
    assert.equal(valid.parsedCost, 6)
    assert.equal(valid.parsedRevenue, 10)
  })

  it('computes campaign status indicators accurately', () => {
    const dpSelected = new Set(['B'])
    assert.equal(getCampaignStatus(SAMPLE_CAMPAIGNS[0], 10, dpSelected).kind, 'eligible')
    assert.equal(getCampaignStatus(SAMPLE_CAMPAIGNS[1], 10, dpSelected).kind, 'selected_dp')
    assert.equal(getCampaignStatus(SAMPLE_CAMPAIGNS[2], 10, dpSelected).kind, 'exceeds_budget')
    assert.equal(getCampaignStatus(SAMPLE_CAMPAIGNS[2], 20, new Set()).kind, 'high_roi')
  })

  it('filters by search, category, ratio, status and sorts deterministically', () => {
    const dpSelected = new Set(['B'])
    const filtered = filterAndSortCampaigns(SAMPLE_CAMPAIGNS, {
      search: 'campaign',
      categoryFilter: 'ALL',
      ratioFilter: 'HIGH',
      statusFilter: 'ALL',
      sortField: 'expected_revenue',
      sortDir: 'desc',
      availableBudget: 10,
      dpSelectedIds: dpSelected,
    })
    assert.deepEqual(
      filtered.map((c) => c.id),
      ['C', 'B'],
    )

    const statusOnly = filterAndSortCampaigns(SAMPLE_CAMPAIGNS, {
      search: '',
      categoryFilter: 'ALL',
      ratioFilter: 'ALL',
      statusFilter: 'exceeds_budget',
      sortField: 'id',
      sortDir: 'asc',
      availableBudget: 10,
      dpSelectedIds: dpSelected,
    })
    assert.deepEqual(
      statusOnly.map((c) => c.id),
      ['C'],
    )
  })
})
