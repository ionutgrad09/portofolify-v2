import React from 'react'
import { Card, CardContent, Typography, Box, Skeleton } from '@mui/material'
import { TrendingUp, TrendingDown } from '@mui/icons-material'
import { alpha } from '@mui/material/styles'
import { formatCurrency, formatPercent } from '../../lib/utils'

interface StatCardProps {
  title: string
  value: number
  currency?: string
  change?: number
  changePercent?: number
  icon?: React.ReactNode
  color?: string
  loading?: boolean
  compact?: boolean
}

export const StatCard: React.FC<StatCardProps> = ({
  title, value, currency = 'EUR', change, changePercent,
  icon, color = '#6EE7B7', loading = false, compact = false,
}) => {
  const isPositive = (changePercent ?? change ?? 0) >= 0

  return (
    <Card sx={{ height: '100%', position: 'relative', overflow: 'hidden' }}>
      {/* Accent top border */}
      <Box sx={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg, ${color}, transparent)`,
      }} />
      <CardContent sx={{ p: compact ? 2 : 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
          <Typography variant="caption" sx={{
            color: 'text.secondary', textTransform: 'uppercase',
            letterSpacing: '0.08em', fontWeight: 600, fontSize: '0.7rem',
          }}>
            {title}
          </Typography>
          {icon && (
            <Box sx={{
              p: 0.8, borderRadius: 1.5,
              background: alpha(color, 0.1),
              color,
              display: 'flex',
            }}>
              {icon}
            </Box>
          )}
        </Box>

        {loading ? (
          <>
            <Skeleton variant="text" width="70%" height={40} sx={{ bgcolor: alpha('#818CF8', 0.1) }} />
            <Skeleton variant="text" width="50%" height={20} sx={{ bgcolor: alpha('#818CF8', 0.1) }} />
          </>
        ) : (
          <>
            <Typography variant={compact ? 'h5' : 'h4'} sx={{
              fontWeight: 700, color: 'text.primary', letterSpacing: '-0.02em',
              lineHeight: 1.1, mb: 0.5,
            }}>
              {formatCurrency(value, currency, compact)}
            </Typography>

            {(change !== undefined || changePercent !== undefined) && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 1 }}>
                {isPositive
                  ? <TrendingUp sx={{ fontSize: 16, color: '#34D399' }} />
                  : <TrendingDown sx={{ fontSize: 16, color: '#F87171' }} />
                }
                <Typography variant="caption" sx={{
                  color: isPositive ? '#34D399' : '#F87171',
                  fontWeight: 600,
                }}>
                  {changePercent !== undefined && formatPercent(changePercent)}
                  {change !== undefined && ` (${formatCurrency(change, currency, true)})`}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  vs last period
                </Typography>
              </Box>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
