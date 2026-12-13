import { Award, FolderKanban, Sparkles } from 'lucide-react'
import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ChartCard } from '@/components/charts/ChartCard'
import {
  CHART_AXIS_TICK,
  CHART_GRID_PROPS,
  CHART_PALETTE,
  CHART_TOOLTIP_STYLE,
} from '@/components/charts/chartTheme'
import { Badge, Button, EmptyState, Skeleton } from '@/components/ui'
import type { Campaign } from '@/types/campaign'

interface CampaignPerformanceChartsProps {
  campaigns: Campaign[]
  loading: boolean
  currencyUnitLabel: string
  onSeedWorkedExample: () => Promise<void>
  onSeedMarketplace: () => Promise<void>
}

export function CampaignPerformanceCharts({
  campaigns,
  loading,
  currencyUnitLabel,
  onSeedWorkedExample,
  onSeedMarketplace,
}: CampaignPerformanceChartsProps) {
  const performanceData = useMemo(
    () =>
      campaigns.slice(0, 10).map((c) => ({
        name: c.id.length > 10 ? `${c.id.slice(0, 10)}…` : c.id,
        cost: c.cost,
        revenue: c.expected_revenue,
      })),
    [campaigns],
  )

  const efficiencyRanking = useMemo(
    () =>
      [...campaigns]
        .sort((a, b) => b.revenue_to_cost_ratio - a.revenue_to_cost_ratio)
        .slice(0, 8)
        .map((c) => ({
          name: c.id.length > 10 ? `${c.id.slice(0, 10)}…` : c.id,
          ratio: c.revenue_to_cost_ratio,
        })),
    [campaigns],
  )

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <ChartCard
        className="lg:col-span-2"
        title="Campaign Cost vs. Expected Revenue"
        description="Live portfolio cost and expected return across up to 10 campaigns"
        headerRight={<Badge variant="blue">{campaigns.length} Campaigns</Badge>}
        heightClass="h-64"
      >
        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : performanceData.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No campaigns in inventory yet"
            description="Create campaigns in Campaign Manager or load clearly labeled sample/demo data to visualize campaign performance."
            action={
              <>
                <Button variant="primary" size="sm" onClick={() => void onSeedWorkedExample()}>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Load Demo A/B/C</span>
                </Button>
                <Button variant="outline" size="sm" onClick={() => void onSeedMarketplace()}>
                  <span>Load Sample Marketplace</span>
                </Button>
              </>
            }
          />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={performanceData} margin={{ top: 10, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid {...CHART_GRID_PROPS} />
              <XAxis dataKey="name" tick={CHART_AXIS_TICK} />
              <YAxis tick={CHART_AXIS_TICK} />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
              <Bar
                dataKey="cost"
                name={`Cost (${currencyUnitLabel})`}
                fill={CHART_PALETTE.dp}
                radius={[5, 5, 0, 0]}
              />
              <Bar
                dataKey="revenue"
                name={`Expected Revenue (${currencyUnitLabel})`}
                fill={CHART_PALETTE.greedy}
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <ChartCard
        title="ROI Efficiency Ranking (Ratio)"
        description="Top campaigns sorted by expected revenue / cost"
        icon={Award}
        iconColorClass="text-emerald-500"
        headerRight={
          efficiencyRanking[0] ? (
            <Badge variant="emerald">Top: {efficiencyRanking[0].ratio.toFixed(2)}x</Badge>
          ) : undefined
        }
        heightClass="h-64"
      >
        {loading ? (
          <Skeleton className="h-64 w-full" />
        ) : efficiencyRanking.length === 0 ? (
          <EmptyState
            icon={Award}
            title="No ROI data available"
            description="Revenue-to-cost efficiency rankings populate automatically once campaigns are stored."
          />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={efficiencyRanking}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
            >
              <CartesianGrid {...CHART_GRID_PROPS} />
              <XAxis type="number" tick={CHART_AXIS_TICK} />
              <YAxis type="category" dataKey="name" width={54} tick={CHART_AXIS_TICK} />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
              <Bar
                dataKey="ratio"
                name="Revenue / Cost Ratio"
                fill={CHART_PALETTE.gain}
                radius={[0, 5, 5, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>
    </div>
  )
}
