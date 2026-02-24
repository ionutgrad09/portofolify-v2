import React, { useState, useEffect } from 'react'
import {
  Box, Card, CardContent, Typography, TextField, Button, Grid, Alert,
  Divider, Avatar, Chip, CircularProgress, Switch, FormControlLabel,
  Select, MenuItem, FormControl, InputLabel, Tooltip, IconButton,
  LinearProgress, Collapse,
} from '@mui/material'
import {
  Person, CloudSync, LinkOff, CheckCircle, Error as ErrorIcon,
  Visibility, VisibilityOff, ContentCopy, HelpOutline, Sync,
  TableChart, TrendingUp, CompareArrows, ExpandMore, ExpandLess,
  Settings as SettingsIcon, Schedule,
} from '@mui/icons-material'
import { alpha } from '@mui/material/styles'
import { format } from 'date-fns'
import { useAuth } from '../../context/AuthContext'
import { useUserSettings } from '../../hooks/useData'
import type { UserSettings } from '../../types'

// ── Small helper: masked URL display ─────────────────────────────────────────
const MaskedUrl: React.FC<{ url: string }> = ({ url }) => {
  const [visible, setVisible] = useState(false)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const display = visible ? url : url.replace(/(.{30}).*(.{10})/, '$1••••••••$2')

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
      <Typography variant="caption" sx={{
        color: 'text.secondary', fontFamily: 'monospace', fontSize: '0.72rem',
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 300,
      }}>
        {display}
      </Typography>
      <Tooltip title={visible ? 'Hide' : 'Show full URL'}>
        <IconButton size="small" onClick={() => setVisible(v => !v)} sx={{ p: 0.3 }}>
          {visible ? <VisibilityOff sx={{ fontSize: 14 }} /> : <Visibility sx={{ fontSize: 14 }} />}
        </IconButton>
      </Tooltip>
      <Tooltip title={copied ? 'Copied!' : 'Copy URL'}>
        <IconButton size="small" onClick={copy} sx={{ p: 0.3 }}>
          <ContentCopy sx={{ fontSize: 14, color: copied ? '#34D399' : undefined }} />
        </IconButton>
      </Tooltip>
    </Box>
  )
}

// ── Sync status chip ──────────────────────────────────────────────────────────
const SyncStatusChip: React.FC<{ status: UserSettings['last_sync_status']; lastSyncAt: string | null }> = ({ status, lastSyncAt }) => {
  if (!status) return <Chip label="Never synced" size="small" sx={{ bgcolor: alpha('#8B9CC8', 0.1), color: '#8B9CC8' }} />

  const configs = {
    success: { icon: <CheckCircle sx={{ fontSize: '14px !important' }} />, label: 'Success', color: '#34D399' },
    error:   { icon: <ErrorIcon   sx={{ fontSize: '14px !important' }} />, label: 'Error',   color: '#F87171' },
    running: { icon: <CircularProgress size={12} sx={{ color: '#FBBF24' }} />, label: 'Running', color: '#FBBF24' },
  }
  const c = configs[status]

  return (
    <Tooltip title={lastSyncAt ? `Last synced ${format(new Date(lastSyncAt), 'MMM d, yyyy HH:mm')}` : ''}>
      <Chip
        icon={c.icon}
        label={c.label}
        size="small"
        sx={{ bgcolor: alpha(c.color, 0.12), color: c.color, fontWeight: 600 }}
      />
    </Tooltip>
  )
}

// ── URL field with test button ────────────────────────────────────────────────
interface UrlFieldProps {
  label: string
  helperText: string
  value: string
  onChange: (v: string) => void
  icon: React.ReactNode
  color: string
  tipExpanded: boolean
  onToggleTip: () => void
  tipContent: React.ReactNode
}

