import React, { useState } from 'react'
import {
  Box, Card, CardContent, Typography, Grid, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, Chip, Select,
  MenuItem, FormControl, InputLabel,
} from '@mui/material'
import { Add, Delete, TrendingUp, TrendingDown, Edit } from '@mui/icons-material'
import { alpha } from '@mui/material/styles'
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts'
import { useEtfHoldings } from '../../hooks/useData'
import { useAuth } from '../../context/AuthContext'
import { formatCurrency, formatPercent } from '../../lib/utils'
import type { EtfHolding } from '../../types'

const COLORS = ['#6EE7B7', '#818CF8', '#FBBF24', '#F87171', '#60A5FA', '#A78BFA', '#34D399', '#F59E0B']

const emptyHolding = (): Partial<EtfHolding> => ({
  ticker: '', name: '', shares: 0, avg_buy_price: 0, currency: 'EUR',
})

export const EtfPage: React.FC = () => {
  const { user } = useAuth()
  const { holdings, loading, addHolding, updateHolding, deleteHolding } = useEtfHoldings()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<Partial<EtfHolding>>(emptyHolding())

  const totalValue = holdings.reduce((sum, h) => sum + h.shares * (h.current_price ?? h.avg_buy_price), 0)
  const totalCost = holdings.reduce((sum, h) => sum + h.shares * h.avg_buy_price, 0)
  const totalPnL = totalValue - totalCost

  const pieData = holdings.map(h => ({
    name: h.ticker,
    value: h.shares * (h.current_price ?? h.avg_buy_price),
  }))

  const handleSubmit = async () => {
    if (!user || !form.ticker || !form.name) return
    if (editId) {
      await updateHolding(editId, form)
    } else {
      await addHolding({ ...form as Omit<EtfHolding, 'id' | 'created_at'>, user_id: user.id })
    }
    setDialogOpen(false)
    setForm(emptyHolding())
    setEditId(null)
  }

  const handleEdit = (holding: EtfHolding) => {
    setForm(holding)
    setEditId(holding.id)
    setDialogOpen(true)
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.03em', mb: 0.5 }}>
            ETF Portfolio
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>Manage your ETF and stock holdings</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setForm(emptyHolding()); setEditId(null); setDialogOpen(true) }}>
          Add Holding
        </Button>
      </Box>

      {/* Summary cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {[
          { label: 'Portfolio Value', value: totalValue, color: '#6EE7B7' },
          { label: 'Total Cost', value: totalCost, color: '#818CF8' },
          {
            label: 'Total P&L', value: totalPnL, color: totalPnL >= 0 ? '#34D399' : '#F87171',
            sub: totalCost > 0 ? formatPercent(totalPnL / totalCost * 100) : '',
          },
          { label: 'Holdings', value: holdings.length, isCount: true, color: '#FBBF24' },
        ].map(stat => (
          <Grid item xs={6} sm={3} key={stat.label}>
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {stat.label}
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: stat.color, mt: 0.5 }}>
                  {stat.isCount ? stat.value : formatCurrency(stat.value as number, 'EUR', true)}
                </Typography>
                {stat.sub && <Typography variant="caption" sx={{ color: stat.color }}>{stat.sub}</Typography>}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2.5}>
        {/* Table */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Holdings</Typography>
              {loading ? (
                <Typography sx={{ color: 'text.secondary' }}>Loading...</Typography>
              ) : holdings.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <TrendingUp sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
                  <Typography sx={{ color: 'text.secondary' }}>No holdings yet. Add your first ETF!</Typography>
                </Box>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        {['Ticker', 'Name', 'Shares', 'Avg Price', 'Value', 'P&L', ''].map(h => (
                          <TableCell key={h}>{h}</TableCell>
                        ))}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {holdings.map((h) => {
                        const value = h.shares * (h.current_price ?? h.avg_buy_price)
                        const cost = h.shares * h.avg_buy_price
                        const pnl = value - cost
                        const pnlPct = cost > 0 ? pnl / cost * 100 : 0
                        return (
                          <TableRow key={h.id} hover>
                            <TableCell>
                              <Chip label={h.ticker} size="small" sx={{ bgcolor: alpha('#6EE7B7', 0.1), color: '#6EE7B7', fontWeight: 700 }} />
                            </TableCell>
                            <TableCell sx={{ color: 'text.primary', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {h.name}
                            </TableCell>
                            <TableCell sx={{ color: 'text.secondary' }}>{h.shares}</TableCell>
                            <TableCell sx={{ color: 'text.secondary' }}>{formatCurrency(h.avg_buy_price, h.currency)}</TableCell>
                            <TableCell sx={{ fontWeight: 600, color: 'text.primary' }}>
                              {formatCurrency(value, h.currency, true)}
                            </TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                {pnl >= 0 ? <TrendingUp sx={{ fontSize: 14, color: '#34D399' }} /> : <TrendingDown sx={{ fontSize: 14, color: '#F87171' }} />}
                                <Typography variant="caption" sx={{ color: pnl >= 0 ? '#34D399' : '#F87171', fontWeight: 600 }}>
                                  {formatPercent(pnlPct)}
                                </Typography>
                              </Box>
                            </TableCell>
                            <TableCell>
                              <IconButton size="small" onClick={() => handleEdit(h)} sx={{ mr: 0.5 }}>
                                <Edit fontSize="small" />
                              </IconButton>
                              <IconButton size="small" onClick={() => deleteHolding(h.id)} sx={{ color: '#F87171' }}>
                                <Delete fontSize="small" />
                              </IconButton>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Allocation pie */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Allocation</Typography>
              {holdings.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={pieData} innerRadius={50} outerRadius={90} paddingAngle={3} dataKey="value" strokeWidth={0}>
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v: number) => formatCurrency(v, 'EUR', true)}
                      contentStyle={{ background: '#141D2E', border: '1px solid rgba(129,140,248,0.2)', borderRadius: 8 }}
                    />
                    <Legend formatter={(value, entry: { color?: string }) => <span style={{ color: entry.color, fontSize: 12 }}>{value}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <Typography sx={{ color: 'text.secondary' }}>No data</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { background: '#0F1624', border: '1px solid rgba(129,140,248,0.15)' } }}>
        <DialogTitle sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 700 }}>
          {editId ? 'Edit Holding' : 'Add ETF / Stock'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <TextField label="Ticker" value={form.ticker ?? ''} onChange={e => setForm(p => ({ ...p, ticker: e.target.value.toUpperCase() }))} fullWidth required />
              </Grid>
              <Grid item xs={8}>
                <TextField label="Name" value={form.name ?? ''} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} fullWidth required />
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField label="Shares" type="number" value={form.shares ?? ''} onChange={e => setForm(p => ({ ...p, shares: Number(e.target.value) }))} fullWidth required />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Avg Buy Price" type="number" value={form.avg_buy_price ?? ''} onChange={e => setForm(p => ({ ...p, avg_buy_price: Number(e.target.value) }))} fullWidth required />
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField label="Current Price (optional)" type="number" value={form.current_price ?? ''} onChange={e => setForm(p => ({ ...p, current_price: Number(e.target.value) || undefined }))} fullWidth />
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select value={form.currency ?? 'EUR'} label="Currency" onChange={e => setForm(p => ({ ...p, currency: e.target.value }))}>
                    {['EUR', 'USD', 'GBP', 'RON'].map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button onClick={() => setDialogOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {editId ? 'Save Changes' : 'Add Holding'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
