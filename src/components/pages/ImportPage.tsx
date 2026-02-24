import React, { useState, useCallback } from 'react'
import {
  Box, Card, CardContent, Typography, Button, Alert, LinearProgress,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, Stepper, Step, StepLabel, Grid,
} from '@mui/material'
import { CloudUpload, CheckCircle, Error, DataArray, Schedule } from '@mui/icons-material'
import { useDropzone } from 'react-dropzone'
import { alpha } from '@mui/material/styles'
import { useAuth } from '../../context/AuthContext'
import { useWealthEntries } from '../../hooks/useData'
import { parseExcelWealthData, formatCurrency } from '../../lib/utils'
import type { WealthEntry } from '../../types'

type ParsedRow = Omit<WealthEntry, 'id' | 'user_id' | 'created_at' | 'updated_at'>

const steps = ['Upload File', 'Preview Data', 'Import to Database']

export const ImportPage: React.FC = () => {
  const { user } = useAuth()
  const { addEntry } = useWealthEntries()
  const [activeStep, setActiveStep] = useState(0)
  const [parsedData, setParsedData] = useState<ParsedRow[]>([])
  const [importing, setImporting] = useState(false)
  const [importResult, setImportResult] = useState<{ success: number; errors: number } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const onDrop = useCallback(async (files: File[]) => {
    const file = files[0]
    if (!file) return
    setError(null)
    try {
      const data = await parseExcelWealthData(file)
      if (data.length === 0) {
        setError('No data found in the file. Please check the format.')
        return
      }
      setParsedData(data)
      setActiveStep(1)
    } catch (e) {
      setError(`Failed to parse file: ${(e as Error).message}`)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv'],
    },
    maxFiles: 1,
  })

  const handleImport = async () => {
    if (!user) return
    setImporting(true)
    setActiveStep(2)
    let success = 0, errors = 0
    for (const row of parsedData) {
      const { error } = await addEntry({ ...row, user_id: user.id })
      if (error) errors++
      else success++
    }
    setImportResult({ success, errors })
    setImporting(false)
  }

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
          <CloudUpload sx={{ color: '#6EE7B7', fontSize: 28 }} />
          <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.03em' }}>Import Data</Typography>
        </Box>
        <Typography sx={{ color: 'text.secondary' }}>Upload Excel files to sync your wealth data</Typography>
      </Box>

      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel sx={{
              '& .MuiStepLabel-label': { color: 'text.secondary' },
              '& .MuiStepLabel-label.Mui-active': { color: 'text.primary' },
              '& .MuiStepIcon-root.Mui-active': { color: '#6EE7B7' },
              '& .MuiStepIcon-root.Mui-completed': { color: '#34D399' },
            }}>
              {label}
            </StepLabel>
          </Step>
        ))}
      </Stepper>

      {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      {/* Step 0: Upload */}
      {activeStep === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Box
                  {...getRootProps()}
                  sx={{
                    border: `2px dashed ${isDragActive ? '#6EE7B7' : alpha('#818CF8', 0.2)}`,
                    borderRadius: 3, p: 6, textAlign: 'center', cursor: 'pointer',
                    background: isDragActive ? alpha('#6EE7B7', 0.04) : alpha('#818CF8', 0.02),
                    transition: 'all 0.2s ease',
                    '&:hover': { borderColor: '#6EE7B7', background: alpha('#6EE7B7', 0.04) },
                  }}
                >
                  <input {...getInputProps()} />
                  <CloudUpload sx={{ fontSize: 52, color: isDragActive ? '#6EE7B7' : 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
                    {isDragActive ? 'Drop the file here' : 'Drag & drop your Excel file'}
                  </Typography>
                  <Typography sx={{ color: 'text.secondary', mb: 3 }}>
                    Supports .xlsx, .xls, and .csv files
                  </Typography>
                  <Button variant="contained" size="large">Browse Files</Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>Expected Format</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                  Your Excel file should have these columns:
                </Typography>
                {['date', 'total_wealth', 'investments', 'cash', 'real_estate', 'other_assets', 'liabilities', 'notes (optional)'].map(col => (
                  <Chip key={col} label={col} size="small" sx={{ m: 0.3, bgcolor: alpha('#818CF8', 0.1), color: '#818CF8' }} />
                ))}
                <Box sx={{
                  mt: 3, p: 2, borderRadius: 2, bgcolor: alpha('#FBBF24', 0.06),
                  border: `1px solid ${alpha('#FBBF24', 0.15)}`,
                }}>
                  <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                    <Schedule sx={{ fontSize: 16, color: '#FBBF24' }} />
                    <Typography variant="caption" sx={{ color: '#FBBF24', fontWeight: 600 }}>AUTO-SYNC</Typography>
                  </Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Set up automatic sync via Netlify scheduled functions. Your data will refresh daily without manual uploads.
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Step 1: Preview */}
      {activeStep === 1 && parsedData.length > 0 && (
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Preview ({parsedData.length} rows)</Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>Review data before importing</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button variant="outlined" onClick={() => setActiveStep(0)} sx={{ borderColor: alpha('#818CF8', 0.3) }}>
                  Back
                </Button>
                <Button variant="contained" onClick={handleImport} startIcon={<DataArray />}>
                  Import {parsedData.length} Rows
                </Button>
              </Box>
            </Box>
            <TableContainer sx={{ maxHeight: 400 }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    {['Date', 'Total Wealth', 'Investments', 'Cash', 'Real Estate', 'Liabilities'].map(h => (
                      <TableCell key={h}>{h}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {parsedData.slice(0, 50).map((row, i) => (
                    <TableRow key={i} hover>
                      <TableCell>{row.date}</TableCell>
                      <TableCell sx={{ color: '#6EE7B7' }}>{formatCurrency(row.total_wealth, 'EUR', true)}</TableCell>
                      <TableCell>{formatCurrency(row.investments, 'EUR', true)}</TableCell>
                      <TableCell>{formatCurrency(row.cash, 'EUR', true)}</TableCell>
                      <TableCell>{formatCurrency(row.real_estate, 'EUR', true)}</TableCell>
                      <TableCell sx={{ color: '#F87171' }}>{formatCurrency(row.liabilities, 'EUR', true)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Importing */}
      {activeStep === 2 && (
        <Card>
          <CardContent sx={{ p: 4, textAlign: 'center' }}>
            {importing ? (
              <>
                <Typography variant="h6" sx={{ mb: 3 }}>Importing data...</Typography>
                <LinearProgress sx={{ borderRadius: 2, bgcolor: alpha('#6EE7B7', 0.1), '& .MuiLinearProgress-bar': { bgcolor: '#6EE7B7' } }} />
              </>
            ) : importResult ? (
              <Box>
                <CheckCircle sx={{ fontSize: 64, color: '#34D399', mb: 2 }} />
                <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>Import Complete!</Typography>
                <Typography sx={{ color: 'text.secondary', mb: 3 }}>
                  Successfully imported <strong style={{ color: '#6EE7B7' }}>{importResult.success}</strong> entries
                  {importResult.errors > 0 && <>, <strong style={{ color: '#F87171' }}>{importResult.errors}</strong> failed</>}
                </Typography>
                <Button variant="contained" onClick={() => { setActiveStep(0); setParsedData([]); setImportResult(null) }}>
                  Import More
                </Button>
              </Box>
            ) : null}
          </CardContent>
        </Card>
      )}
    </Box>
  )
}
