import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider, CssBaseline, CircularProgress, Box } from '@mui/material'
import { theme } from './lib/theme'
import { AuthProvider, useAuth } from './context/AuthContext'
import { AuthPage } from './components/auth/AuthPage'
import { Layout } from './components/layout/Layout'
import { DashboardPage } from './components/pages/DashboardPage'
import { WealthPage } from './components/pages/WealthPage'
import { EtfPage } from './components/pages/EtfPage'
import { TransactionsPage } from './components/pages/TransactionsPage'
import { GoalsPage } from './components/pages/GoalsPage'
import { CalculatorPage } from './components/pages/CalculatorPage'
import { ImportPage } from './components/pages/ImportPage'
import { ProfilePage } from './components/pages/ProfilePage'

const ProtectedApp: React.FC = () => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <Box sx={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: '#080C14',
      }}>
        <CircularProgress sx={{ color: '#6EE7B7' }} />
      </Box>
    )
  }

  if (!user) return <AuthPage />

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/wealth" element={<WealthPage />} />
        <Route path="/etfs" element={<EtfPage />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/goals" element={<GoalsPage />} />
        <Route path="/calculator" element={<CalculatorPage />} />
        <Route path="/import" element={<ImportPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  )
}

export const App: React.FC = () => (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <AuthProvider>
      <BrowserRouter>
        <ProtectedApp />
      </BrowserRouter>
    </AuthProvider>
  </ThemeProvider>
)
