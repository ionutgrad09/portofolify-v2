import React, { useState } from 'react'
import {
  Box, Card, CardContent, Typography, Grid, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, IconButton, ToggleButtonGroup, ToggleButton,
} from '@mui/material'
import { Add, Delete, Edit, AutoGraph } from '@mui/icons-material'
import { alpha } from '@mui/material/styles'
import { format } from 'date-fns'
import { WealthGrowthChart } from '../charts/WealthCharts'
import { useWealthEntries } from '../../hooks/useData'
import { useAuth } from '../../context/AuthContext'
import { formatCurrency, filterByTimeRange } from '../../lib/utils'
import type { WealthEntry, TimeRange } from '../../types'

const emptyEntry = (): Partial<WealthEntry> => ({
  date: format(new Date(), 'yyyy-MM-dd'),
  total_wealth: 0, investments: 0, cash: 0,
  real_estate: 0, other_assets: 0, liabilities: 0, notes: '',
})

export const WealthPage: React.FC = () => {
  const { user } = useAuth()
  const { entries, loading, addEntry, updateEntry, deleteEntry } = useWealthEntries()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<Partial<WealthEntry>>(emptyEntry())
  const [timeRange, setTimeRange] = useState<TimeRange>('1Y')

  const filtered = filterByTimeRange(entries, timeRange)

  const handleSubmit = async () => {
    if (!user) return
    // Auto-calc total_wealth from components if 0
    const tw = form.total_wealth || (
      (form.investments ?? 0) + (form.cash ?? 0) + (form.real_estate ?? 0) +
      (form.other_assets ?? 0) - (form.liabilities ?? 0)
    )
    const payload = { ...form, total_wealth: tw, user_id: user.id }
    if (editId) await updateEntry(editId, payload)
    else await addEntry(payload as Omit<WealthEntry, 'id' | 'created_at' | 'updated_at'>)
    setDialogOpen(false)
    setForm(emptyEntry())
    setEditId(null)
  }

  const handleEdit = (entry: WealthEntry) => {
    setForm(entry)
    setEditId(entry.id)
    setDialogOpen(true)
  }

  const f = (key: keyof WealthEntry) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [key]: key === 'notes' || key === 'date' ? e.target.value : Number(e.target.value) }))

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
            <AutoGraph sx={{ color: '#6EE7B7', fontSize: 28 }} />
            <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.03em' }}>Wealth Tracker</Typography>
          </Box>
          <Typography sx={{ color: 'text.secondary' }}>Log and manage your monthly wealth snapshots</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setForm(emptyEntry()); setEditId(null); setDialogOpen(true) }}>
          Add Entry
        </Button>
      </Box>

      {/* Chart */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>Net Worth History</Typography>
            <ToggleButtonGroup value={timeRange} exclusive onChange={(_, v) => v && setTimeRange(v)} size="small">
              {(['1M', '3M', '6M', '1Y', '2Y', 'ALL'] as TimeRange[]).map(r => (
                <ToggleButton key={r} value={r} sx={{
                  px: 1.5, py: 0.5, fontSize: '0.7rem',
                  border: `1px solid ${alpha('#818CF8', 0.15)} !important`,
                  color: 'text.secondary',
                  '&.Mui-selected': { color: '#6EE7B7', bgcolor: alpha('#6EE7B7', 0.08) },
                }}>{r}</ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>
          <WealthGrowthChart entries={filtered} showBreakdown />
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>All Entries</Typography>
          {loading ? <Typography sx={{ color: 'text.secondary' }}>Loading...</Typography> : entries.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <AutoGraph sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>No entries yet</Typography>
              <Typography sx={{ color: 'text.secondary', mb: 3 }}>Add your first wealth snapshot to get started</Typography>
              <Button variant="contained" startIcon={<Add />} onClick={() => setDialogOpen(true)}>Add Entry</Button>
            </Box>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    {['Date', 'Total Wealth', 'Investments', 'Cash', 'Real Estate', 'Liabilities', 'Notes', ''].map(h => (
                      <TableCell key={h}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {[...entries].reverse().map(entry => (
                    <TableRow key={entry.id} hover>
                      <TableCell sx={{ whiteSpace: 'nowrap', color: 'text.secondary' }}>
                        {format(new Date(entry.date), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell sx={{ color: '#6EE7B7', fontWeight: 700 }}>{formatCurrency(entry.total_wealth, 'EUR', true)}</TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{formatCurrency(entry.investments, 'EUR', true)}</TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{formatCurrency(entry.cash, 'EUR', true)}</TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{formatCurrency(entry.real_estate, 'EUR', true)}</TableCell>
                      <TableCell sx={{ color: '#F87171' }}>{formatCurrency(entry.liabilities, 'EUR', true)}</TableCell>
                      <TableCell sx={{ color: 'text.secondary', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {entry.notes ?? '-'}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <IconButton size="small" onClick={() => handleEdit(entry)}>
                            <Edit fontSize="small" />
                          </IconButton>
                          <IconButton size="small" onClick={() => deleteEntry(entry.id)} sx={{ color: '#F87171' }}>
                            <Delete fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { background: '#0F1624', border: '1px solid rgba(129,140,248,0.15)' } }}>
        <DialogTitle sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 700 }}>
          {editId ? 'Edit Entry' : 'Add Wealth Entry'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField label="Date" type="date" value={form.date ?? ''} onChange={f('date')} InputLabelProps={{ shrink: true }} fullWidth required />
            <TextField label="Total Wealth (€) — leave 0 to auto-calculate" type="number" value={form.total_wealth ?? ''} onChange={f('total_wealth')} fullWidth />
            <Grid container spacing={2}>
              <Grid item xs={6}><TextField label="Investments (€)" type="number" value={form.investments ?? ''} onChange={f('investments')} fullWidth /></Grid>
              <Grid item xs={6}><TextField label="Cash (€)" type="number" value={form.cash ?? ''} onChange={f('cash')} fullWidth /></Grid>
              <Grid item xs={6}><TextField label="Real Estate (€)" type="number" value={form.real_estate ?? ''} onChange={f('real_estate')} fullWidth /></Grid>
              <Grid item xs={6}><TextField label="Other Assets (€)" type="number" value={form.other_assets ?? ''} onChange={f('other_assets')} fullWidth /></Grid>
              <Grid item xs={6}><TextField label="Liabilities (€)" type="number" value={form.liabilities ?? ''} onChange={f('liabilities')} fullWidth /></Grid>
            </Grid>
            <TextField label="Notes (optional)" value={form.notes ?? ''} onChange={f('notes')} multiline rows={2} fullWidth />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button onClick={() => setDialogOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>{editId ? 'Save Changes' : 'Add Entry'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
