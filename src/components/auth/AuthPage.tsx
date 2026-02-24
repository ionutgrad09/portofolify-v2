import React, { useState } from 'react'
import {
  Box, Card, CardContent, TextField, Button, Typography, Divider,
  Alert, CircularProgress, Tab, Tabs, InputAdornment, IconButton,
} from '@mui/material'
import {
  Email, Lock, Visibility, VisibilityOff, Google, TrendingUp,
} from '@mui/icons-material'
import { alpha } from '@mui/material/styles'
import { useAuth } from '../../context/AuthContext'

export const AuthPage: React.FC = () => {
  const { signIn, signUp, signInWithGoogle } = useAuth()
  const [tab, setTab] = useState(0)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    const { error } = tab === 0
      ? await signIn(email, password)
      : await signUp(email, password)
    if (error) setMessage({ type: 'error', text: error.message })
    else if (tab === 1) setMessage({ type: 'success', text: 'Check your email to confirm your account.' })
    setLoading(false)
  }

  const handleGoogle = async () => {
    setLoading(true)
    const { error } = await signInWithGoogle()
    if (error) setMessage({ type: 'error', text: error.message })
    setLoading(false)
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'radial-gradient(ellipse at 20% 50%, rgba(110,231,183,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(129,140,248,0.06) 0%, transparent 60%), #080C14',
        p: 2,
      }}
    >
      {/* Decorative grid */}
      <Box sx={{
        position: 'fixed', inset: 0, opacity: 0.03, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(rgba(110,231,183,1) 1px, transparent 1px), linear-gradient(90deg, rgba(110,231,183,1) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />

      <Box sx={{ width: '100%', maxWidth: 440 }}>
        {/* Logo */}
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Box sx={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 64, height: 64, borderRadius: 3,
            background: 'linear-gradient(135deg, #6EE7B7 0%, #34D399 100%)',
            mb: 2,
          }}>
            <TrendingUp sx={{ fontSize: 32, color: '#0D1117' }} />
          </Box>
          <Typography variant="h4" sx={{ color: 'text.primary', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Wealthify
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Your personal finance dashboard
          </Typography>
        </Box>

        <Card>
          <CardContent sx={{ p: 4 }}>
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              sx={{ mb: 3, '& .MuiTabs-indicator': { background: 'linear-gradient(90deg, #6EE7B7, #34D399)' } }}
              variant="fullWidth"
            >
              <Tab label="Sign In" />
              <Tab label="Sign Up" />
            </Tabs>

            {message && (
              <Alert severity={message.type} sx={{ mb: 2, borderRadius: 2 }}>
                {message.text}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email sx={{ color: 'text.secondary', fontSize: 18 }} />
                    </InputAdornment>
                  ),
                }}
              />
              <TextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: 'text.secondary', fontSize: 18 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                        {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                type="submit"
                variant="contained"
                fullWidth
                disabled={loading}
                size="large"
                sx={{ mt: 1, py: 1.5 }}
              >
                {loading ? <CircularProgress size={22} sx={{ color: '#0D1117' }} /> : (tab === 0 ? 'Sign In' : 'Create Account')}
              </Button>
            </Box>

            <Divider sx={{ my: 3 }}>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>OR</Typography>
            </Divider>

            <Button
              onClick={handleGoogle}
              variant="outlined"
              fullWidth
              startIcon={<Google />}
              disabled={loading}
              sx={{
                borderColor: alpha('#818CF8', 0.3),
                color: 'text.primary',
                '&:hover': { borderColor: alpha('#818CF8', 0.6), background: alpha('#818CF8', 0.05) },
              }}
            >
              Continue with Google
            </Button>
          </CardContent>
        </Card>
      </Box>
    </Box>
  )
}
