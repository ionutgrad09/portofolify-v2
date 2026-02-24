import React from 'react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, PieChart, Pie, Cell, BarChart, Bar, Legend, ReferenceLine,
} from 'recharts'
import { Box, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'
import { format } from 'date-fns'
import type { WealthEntry } from '../../types'
import { formatCurrency, CHART_COLORS } from '../../lib/utils'

// ── Custom Tooltip ────────────────────────────────────────────────────────────
const CustomTooltip: React.FC<{
  active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string
}> = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <Box sx={{
      background: '#141D2E', border: '1px solid rgba(129,140,248,0.2)',
      borderRadius: 2, p: 1.5, boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      minWidth: 180,
    }}>
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
        {label}
      </Typography>
      {payload.map((entry) => (
        <Box key={entry.name} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mb: 0.3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: entry.color }} />
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>{entry.name}</Typography>
          </Box>
          <Typography variant="caption" sx={{ color: 'text.primary', fontWeight: 600 }}>
            {formatCurrency(entry.value)}
          </Typography>
        </Box>
      ))}
    </Box>
  )
}

// ── Wealth Growth Chart ────────────────────────────────────────────────────────
interface WealthGrowthChartProps {
  entries: WealthEntry[]
  showBreakdown?: boolean
}

export const WealthGrowthChart: React.FC<WealthGrowthChartProps> = ({ entries, showBreakdown = false }) => {
  const data = entries.map(e => ({
    date: format(new Date(e.date), 'MMM yy'),
    'Total Wealth': e.total_wealth,
    ...(showBreakdown ? {
      'Investments': e.investments,
      'Cash': e.cash,
      'Real Estate': e.real_estate,
    } : {}),
  }))

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
        <defs>
          <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.3} />
            <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="invGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS.investments} stopOpacity={0.2} />
            <stop offset="100%" stopColor={CHART_COLORS.investments} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="cashGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS.cash} stopOpacity={0.2} />
            <stop offset="100%" stopColor={CHART_COLORS.cash} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={alpha('#818CF8', 0.08)} />
        <XAxis dataKey="date" tick={{ fill: '#8B9CC8', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fill: '#8B9CC8', fontSize: 11 }} axisLine={false} tickLine={false}
          tickFormatter={(v) => formatCurrency(v, 'EUR', true)}
          width={70}
        />
        <Tooltip content={<CustomTooltip />} />
        {showBreakdown ? (
          <>
            <Area type="monotone" dataKey="Investments" stroke={CHART_COLORS.investments} fill="url(#invGrad)" strokeWidth={2} dot={false} />
            <Area type="monotone" dataKey="Cash" stroke={CHART_COLORS.cash} fill="url(#cashGrad)" strokeWidth={2} dot={false} />
            <Area type="monotone" dataKey="Real Estate" stroke={CHART_COLORS.realEstate} fill="none" strokeWidth={2} dot={false} strokeDasharray="5 3" />
            <Legend wrapperStyle={{ paddingTop: 12 }} />
          </>
        ) : (
          <Area type="monotone" dataKey="Total Wealth" stroke={CHART_COLORS.primary} fill="url(#totalGrad)" strokeWidth={2.5} dot={false} />
        )}
      </AreaChart>
    </ResponsiveContainer>
  )
}

// ── Portfolio Allocation Pie ───────────────────────────────────────────────────
interface AllocationPieProps {
  entry: WealthEntry | null
}

const PIE_COLORS = [CHART_COLORS.investments, CHART_COLORS.cash, CHART_COLORS.realEstate, CHART_COLORS.other]
const PIE_LABELS = ['Investments', 'Cash', 'Real Estate', 'Other Assets']

