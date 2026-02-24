import React, { useState } from 'react'
import {
  Box, Card, CardContent, Typography, Grid, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Chip, IconButton, Select,
  MenuItem, FormControl, InputLabel, ToggleButtonGroup, ToggleButton,
} from '@mui/material'
import { Add, Delete, CompareArrows, TrendingUp, TrendingDown } from '@mui/icons-material'
import { alpha } from '@mui/material/styles'
import { format } from 'date-fns'
import { useTransactions } from '../../hooks/useData'
import { useAuth } from '../../context/AuthContext'
import { formatCurrency, TRANSACTION_CATEGORIES } from '../../lib/utils'
import type { Transaction } from '../../types'

const TYPE_COLORS = { income: '#34D399', expense: '#F87171', investment: '#818CF8', transfer: '#FBBF24' }
const TYPE_ICONS = { income: TrendingUp, expense: TrendingDown, investment: TrendingUp, transfer: CompareArrows }

const emptyTx = (): Partial<Transaction> => ({
  date: format(new Date(), 'yyyy-MM-dd'), type: 'expense', category: '', amount: 0, currency: 'EUR',
})

export const TransactionsPage: React.FC = () => {
  const { user } = useAuth()
  const { transactions, loading, addTransaction, deleteTransaction } = useTransactions()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState<Partial<Transaction>>(emptyTx())
  const [filterType, setFilterType] = useState<string>('all')

  const filtered = filterType === 'all' ? transactions : transactions.filter(t => t.type === filterType)

  const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const expenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const invested = transactions.filter(t => t.type === 'investment').reduce((s, t) => s + t.amount, 0)

  const handleSubmit = async () => {
    if (!user || !form.category || !form.amount) return
    await addTransaction({ ...form as Omit<Transaction, 'id' | 'created_at'>, user_id: user.id })
    setDialogOpen(false)
    setForm(emptyTx())
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.03em', mb: 0.5 }}>Transactions</Typography>
          <Typography sx={{ color: 'text.secondary' }}>Track your income, expenses and investments</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setForm(emptyTx()); setDialogOpen(true) }}>
          Add Transaction
        </Button>
      </Box>

      {/* Summary */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {[
          { label: 'Total Income', value: income, color: '#34D399' },
          { label: 'Total Expenses', value: expenses, color: '#F87171' },
          { label: 'Invested', value: invested, color: '#818CF8' },
          { label: 'Net Cash Flow', value: income - expenses, color: income - expenses >= 0 ? '#6EE7B7' : '#F87171' },
        ].map(s => (
          <Grid item xs={6} sm={3} key={s.label}>
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</Typography>
                <Typography variant="h6" sx={{ fontWeight: 800, color: s.color, mt: 0.5 }}>{formatCurrency(s.value, 'EUR', true)}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Table */}
      <Card>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>All Transactions</Typography>
            <ToggleButtonGroup value={filterType} exclusive onChange={(_, v) => v && setFilterType(v)} size="small">
              {['all', 'income', 'expense', 'investment', 'transfer'].map(t => (
                <ToggleButton key={t} value={t} sx={{
                  px: 1.5, py: 0.5, fontSize: '0.7rem', textTransform: 'capitalize',
                  border: `1px solid ${alpha('#818CF8', 0.15)} !important`,
                  color: 'text.secondary',
                  '&.Mui-selected': { color: '#6EE7B7', bgcolor: alpha('#6EE7B7', 0.08) },
                }}>
                  {t}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>

          {loading ? (
            <Typography sx={{ color: 'text.secondary' }}>Loading...</Typography>
          ) : filtered.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <CompareArrows sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
              <Typography sx={{ color: 'text.secondary' }}>No transactions yet</Typography>
            </Box>
          ) : (
            <TableContainer sx={{ maxHeight: 500 }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    {['Date', 'Type', 'Category', 'Description', 'Amount', ''].map(h => (
                      <TableCell key={h}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filtered.map(tx => {
                    const color = TYPE_COLORS[tx.type]
                    const Icon = TYPE_ICONS[tx.type]
                    return (
                      <TableRow key={tx.id} hover>
                        <TableCell sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
                          {format(new Date(tx.date), 'MMM d, yyyy')}
                        </TableCell>
                        <TableCell>
                          <Chip
                            icon={<Icon sx={{ fontSize: '14px !important', color: `${color} !important` }} />}
                            label={tx.type}
                            size="small"
                            sx={{ bgcolor: alpha(color, 0.1), color, textTransform: 'capitalize' }}
                          />
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>{tx.category}</TableCell>
                        <TableCell sx={{ color: 'text.secondary', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {tx.description ?? '-'}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, color, whiteSpace: 'nowrap' }}>
                          {tx.type === 'expense' ? '-' : '+'}{formatCurrency(tx.amount, tx.currency)}
                        </TableCell>
                        <TableCell>
                          <IconButton size="small" onClick={() => deleteTransaction(tx.id)} sx={{ color: '#F87171' }}>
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

      {/* Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { background: '#0F1624', border: '1px solid rgba(129,140,248,0.15)' } }}>
        <DialogTitle sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 700 }}>Add Transaction</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Type</InputLabel>
                  <Select value={form.type ?? 'expense'} label="Type"
                    onChange={e => setForm(p => ({ ...p, type: e.target.value as Transaction['type'], category: '' }))}>
                    {['income', 'expense', 'investment', 'transfer'].map(t => (
                      <MenuItem key={t} value={t} sx={{ textTransform: 'capitalize' }}>{t}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select value={form.category ?? ''} label="Category"
                    onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                    {(TRANSACTION_CATEGORIES[form.type as keyof typeof TRANSACTION_CATEGORIES] ?? []).map(c => (
                      <MenuItem key={c} value={c}>{c}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <Grid container spacing={2}>
              <Grid item xs={8}>
                <TextField label="Amount" type="number" value={form.amount ?? ''} onChange={e => setForm(p => ({ ...p, amount: Number(e.target.value) }))} fullWidth required />
              </Grid>
              <Grid item xs={4}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select value={form.currency ?? 'EUR'} label="Currency" onChange={e => setForm(p => ({ ...p, currency: e.target.value }))}>
                    {['EUR', 'USD', 'GBP', 'RON'].map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            <TextField label="Date" type="date" value={form.date ?? ''} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} InputLabelProps={{ shrink: true }} fullWidth />
            <TextField label="Description (optional)" value={form.description ?? ''} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} fullWidth />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button onClick={() => setDialogOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>Add Transaction</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
