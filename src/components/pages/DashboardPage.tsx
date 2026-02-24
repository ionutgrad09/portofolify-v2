import React, { useState } from 'react'
import {
  Grid, Card, CardContent, Typography, Box, ToggleButtonGroup,
  ToggleButton, Skeleton, Chip,
} from '@mui/material'
import {
  AccountBalance, TrendingUp, Savings, Home, ShowChart,
} from '@mui/icons-material'
import { alpha } from '@mui/material/styles'
import { format } from 'date-fns'
import { StatCard } from '../ui/StatCard'
import { WealthGrowthChart, AllocationPieChart, PnLBarChart } from '../charts/WealthCharts'
import { useWealthEntries } from '../../hooks/useData'
import { calcChange, filterByTimeRange, formatCurrency, formatPercent } from '../../lib/utils'
import type { TimeRange } from '../../types'

const TIME_RANGES: TimeRange[] = ['1M', '3M', '6M', '1Y', '2Y', 'ALL']

export const DashboardPage: React.FC = () => {
  const { entries, loading } = useWealthEntries()
  const [timeRange, setTimeRange] = useState<TimeRange>('1Y')
  const [showBreakdown, setShowBreakdown] = useState(false)

  const filtered = filterByTimeRange(entries, timeRange)
  const latest = filtered[filtered.length - 1]
  const previous = filtered[filtered.length - 2]

  const totalChange = latest && previous
    ? calcChange(latest.total_wealth, previous.total_wealth)
    : null

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.03em', mb: 0.5 }}>
          Financial Overview
        </Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          {latest ? `Last updated: ${format(new Date(latest.date), 'MMMM d, yyyy')}` : 'No data yet'}
        </Typography>
      </Box>

      {/* Stats row */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {[
          {
            title: 'Total Wealth', value: latest?.total_wealth ?? 0,
            change: totalChange?.absolute, changePercent: totalChange?.percent,
            icon: <AccountBalance sx={{ fontSize: 18 }} />, color: '#6EE7B7',
          },
          {
            title: 'Investments', value: latest?.investments ?? 0,
            icon: <TrendingUp sx={{ fontSize: 18 }} />, color: '#6EE7B7',
          },
          {
            title: 'Cash', value: latest?.cash ?? 0,
            icon: <Savings sx={{ fontSize: 18 }} />, color: '#FBBF24',
          },
          {
            title: 'Real Estate', value: latest?.real_estate ?? 0,
            icon: <Home sx={{ fontSize: 18 }} />, color: '#A78BFA',
          },
        ].map((stat) => (
          <Grid item xs={12} sm={6} xl={3} key={stat.title}>
            <StatCard {...stat} loading={loading} compact />
          </Grid>
        ))}
      </Grid>

      {/* Charts */}
      <Grid container spacing={2.5}>
        {/* Wealth Growth */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 1 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.3 }}>Wealth Growth</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>Net worth over time</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <Chip
                    label={showBreakdown ? 'Total' : 'Breakdown'}
                    size="small"
                    onClick={() => setShowBreakdown(!showBreakdown)}
                    sx={{ cursor: 'pointer', bgcolor: alpha('#818CF8', 0.1), color: '#818CF8' }}
                  />
                  <ToggleButtonGroup
                    value={timeRange} exclusive
                    onChange={(_, v) => v && setTimeRange(v)}
                    size="small"
                  >
                    {TIME_RANGES.map(r => (
                      <ToggleButton key={r} value={r} sx={{
                        px: 1.5, py: 0.5, fontSize: '0.7rem',
                        border: `1px solid ${alpha('#818CF8', 0.15)} !important`,
                        color: 'text.secondary',
                        '&.Mui-selected': { color: '#6EE7B7', bgcolor: alpha('#6EE7B7', 0.08) },
                      }}>
                        {r}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                </Box>
              </Box>
              {loading ? <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2, bgcolor: alpha('#818CF8', 0.1) }} /> : (
                <WealthGrowthChart entries={filtered} showBreakdown={showBreakdown} />
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Allocation */}
        <Grid item xs={12} sm={6} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.3 }}>Allocation</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>Current portfolio breakdown</Typography>
              {loading ? <Skeleton variant="circular" width={160} height={160} sx={{ mx: 'auto', mt: 3, bgcolor: alpha('#818CF8', 0.1) }} /> : (
                <AllocationPieChart entry={latest ?? null} />
              )}
              {latest && (
                <Box sx={{ mt: 1 }}>
                  {[
                    { label: 'Investments', value: latest.investments, color: '#6EE7B7' },
                    { label: 'Cash', value: latest.cash, color: '#FBBF24' },
                    { label: 'Real Estate', value: latest.real_estate, color: '#A78BFA' },
                    { label: 'Other', value: latest.other_assets, color: '#60A5FA' },
                  ].filter(i => i.value > 0).map(item => (
                    <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.7 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color }} />
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>{item.label}</Typography>
                      </Box>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="caption" sx={{ color: 'text.primary', fontWeight: 600 }}>
                          {formatCurrency(item.value, 'EUR', true)}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary', ml: 0.7 }}>
                          {latest.total_wealth > 0 ? formatPercent(item.value / latest.total_wealth * 100, 0) : ''}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Monthly P&L */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.3 }}>Monthly P&L</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>Month-over-month change in net worth</Typography>
              <Box sx={{ mt: 2 }}>
                {loading ? <Skeleton variant="rectangular" height={220} sx={{ borderRadius: 2, bgcolor: alpha('#818CF8', 0.1) }} /> : (
                  <PnLBarChart entries={filtered} />
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick stats */}
        <Grid item xs={12} sm={6} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Quick Stats</Typography>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} variant="text" height={28} sx={{ bgcolor: alpha('#818CF8', 0.1), mb: 1 }} />
                ))
              ) : latest ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {[
                    { label: 'Net Worth', value: latest.total_wealth - latest.liabilities, color: '#6EE7B7' },
                    { label: 'Total Liabilities', value: -latest.liabilities, color: '#F87171' },
                    {
                      label: 'All-time Growth',
                      value: entries.length > 1 ? entries[entries.length - 1].total_wealth - entries[0].total_wealth : 0,
                      color: '#818CF8',
                    },
                    {
                      label: 'Avg Monthly Growth',
                      value: entries.length > 1
                        ? (entries[entries.length - 1].total_wealth - entries[0].total_wealth) / (entries.length - 1)
                        : 0,
                      color: '#FBBF24',
                    },
                  ].map(stat => (
                    <Box key={stat.label} sx={{
                      display: 'flex', justifyContent: 'space-between',
                      p: 1.5, borderRadius: 2, bgcolor: alpha('#818CF8', 0.04),
                    }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>{stat.label}</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: stat.color }}>
                        {formatCurrency(stat.value, 'EUR', true)}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <ShowChart sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Add your first entry to see stats
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