export const AllocationPieChart: React.FC<AllocationPieProps> = ({ entry }) => {
  if (!entry) return null
  const data = [
    { name: 'Investments', value: entry.investments },
    { name: 'Cash', value: entry.cash },
    { name: 'Real Estate', value: entry.real_estate },
    { name: 'Other', value: entry.other_assets },
  ].filter(d => d.value > 0)

  return (
    <ResponsiveContainer width="100%" height={240}>
      <PieChart>
        <Pie
          data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
          paddingAngle={3} dataKey="value" strokeWidth={0}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number, name: string) => [formatCurrency(value), name]}
          contentStyle={{ background: '#141D2E', border: '1px solid rgba(129,140,248,0.2)', borderRadius: 8 }}
          labelStyle={{ color: '#8B9CC8' }}
          itemStyle={{ color: '#F0F4FF' }}
        />
        <Legend
          wrapperStyle={{ fontSize: 12 }}
          formatter={(value, entry: { color?: string }) => (
            <span style={{ color: entry.color }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}

// ── Monthly P&L Bar Chart ─────────────────────────────────────────────────────
interface PnLChartProps {
  entries: WealthEntry[]
}

export const PnLBarChart: React.FC<PnLChartProps> = ({ entries }) => {
  const data = entries.slice(1).map((entry, i) => {
    const prev = entries[i]
    const pnl = entry.total_wealth - prev.total_wealth
    return {
      date: format(new Date(entry.date), 'MMM yy'),
      'P&L': pnl,
    }
  })

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }} barSize={16}>
        <CartesianGrid strokeDasharray="3 3" stroke={alpha('#818CF8', 0.08)} vertical={false} />
        <XAxis dataKey="date" tick={{ fill: '#8B9CC8', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fill: '#8B9CC8', fontSize: 11 }} axisLine={false} tickLine={false}
          tickFormatter={(v) => formatCurrency(v, 'EUR', true)} width={70}
        />
        <Tooltip content={<CustomTooltip />} />
        <ReferenceLine y={0} stroke={alpha('#818CF8', 0.3)} />
        <Bar dataKey="P&L" radius={[4, 4, 0, 0]}>
          {data.map((entry, i) => (
            <Cell key={i} fill={entry['P&L'] >= 0 ? CHART_COLORS.primary : CHART_COLORS.danger} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

// ── Compound Interest Chart ───────────────────────────────────────────────────
interface CompoundChartProps {
  data: Array<{ year: number; balance: number; totalContributions: number; totalInterest: number }>
}

export const CompoundInterestChart: React.FC<CompoundChartProps> = ({ data }) => (
  <ResponsiveContainer width="100%" height={300}>
    <AreaChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
      <defs>
        <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={CHART_COLORS.primary} stopOpacity={0.3} />
          <stop offset="100%" stopColor={CHART_COLORS.primary} stopOpacity={0} />
        </linearGradient>
        <linearGradient id="contributionGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={CHART_COLORS.secondary} stopOpacity={0.2} />
          <stop offset="100%" stopColor={CHART_COLORS.secondary} stopOpacity={0} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" stroke={alpha('#818CF8', 0.08)} />
      <XAxis dataKey="year" tick={{ fill: '#8B9CC8', fontSize: 11 }} axisLine={false} tickLine={false} label={{ value: 'Years', position: 'insideBottom', fill: '#8B9CC8', dy: 8, fontSize: 11 }} />
      <YAxis tick={{ fill: '#8B9CC8', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatCurrency(v, 'EUR', true)} width={70} />
      <Tooltip content={<CustomTooltip />} />
      <Area type="monotone" dataKey="balance" name="Total Balance" stroke={CHART_COLORS.primary} fill="url(#balanceGrad)" strokeWidth={2.5} dot={false} />
      <Area type="monotone" dataKey="totalContributions" name="Contributions" stroke={CHART_COLORS.secondary} fill="url(#contributionGrad)" strokeWidth={2} dot={false} />
      <Legend wrapperStyle={{ paddingTop: 12 }} />
    </AreaChart>
  </ResponsiveContainer>
)

export { PIE_LABELS, PIE_COLORS }
