import React, { useState } from 'react'
import {
  Box, Card, CardContent, Typography, Grid, Button, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, LinearProgress, Chip, IconButton,
  Select, MenuItem, FormControl, InputLabel,
} from '@mui/material'
import { Add, Delete, Flag, Edit, EmojiEvents } from '@mui/icons-material'
import { alpha } from '@mui/material/styles'
import { format, differenceInDays } from 'date-fns'
import { useGoals } from '../../hooks/useData'
import { useAuth } from '../../context/AuthContext'
import { formatCurrency } from '../../lib/utils'
import type { Goal } from '../../types'

const GOAL_CATEGORIES = ['Retirement', 'Emergency Fund', 'Home Purchase', 'Car', 'Vacation', 'Education', 'Investment', 'Other']
const CATEGORY_COLORS: Record<string, string> = {
  Retirement: '#6EE7B7', 'Emergency Fund': '#F87171', 'Home Purchase': '#A78BFA',
  Car: '#60A5FA', Vacation: '#FBBF24', Education: '#818CF8', Investment: '#34D399', Other: '#8B9CC8',
}

const emptyGoal = (): Partial<Goal> => ({ title: '', target_amount: 0, current_amount: 0, category: 'Other' })

export const GoalsPage: React.FC = () => {
  const { user } = useAuth()
  const { goals, loading, addGoal, updateGoal, deleteGoal } = useGoals()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<Partial<Goal>>(emptyGoal())

  const handleSubmit = async () => {
    if (!user || !form.title || !form.target_amount) return
    if (editId) {
      await updateGoal(editId, form)
    } else {
      await addGoal({ ...form as Omit<Goal, 'id' | 'created_at'>, user_id: user.id })
    }
    setDialogOpen(false)
    setForm(emptyGoal())
    setEditId(null)
  }

  const handleEdit = (goal: Goal) => {
    setForm(goal)
    setEditId(goal.id)
    setDialogOpen(true)
  }

  const totalTarget = goals.reduce((s, g) => s + g.target_amount, 0)
  const totalSaved = goals.reduce((s, g) => s + g.current_amount, 0)
  const completed = goals.filter(g => g.current_amount >= g.target_amount).length

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.03em', mb: 0.5 }}>Financial Goals</Typography>
          <Typography sx={{ color: 'text.secondary' }}>Track progress toward your financial milestones</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setForm(emptyGoal()); setEditId(null); setDialogOpen(true) }}>
          New Goal
        </Button>
      </Box>

      {/* Summary */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {[
          { label: 'Total Goals', value: goals.length, isCount: true, color: '#818CF8' },
          { label: 'Completed', value: completed, isCount: true, color: '#34D399' },
          { label: 'Total Saved', value: totalSaved, color: '#6EE7B7' },
          { label: 'Total Target', value: totalTarget, color: '#FBBF24' },
        ].map(s => (
          <Grid item xs={6} sm={3} key={s.label}>
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {s.label}
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 800, color: s.color, mt: 0.5 }}>
                  {s.isCount ? s.value : formatCurrency(s.value as number, 'EUR', true)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Goals grid */}
      {loading ? (
        <Typography sx={{ color: 'text.secondary' }}>Loading...</Typography>
      ) : goals.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Flag sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>No goals yet</Typography>
            <Typography sx={{ color: 'text.secondary', mb: 3 }}>Set your first financial goal to start tracking progress</Typography>
            <Button variant="contained" startIcon={<Add />} onClick={() => setDialogOpen(true)}>Create Goal</Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2.5}>
          {goals.map(goal => {
            const progress = goal.target_amount > 0 ? Math.min(100, (goal.current_amount / goal.target_amount) * 100) : 0
            const remaining = goal.target_amount - goal.current_amount
            const color = CATEGORY_COLORS[goal.category] ?? '#8B9CC8'
            const isComplete = progress >= 100
            const daysLeft = goal.target_date ? differenceInDays(new Date(goal.target_date), new Date()) : null

            return (
              <Grid item xs={12} sm={6} xl={4} key={goal.id}>
                <Card sx={{ position: 'relative', overflow: 'hidden', height: '100%' }}>
                  <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${color}, transparent)` }} />
                  {isComplete && (
                    <Box sx={{ position: 'absolute', top: 12, right: 12 }}>
                      <EmojiEvents sx={{ color: '#FBBF24', fontSize: 20 }} />
                    </Box>
                  )}
                  <CardContent sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box>
                        <Chip label={goal.category} size="small" sx={{ bgcolor: alpha(color, 0.12), color, mb: 1, fontWeight: 600 }} />
                        <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>{goal.title}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton size="small" onClick={() => handleEdit(goal)}>
                          <Edit fontSize="small" />
                        </IconButton>
                        <IconButton size="small" onClick={() => deleteGoal(goal.id)} sx={{ color: '#F87171' }}>
                          <Delete fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>Progress</Typography>
                        <Typography variant="body2" sx={{ fontWeight: 700, color }}>
                          {progress.toFixed(0)}%
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate" value={progress}
                        sx={{ height: 8, borderRadius: 4, '& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 4 } }}
                      />
                    </Box>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>Saved</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 700, color }}>{formatCurrency(goal.current_amount, 'EUR', true)}</Typography>
                      </Box>
                      <Box sx={{ textAlign: 'right' }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>Target</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 700 }}>{formatCurrency(goal.target_amount, 'EUR', true)}</Typography>
                      </Box>
                    </Box>

                    {!isComplete && remaining > 0 && (
                      <Box sx={{ mt: 1.5, p: 1.5, borderRadius: 2, bgcolor: alpha(color, 0.05), display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>Remaining</Typography>
                        <Typography variant="caption" sx={{ color, fontWeight: 600 }}>{formatCurrency(remaining, 'EUR', true)}</Typography>
                      </Box>
                    )}

                    {goal.target_date && (
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1 }}>
                        {isComplete ? '🎉 Goal reached!' : `Target: ${format(new Date(goal.target_date), 'MMM d, yyyy')} (${daysLeft} days)`}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            )
          })}
        </Grid>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{ sx: { background: '#0F1624', border: '1px solid rgba(129,140,248,0.15)' } }}>
        <DialogTitle sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 700 }}>
          {editId ? 'Edit Goal' : 'New Financial Goal'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField label="Goal Title" value={form.title ?? ''} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} fullWidth required />
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select value={form.category ?? 'Other'} label="Category" onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                {GOAL_CATEGORIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </Select>
            </FormControl>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField label="Target Amount (€)" type="number" value={form.target_amount ?? ''} onChange={e => setForm(p => ({ ...p, target_amount: Number(e.target.value) }))} fullWidth required />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Current Amount (€)" type="number" value={form.current_amount ?? ''} onChange={e => setForm(p => ({ ...p, current_amount: Number(e.target.value) }))} fullWidth />
              </Grid>
            </Grid>
            <TextField
              label="Target Date (optional)" type="date"
              value={form.target_date ?? ''} onChange={e => setForm(p => ({ ...p, target_date: e.target.value }))}
              InputLabelProps={{ shrink: true }} fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button onClick={() => setDialogOpen(false)} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>{editId ? 'Save Changes' : 'Create Goal'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
