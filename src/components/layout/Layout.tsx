import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Typography, Avatar, Divider, IconButton, AppBar, Toolbar, useMediaQuery,
  Tooltip, Badge,
} from '@mui/material'
import {
  Dashboard, TrendingUp, AccountBalance, CompareArrows, Flag, Calculate,
  Menu, ChevronLeft, Logout, CloudUpload, Notifications, Settings, AutoGraph,
  ManageAccounts,
} from '@mui/icons-material'
import { alpha, useTheme } from '@mui/material/styles'
import { useAuth } from '../../context/AuthContext'

const DRAWER_WIDTH = 260
const COLLAPSED_WIDTH = 72

const navItems: Array<{ path: string; label: string; icon: React.ElementType; dividerBefore?: boolean }> = [
  { path: '/dashboard', label: 'Dashboard', icon: Dashboard },
  { path: '/wealth', label: 'Wealth Tracker', icon: AutoGraph },
  { path: '/etfs', label: 'ETF Portfolio', icon: TrendingUp },
  { path: '/transactions', label: 'Transactions', icon: CompareArrows },
  { path: '/goals', label: 'Goals', icon: Flag },
  { path: '/calculator', label: 'Compound Interest', icon: Calculate },
  { path: '/import', label: 'Import Data', icon: CloudUpload },
  { path: '/profile', label: 'Profile & Settings', icon: ManageAccounts, dividerBefore: true },
]

interface LayoutProps {
  children: React.ReactNode
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const drawerWidth = collapsed && !isMobile ? COLLAPSED_WIDTH : DRAWER_WIDTH

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Brand */}
      <Box sx={{
        p: collapsed ? 1.5 : 2.5, display: 'flex', alignItems: 'center',
        gap: 1.5, minHeight: 72,
      }}>
        <Box sx={{
          minWidth: 40, height: 40, borderRadius: 2,
          background: 'linear-gradient(135deg, #6EE7B7 0%, #34D399 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <TrendingUp sx={{ color: '#0D1117', fontSize: 20 }} />
        </Box>
        {!collapsed && (
          <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: '-0.02em', color: 'text.primary' }}>
            Wealthify
          </Typography>
        )}
      </Box>

      <Divider />

      {/* Nav items */}
      <List sx={{ flex: 1, py: 2, px: 1 }}>
        {navItems.map(({ path, label, icon: Icon, dividerBefore }) => {
          const active = location.pathname === path
          return (
            <React.Fragment key={path}>
              {dividerBefore && <Divider sx={{ my: 1 }} />}
              <ListItem disablePadding sx={{ mb: 0.5 }}>
                <Tooltip title={collapsed ? label : ''} placement="right">
                  <ListItemButton
                    onClick={() => { navigate(path); if (isMobile) setMobileOpen(false) }}
                    sx={{
                      borderRadius: 2, px: collapsed ? 1.5 : 2, py: 1.2,
                      background: active ? alpha('#6EE7B7', 0.1) : 'transparent',
                      border: active ? `1px solid ${alpha('#6EE7B7', 0.2)}` : '1px solid transparent',
                      '&:hover': { background: alpha('#818CF8', 0.08) },
                      justifyContent: collapsed ? 'center' : 'flex-start',
                    }}
                  >
                    <ListItemIcon sx={{
                      minWidth: collapsed ? 0 : 40, color: active ? '#6EE7B7' : 'text.secondary',
                    }}>
                      <Icon fontSize="small" />
                    </ListItemIcon>
                    {!collapsed && (
                      <ListItemText
                        primary={label}
                        primaryTypographyProps={{
                          fontSize: '0.875rem', fontWeight: active ? 600 : 400,
                          color: active ? '#6EE7B7' : 'text.secondary',
                        }}
                      />
                    )}
                  </ListItemButton>
                </Tooltip>
              </ListItem>
            </React.Fragment>
          )
        })}
      </List>

      <Divider />

      {/* User section */}
      <Box sx={{ p: 2 }}>
        <Box
          onClick={() => { navigate('/profile'); if (isMobile) setMobileOpen(false) }}
          sx={{
            display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5,
            cursor: 'pointer', borderRadius: 2, p: 1, mx: -1,
            '&:hover': { bgcolor: alpha('#818CF8', 0.08) },
            transition: 'background 0.15s',
          }}
        >
          <Avatar sx={{
            width: 36, height: 36, bgcolor: alpha('#6EE7B7', 0.2),
            color: '#6EE7B7', fontSize: 14, fontWeight: 700, flexShrink: 0,
          }}>
            {user?.email?.charAt(0).toUpperCase()}
          </Avatar>
          {!collapsed && (
            <Box sx={{ overflow: 'hidden', flex: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                {user?.email?.split('@')[0]}
              </Typography>
              <Typography variant="caption" sx={{ color: '#818CF8', fontSize: '0.68rem' }}>
                Profile & Settings
              </Typography>
            </Box>
          )}
        </Box>
        {!collapsed && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Settings">
              <IconButton size="small" sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}>
                <Settings fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Sign out">
              <IconButton onClick={signOut} size="small" sx={{ color: 'text.secondary', '&:hover': { color: '#F87171' } }}>
                <Logout fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        )}
      </Box>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Desktop sidebar */}
      {!isMobile && (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            transition: 'width 0.2s ease',
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
              transition: 'width 0.2s ease',
              overflow: 'hidden',
            },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      {/* Mobile drawer */}
      {isMobile && (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
        >
          {drawerContent}
        </Drawer>
      )}

      {/* Main content */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top bar */}
        <AppBar position="sticky">
          <Toolbar sx={{ gap: 1 }}>
            {isMobile ? (
              <IconButton onClick={() => setMobileOpen(true)} edge="start">
                <Menu />
              </IconButton>
            ) : (
              <IconButton onClick={() => setCollapsed(!collapsed)} edge="start">
                {collapsed ? <Menu /> : <ChevronLeft />}
              </IconButton>
            )}
            <Box sx={{ flex: 1 }} />
            <Tooltip title="Notifications">
              <IconButton size="small">
                <Badge badgeContent={0} color="error">
                  <Notifications fontSize="small" />
                </Badge>
              </IconButton>
            </Tooltip>
            <Tooltip title="Sign out">
              <IconButton onClick={signOut} size="small" sx={{ ml: 1 }}>
                <Logout fontSize="small" />
              </IconButton>
            </Tooltip>
          </Toolbar>
        </AppBar>

        {/* Page content */}
        <Box
          component="main"
          sx={{
            flex: 1, p: { xs: 2, sm: 3, md: 4 },
            background: 'radial-gradient(ellipse at 10% 10%, rgba(110,231,183,0.03) 0%, transparent 50%), radial-gradient(ellipse at 90% 90%, rgba(129,140,248,0.03) 0%, transparent 50%), #080C14',
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  )
}
