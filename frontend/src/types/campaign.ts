export interface Campaign {
  id: string
  name: string
  cost: number
  expected_revenue: number
  category: string | null
  revenue_to_cost_ratio: number
}

export interface CampaignCreateInput {
  id?: string
  name: string
  cost: number
  expected_revenue: number
  category?: string | null
}

export interface CampaignUpdateInput {
  name: string
  cost: number
  expected_revenue: number
  category?: string | null
}

export interface CampaignListResponse {
  items: Campaign[]
  total: number
}
