import React, { useState, useMemo } from 'react'
import {
  Grid, Card, CardContent, Typography, Box, TextField, Slider, Select,
  MenuItem, FormControl, InputLabel, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip,
} from '@mui/material'
import { alpha } from '@mui/material/styles'
import { Calculate } from '@mui/icons-material'
import { CompoundInterestChart } from '../charts/WealthCharts'
import { calculateCompoundInterest, formatCurrency } from '../../lib/utils'
import type { CompoundInterestParams } from '../../types'

export const CalculatorPage: React.FC = () => {
  const [params, setParams] = useState<CompoundInterestParams>({
    principal: 10000,
    monthlyContribution: 500,
    annualRate: 7,
    years: 20,
    compoundingFrequency: 'monthly',
  })

  const results = useMemo(() => calculateCompoundInterest(params), [params])
  const final = results[results.length - 1]
  const totalContributed = params.principal + params.monthlyContribution * 12 * params.years

  const update = (key: keyof CompoundInterestParams) => (value: number | string) =>
    setParams(prev => ({ ...prev, [key]: value }))

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
          <Calculate sx={{ color: '#6EE7B7', fontSize: 28 }} />
          <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.03em' }}>
            Compound Interest Calculator
          </Typography>
        </Box>
        <Typography sx={{ color: 'text.secondary' }}>
          See how your wealth grows over time with compound interest
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {/* Controls */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>Parameters</Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                    Initial Investment: <strong style={{ color: '#6EE7B7' }}>{formatCurrency(params.principal)}</strong>
                  </Typography>
                  <Slider
                    value={params.principal} min={0} max={500000} step={1000}
                    onChange={(_, v) => update('principal')(v as number)}
                    sx={{ color: '#6EE7B7' }}
                  />
                  <TextField
                    size="small" type="number" value={params.principal} fullWidth
                    onChange={e => update('principal')(Number(e.target.value))}
                    InputProps={{ startAdornment: '€' }}
                    sx={{ mt: 1 }}
                  />
                </Box>

                <Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                    Monthly Contribution: <strong style={{ color: '#818CF8' }}>{formatCurrency(params.monthlyContribution)}</strong>
                  </Typography>
                  <Slider
                    value={params.monthlyContribution} min={0} max={5000} step={50}
                    onChange={(_, v) => update('monthlyContribution')(v as number)}
                    sx={{ color: '#818CF8' }}
                  />
                  <TextField
                    size="small" type="number" value={params.monthlyContribution} fullWidth
                    onChange={e => update('monthlyContribution')(Number(e.target.value))}
                    InputProps={{ startAdornment: '€/mo' }}
                    sx={{ mt: 1 }}
                  />
                </Box>

                <Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                    Annual Return: <strong style={{ color: '#FBBF24' }}>{params.annualRate}%</strong>
                  </Typography>
                  <Slider
                    value={params.annualRate} min={0.5} max={25} step={0.5}
                    onChange={(_, v) => update('annualRate')(v as number)}
                    sx={{ color: '#FBBF24' }}
                  />
                  <TextField
                    size="small" type="number" value={params.annualRate} fullWidth
                    onChange={e => update('annualRate')(Number(e.target.value))}
                    InputProps={{ endAdornment: '%' }}
                    sx={{ mt: 1 }}
                  />
                </Box>

                <Box>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                    Time Horizon: <strong style={{ color: '#60A5FA' }}>{params.years} years</strong>
                  </Typography>
                  <Slider
                    value={params.years} min={1} max={50}
                    onChange={(_, v) => update('years')(v as number)}
                    sx={{ color: '#60A5FA' }}
                  />
                </Box>

                <FormControl size="small" fullWidth>
                  <InputLabel>Compounding Frequency</InputLabel>
                  <Select
                    value={params.compoundingFrequency}
                    label="Compounding Frequency"
                    onChange={e => update('compoundingFrequency')(e.target.value)}
                  >
                    <MenuItem value="monthly">Monthly</MenuItem>
                    <MenuItem value="quarterly">Quarterly</MenuItem>
                    <MenuItem value="annually">Annually</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Results */}
        <Grid item xs={12} lg={8}>
          {/* Summary cards */}
          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            {[
              { label: 'Final Balance', value: final?.balance ?? 0, color: '#6EE7B7' },
              { label: 'Total Contributed', value: totalContributed, color: '#818CF8' },
              { label: 'Total Interest', value: (final?.balance ?? 0) - totalContributed, color: '#FBBF24' },
              {
                label: 'Growth Multiple',
                value: 0,
                formatted: `${((final?.balance ?? 0) / (params.principal || 1)).toFixed(1)}x`,
                color: '#60A5FA',
              },
            ].map(stat => (
              <Grid item xs={6} sm={3} key={stat.label}>
                <Card sx={{ textAlign: 'center', p: 2 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    {stat.label}
                  </Typography>
                  <Typography variant="h6" sx={{ color: stat.color, fontWeight: 800, mt: 0.5 }}>
                    {stat.formatted ?? formatCurrency(stat.value, 'EUR', true)}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Chart */}
          <Card sx={{ mb: 2.5 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Growth Projection</Typography>
              <CompoundInterestChart data={results} />
            </CardContent>
          </Card>

          {/* Table - every 5 years */}
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Year-by-Year Breakdown</Typography>
              <TableContainer sx={{ maxHeight: 300 }}>
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      {['Year', 'Balance', 'Contributed', 'Interest', '% Growth'].map(h => (
                        <TableCell key={h}>{h}</TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {results.filter((_, i) => i === 0 || (i + 1) % 5 === 0 || i === results.length - 1).map((row) => (
                      <TableRow key={row.year} hover>
                        <TableCell>
                          <Chip label={`Y${row.year}`} size="small" sx={{ bgcolor: alpha('#818CF8', 0.1), color: '#818CF8' }} />
                        </TableCell>
                        <TableCell sx={{ color: '#6EE7B7', fontWeight: 600 }}>
                          {formatCurrency(row.balance, 'EUR', true)}
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>
                          {formatCurrency(row.totalContributions, 'EUR', true)}
                        </TableCell>
                        <TableCell sx={{ color: '#FBBF24' }}>
                          {formatCurrency(row.totalInterest, 'EUR', true)}
                        </TableCell>
                        <TableCell sx={{ color: '#60A5FA' }}>
                          +{((row.totalInterest / row.totalContributions) * 100).toFixed(0)}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
