import { apiClient } from '@/api/client'
import type {
  Campaign,
  CampaignCreateInput,
  CampaignListResponse,
  CampaignUpdateInput,
} from '@/types/campaign'

export const campaignService = {
  async list(): Promise<CampaignListResponse> {
    const { data } = await apiClient.get<CampaignListResponse>('/campaigns')
    return data
  },

  async create(payload: CampaignCreateInput): Promise<Campaign> {
    const { data } = await apiClient.post<Campaign>('/campaigns', payload)
    return data
  },

  async update(campaignId: string, payload: CampaignUpdateInput): Promise<Campaign> {
    const { data } = await apiClient.put<Campaign>(
      `/campaigns/${encodeURIComponent(campaignId)}`,
      payload,
    )
    return data
  },

  async remove(campaignId: string): Promise<void> {
    await apiClient.delete(`/campaigns/${encodeURIComponent(campaignId)}`)
  },
}