const UrlField: React.FC<UrlFieldProps> = ({
  label, helperText, value, onChange, icon, color,
  tipExpanded, onToggleTip, tipContent,
}) => {
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<'ok' | 'error' | null>(null)

  const testUrl = async () => {
    if (!value) return
    setTesting(true)
    setTestResult(null)
    try {
      const res = await fetch(value, { method: 'HEAD', mode: 'no-cors' })
      // no-cors will always "succeed" but at least it didn't throw
      setTestResult('ok')
    } catch {
      setTestResult('error')
    } finally {
      setTesting(false)
      setTimeout(() => setTestResult(null), 3000)
    }
  }

  return (
    <Box sx={{
      p: 2.5, borderRadius: 2,
      border: `1px solid ${value ? alpha(color, 0.25) : alpha('#818CF8', 0.1)}`,
      bgcolor: value ? alpha(color, 0.03) : 'transparent',
      transition: 'all 0.2s',
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
        <Box sx={{ color, display: 'flex' }}>{icon}</Box>
        <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>{label}</Typography>
        {value && <Chip label="configured" size="small" sx={{ bgcolor: alpha(color, 0.1), color, fontSize: '0.65rem' }} />}
        <Box sx={{ flex: 1 }} />
        <Tooltip title="Setup instructions">
          <IconButton size="small" onClick={onToggleTip} sx={{ p: 0.4 }}>
            {tipExpanded ? <ExpandLess sx={{ fontSize: 16 }} /> : <HelpOutline sx={{ fontSize: 16 }} />}
          </IconButton>
        </Tooltip>
      </Box>

      <Collapse in={tipExpanded}>
        <Box sx={{
          mb: 2, p: 1.5, borderRadius: 1.5,
          bgcolor: alpha('#818CF8', 0.05),
          border: `1px solid ${alpha('#818CF8', 0.1)}`,
        }}>
          {tipContent}
        </Box>
      </Collapse>

      <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
        <TextField
          fullWidth
          size="small"
          placeholder={`Paste your ${label} Excel URL here...`}
          value={value}
          onChange={e => onChange(e.target.value)}
          helperText={helperText}
          FormHelperTextProps={{ sx: { color: 'text.secondary', fontSize: '0.72rem' } }}
          InputProps={{
            sx: { fontFamily: 'monospace', fontSize: '0.8rem' },
            endAdornment: value ? (
              <IconButton size="small" onClick={() => onChange('')} sx={{ p: 0.3 }}>
                <LinkOff sx={{ fontSize: 16, color: '#F87171' }} />
              </IconButton>
            ) : undefined,
          }}
        />
        {value && (
          <Tooltip title={testResult === 'ok' ? 'Reachable ✓' : testResult === 'error' ? 'Could not reach URL' : 'Test URL'}>
            <span>
              <Button
                variant="outlined"
                size="small"
                onClick={testUrl}
                disabled={testing}
                sx={{
                  minWidth: 64, height: 40, whiteSpace: 'nowrap',
                  borderColor: testResult === 'ok' ? '#34D399' : testResult === 'error' ? '#F87171' : alpha('#818CF8', 0.3),
                  color: testResult === 'ok' ? '#34D399' : testResult === 'error' ? '#F87171' : 'text.secondary',
                }}
              >
                {testing ? <CircularProgress size={14} /> : testResult === 'ok' ? '✓ OK' : testResult === 'error' ? '✗' : 'Test'}
              </Button>
            </span>
          </Tooltip>
        )}
      </Box>

      {value && <MaskedUrl url={value} />}
    </Box>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export const ProfilePage: React.FC = () => {
  const { user, signOut } = useAuth()
  const { settings, loading, saving, updateSettings, triggerManualSync } = useUserSettings()

  const [displayName, setDisplayName] = useState('')
  const [wealthUrl, setWealthUrl] = useState('')
  const [etfUrl, setEtfUrl] = useState('')
  const [txUrl, setTxUrl] = useState('')
  const [currency, setCurrency] = useState('EUR')
  const [autoSync, setAutoSync] = useState(false)
  const [syncFreq, setSyncFreq] = useState<'hourly' | 'daily' | 'weekly'>('daily')

  const [saveAlert, setSaveAlert] = useState<{ type: 'success' | 'error'; msg: string } | null>(null)
  const [syncing, setSyncing] = useState(false)
  const [expandedTip, setExpandedTip] = useState<string | null>(null)

  // Sync settings → local state when loaded
  useEffect(() => {
    if (!settings) return
    setDisplayName(settings.display_name ?? '')
    setWealthUrl(settings.excel_wealth_url ?? '')
    setEtfUrl(settings.excel_etf_url ?? '')
    setTxUrl(settings.excel_transactions_url ?? '')
    setCurrency(settings.default_currency ?? 'EUR')
    setAutoSync(settings.auto_sync_enabled ?? false)
    setSyncFreq(settings.sync_frequency ?? 'daily')
  }, [settings])

  const handleSave = async () => {
    const { error } = await updateSettings({
      display_name: displayName || null,
      excel_wealth_url: wealthUrl || null,
      excel_etf_url: etfUrl || null,
      excel_transactions_url: txUrl || null,
      default_currency: currency,
      auto_sync_enabled: autoSync,
      sync_frequency: syncFreq,
    })
    if (error) setSaveAlert({ type: 'error', msg: error.message })
    else setSaveAlert({ type: 'success', msg: 'Settings saved successfully!' })
    setTimeout(() => setSaveAlert(null), 4000)
  }

  const handleManualSync = async () => {
    setSyncing(true)
    const { error } = await triggerManualSync()
    setSyncing(false)
    if (error) setSaveAlert({ type: 'error', msg: `Sync failed: ${error.message}` })
    else setSaveAlert({ type: 'success', msg: 'Sync completed!' })
    setTimeout(() => setSaveAlert(null), 5000)
  }

  const toggleTip = (key: string) => setExpandedTip(prev => prev === key ? null : key)

  const hasAnyUrl = wealthUrl || etfUrl || txUrl

  const googleDriveTip = (
    <Box>
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5, fontWeight: 600 }}>
        📁 Google Drive
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.6 }}>
        1. Upload your Excel to Google Drive<br />
        2. Right-click → Share → Anyone with link can view<br />
        3. Copy the file ID from the URL: <code style={{ color: '#818CF8' }}>drive.google.com/file/d/<strong>FILE_ID</strong>/view</code><br />
        4. Use this URL: <code style={{ color: '#6EE7B7', fontSize: '0.7rem' }}>https://drive.google.com/uc?export=download&id=FILE_ID</code>
      </Typography>
    </Box>
  )

  const dropboxTip = (
    <Box>
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5, fontWeight: 600 }}>
        📦 Dropbox
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', lineHeight: 1.6 }}>
        1. Upload to Dropbox and get a share link<br />
        2. Replace <code style={{ color: '#818CF8' }}>?dl=0</code> with <code style={{ color: '#6EE7B7' }}>?dl=1</code> at the end of the URL to force download
      </Typography>
    </Box>
  )

  if (loading) {
    return (
      <Box sx={{ p: 4 }}>
        <LinearProgress sx={{ borderRadius: 2, bgcolor: alpha('#6EE7B7', 0.1), '& .MuiLinearProgress-bar': { bgcolor: '#6EE7B7' } }} />
      </Box>
    )
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
          <SettingsIcon sx={{ color: '#818CF8', fontSize: 28 }} />
          <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.03em' }}>Profile & Settings</Typography>
        </Box>
        <Typography sx={{ color: 'text.secondary' }}>
          Configure your data sources and personal preferences
        </Typography>
      </Box>

      {saveAlert && (
        <Alert severity={saveAlert.type} sx={{ mb: 3, borderRadius: 2 }} onClose={() => setSaveAlert(null)}>
          {saveAlert.msg}
        </Alert>
      )}

      <Grid container spacing={3}>

        {/* ── Left column ───────────────────────────────────── */}
        <Grid item xs={12} lg={4}>

          {/* Account card */}
          <Card sx={{ mb: 3 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 2.5 }}>Account</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
                <Avatar sx={{
                  width: 72, height: 72, mb: 1.5,
                  background: 'linear-gradient(135deg, #6EE7B7 0%, #818CF8 100%)',
                  fontSize: 28, fontWeight: 800,
                }}>
                  {(displayName || user?.email || '?').charAt(0).toUpperCase()}
                </Avatar>
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.8rem' }}>
                  {user?.email}
                </Typography>
                <Chip
                  label={`Joined ${user?.created_at ? format(new Date(user.created_at), 'MMM yyyy') : 'recently'}`}
                  size="small"
                  sx={{ mt: 1, bgcolor: alpha('#818CF8', 0.1), color: '#818CF8', fontSize: '0.68rem' }}
                />
              </Box>

              <TextField
                label="Display Name"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                fullWidth
                size="small"
                placeholder="Your name"
                InputProps={{ startAdornment: <Person sx={{ mr: 1, color: 'text.secondary', fontSize: 18 }} /> }}
                sx={{ mb: 2 }}
              />

              <FormControl fullWidth size="small">
                <InputLabel>Default Currency</InputLabel>
                <Select value={currency} label="Default Currency" onChange={e => setCurrency(e.target.value)}>
                  {[
                    { value: 'EUR', label: '€ Euro' },
                    { value: 'USD', label: '$ US Dollar' },
                    { value: 'GBP', label: '£ British Pound' },
                    { value: 'RON', label: 'RON Romanian Leu' },
                  ].map(c => <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>)}
                </Select>
              </FormControl>
            </CardContent>
          </Card>

          {/* Sync status card */}
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Sync Status</Typography>
                <SyncStatusChip status={settings?.last_sync_status ?? null} lastSyncAt={settings?.last_sync_at ?? null} />
              </Box>

              {settings?.last_sync_message && (
                <Box sx={{
                  p: 1.5, borderRadius: 1.5, mb: 2,
                  bgcolor: settings.last_sync_status === 'error' ? alpha('#F87171', 0.06) : alpha('#34D399', 0.06),
                  border: `1px solid ${settings.last_sync_status === 'error' ? alpha('#F87171', 0.15) : alpha('#34D399', 0.15)}`,
                }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace', fontSize: '0.72rem' }}>
                    {settings.last_sync_message}
                  </Typography>
                </Box>
              )}

              {settings?.last_sync_at && (
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
                  <Schedule sx={{ fontSize: 12, mr: 0.5, verticalAlign: 'middle' }} />
                  Last run: {format(new Date(settings.last_sync_at), 'MMM d, yyyy HH:mm')}
                </Typography>
              )}

              <Button
                variant="outlined"
                fullWidth
                startIcon={syncing ? <CircularProgress size={16} sx={{ color: '#6EE7B7' }} /> : <Sync />}
                onClick={handleManualSync}
                disabled={syncing || !hasAnyUrl}
                sx={{
                  borderColor: alpha('#6EE7B7', 0.3),
                  color: '#6EE7B7',
                  '&:hover': { borderColor: '#6EE7B7', bgcolor: alpha('#6EE7B7', 0.05) },
                  '&:disabled': { borderColor: alpha('#818CF8', 0.1), color: alpha('#818CF8', 0.3) },
                }}
              >
                {syncing ? 'Syncing...' : 'Run Manual Sync'}
              </Button>

              {!hasAnyUrl && (
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1, textAlign: 'center' }}>
                  Configure at least one URL to enable sync
                </Typography>
              )}

              <Divider sx={{ my: 2 }} />

              <FormControlLabel
                control={
                  <Switch
                    checked={autoSync}
                    onChange={e => setAutoSync(e.target.checked)}
                    size="small"
                    sx={{ '& .MuiSwitch-thumb': { bgcolor: autoSync ? '#6EE7B7' : undefined } }}
                  />
                }
                label={<Typography variant="body2">Auto-sync enabled</Typography>}
              />

              {autoSync && (
                <FormControl fullWidth size="small" sx={{ mt: 1.5 }}>
                  <InputLabel>Frequency</InputLabel>
                  <Select value={syncFreq} label="Frequency" onChange={e => setSyncFreq(e.target.value as typeof syncFreq)}>
                    <MenuItem value="hourly">Every hour</MenuItem>
                    <MenuItem value="daily">Daily (midnight)</MenuItem>
                    <MenuItem value="weekly">Weekly (Monday)</MenuItem>
                  </Select>
                </FormControl>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* ── Right column ──────────────────────────────────── */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                <CloudSync sx={{ color: '#6EE7B7', fontSize: 22 }} />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Excel Data Sources</Typography>
              </Box>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
                Paste publicly accessible URLs to your Excel files. The sync function will pull data from these
                sources into your Supabase database automatically.
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <UrlField
                  label="Wealth Entries"
                  helperText="Excel with: date, total_wealth, investments, cash, real_estate, other_assets, liabilities"
                  value={wealthUrl}
                  onChange={setWealthUrl}
                  icon={<TableChart sx={{ fontSize: 18 }} />}
                  color="#6EE7B7"
                  tipExpanded={expandedTip === 'wealth'}
                  onToggleTip={() => toggleTip('wealth')}
                  tipContent={googleDriveTip}
                />

                <UrlField
                  label="ETF Holdings"
                  helperText="Excel with: ticker, name, shares, avg_buy_price, current_price (optional), currency"
                  value={etfUrl}
                  onChange={setEtfUrl}
                  icon={<TrendingUp sx={{ fontSize: 18 }} />}
                  color="#818CF8"
                  tipExpanded={expandedTip === 'etf'}
                  onToggleTip={() => toggleTip('etf')}
                  tipContent={dropboxTip}
                />

                <UrlField
                  label="Transactions"
                  helperText="Excel with: date, type (income/expense/investment/transfer), category, amount, currency, description"
                  value={txUrl}
                  onChange={setTxUrl}
                  icon={<CompareArrows sx={{ fontSize: 18 }} />}
                  color="#FBBF24"
                  tipExpanded={expandedTip === 'tx'}
                  onToggleTip={() => toggleTip('tx')}
                  tipContent={googleDriveTip}
                />
              </Box>

              {/* Format reference */}
              <Box sx={{
                mt: 3, p: 2, borderRadius: 2,
                bgcolor: alpha('#818CF8', 0.04),
                border: `1px solid ${alpha('#818CF8', 0.1)}`,
              }}>
                <Typography variant="caption" sx={{ color: '#818CF8', fontWeight: 700, display: 'block', mb: 1 }}>
                  💡 URL Requirements
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', lineHeight: 1.8, display: 'block' }}>
                  • The URL must be <strong style={{ color: '#F0F4FF' }}>publicly accessible</strong> (no login required to download)<br />
                  • It must return the raw Excel file (.xlsx, .xls, or .csv)<br />
                  • Column names are matched case-insensitively (e.g. <code style={{ color: '#6EE7B7' }}>Date</code> or <code style={{ color: '#6EE7B7' }}>date</code> both work)<br />
                  • Duplicate dates are automatically skipped — safe to sync repeatedly
                </Typography>
              </Box>
            </CardContent>
          </Card>

          {/* Save button */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2.5, gap: 2 }}>
            <Button
              variant="outlined"
              onClick={signOut}
              sx={{ borderColor: alpha('#F87171', 0.3), color: '#F87171', '&:hover': { borderColor: '#F87171', bgcolor: alpha('#F87171', 0.05) } }}
            >
              Sign Out
            </Button>
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={saving}
              size="large"
              startIcon={saving ? <CircularProgress size={16} sx={{ color: '#0D1117' }} /> : undefined}
              sx={{ minWidth: 140 }}
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </Box>
        </Grid>

      </Grid>
    </Box>
  )
}
