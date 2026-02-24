import { createTheme, alpha } from '@mui/material/styles'

declare module '@mui/material/styles' {
  interface Palette {
    wealth: {
      positive: string
      negative: string
      neutral: string
      cash: string
      investments: string
      realEstate: string
      other: string
    }
  }
  interface PaletteOptions {
    wealth?: {
      positive: string
      negative: string
      neutral: string
      cash: string
      investments: string
      realEstate: string
      other: string
    }
  }
}

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#6EE7B7',
      light: '#A7F3D0',
      dark: '#34D399',
      contrastText: '#0D1117',
    },
    secondary: {
      main: '#818CF8',
      light: '#A5B4FC',
      dark: '#6366F1',
    },
    background: {
      default: '#080C14',
      paper: '#0F1624',
    },
    error: {
      main: '#F87171',
    },
    warning: {
      main: '#FBBF24',
    },
    success: {
      main: '#34D399',
    },
    text: {
      primary: '#F0F4FF',
      secondary: '#8B9CC8',
    },
    divider: alpha('#818CF8', 0.12),
    wealth: {
      positive: '#34D399',
      negative: '#F87171',
      neutral: '#818CF8',
      cash: '#FBBF24',
      investments: '#6EE7B7',
      realEstate: '#A78BFA',
      other: '#60A5FA',
    },
  },
  typography: {
    fontFamily: '"DM Sans", system-ui, sans-serif',
    h1: {
      fontFamily: '"Syne", sans-serif',
      fontWeight: 800,
    },
    h2: {
      fontFamily: '"Syne", sans-serif',
      fontWeight: 700,
    },
    h3: {
      fontFamily: '"Syne", sans-serif',
      fontWeight: 700,
    },
    h4: {
      fontFamily: '"Syne", sans-serif',
      fontWeight: 600,
    },
    h5: {
      fontFamily: '"Syne", sans-serif',
      fontWeight: 600,
    },
    h6: {
      fontFamily: '"Syne", sans-serif',
      fontWeight: 600,
    },
    button: {
      fontFamily: '"Syne", sans-serif',
      fontWeight: 600,
      letterSpacing: '0.02em',
    },
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          fontFamily: '"DM Sans", system-ui, sans-serif',
          background: '#080C14',
          scrollbarWidth: 'thin',
          scrollbarColor: '#818CF8 #0F1624',
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#0F1624',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#818CF8',
            borderRadius: '3px',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: 'linear-gradient(135deg, #0F1624 0%, #141D2E 100%)',
          border: `1px solid ${alpha('#818CF8', 0.12)}`,
          backdropFilter: 'blur(12px)',
          boxShadow: `0 4px 24px ${alpha('#000', 0.4)}`,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          textTransform: 'none',
          fontWeight: 600,
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #6EE7B7 0%, #34D399 100%)',
          color: '#0D1117',
          '&:hover': {
            background: 'linear-gradient(135deg, #A7F3D0 0%, #6EE7B7 100%)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '& fieldset': {
              borderColor: alpha('#818CF8', 0.2),
            },
            '&:hover fieldset': {
              borderColor: alpha('#818CF8', 0.4),
            },
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          background: '#0F1624',
          border: `1px solid ${alpha('#818CF8', 0.1)}`,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: alpha('#818CF8', 0.08),
        },
        head: {
          color: '#8B9CC8',
          fontWeight: 600,
          textTransform: 'uppercase',
          fontSize: '0.7rem',
          letterSpacing: '0.08em',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: '#080C14',
          borderRight: `1px solid ${alpha('#818CF8', 0.1)}`,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: alpha('#0F1624', 0.9),
          backdropFilter: 'blur(12px)',
          borderBottom: `1px solid ${alpha('#818CF8', 0.1)}`,
          boxShadow: 'none',
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          backgroundColor: alpha('#818CF8', 0.1),
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontFamily: '"Syne", sans-serif',
          fontWeight: 600,
        },
      },
    },
  },
})
