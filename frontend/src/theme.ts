import { createTheme, alpha, type ThemeOptions } from '@mui/material/styles'

/**
 * ГИС АТИ-ПОРЯДОК — цветовая схема по ТЗ.
 * Стиль: современный гражданский авиационный.
 * Primary: #4DA6FF, Dark Blue: #1E5CB3, Light: #F4F9FF.
 * Orange: #FFA940, Red: #FF4D4F, Gray: #BFBFBF.
 */
const palette = {
  primary: {
    main: '#4DA6FF',
    dark: '#1E5CB3',
    light: '#93C5FD',
  },
  background: {
    default: '#F4F9FF',
    paper: '#FFFFFF',
    sidebar: '#F1F5F9',
  },
  status: {
    inUse: '#4DA6FF',
    inRepair: '#FFA940',
    expiring: '#FF4D4F',
    writtenOff: '#BFBFBF',
  },
} as const

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: palette.primary.main,
      dark: palette.primary.dark,
      light: palette.primary.light,
    },
    background: {
      default: palette.background.default,
      paper: palette.background.paper,
    },
    warning: { main: palette.status.inRepair },
    error: { main: palette.status.expiring },
    text: {
      primary: '#1E293B',
      secondary: '#64748B',
    },
  },
  shape: {
    borderRadius: 12,
  },
  spacing: 8,
  shadows: [
    'none',
    '0px 1px 3px rgba(77, 166, 255, 0.06)',
    '0px 2px 8px rgba(77, 166, 255, 0.08)',
    '0px 4px 12px rgba(77, 166, 255, 0.08)',
    '0px 8px 24px rgba(77, 166, 255, 0.1)',
    ...Array(20).fill('0px 8px 24px rgba(0,0,0,0.08)'),
  ] as ThemeOptions['shadows'],
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 600, color: palette.primary.dark },
    h5: { fontWeight: 600, color: palette.primary.dark },
    h6: { fontWeight: 600, color: palette.primary.dark },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        /* Иначе при открытии Dialog body { overflow: hidden } убирает скроллбар и контент «прыгает». */
        html: {
          scrollbarGutter: 'stable',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          boxShadow: '0px 2px 8px rgba(77, 166, 255, 0.2)',
          '&:hover': { boxShadow: '0px 4px 12px rgba(77, 166, 255, 0.3)' },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0px 2px 8px rgba(77, 166, 255, 0.08)',
          '&:hover': { boxShadow: '0px 4px 12px rgba(77, 166, 255, 0.1)' },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundImage: 'none',
          boxShadow: '0px 2px 8px rgba(77, 166, 255, 0.08)',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${alpha(palette.primary.main, 0.12)}`,
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: alpha(palette.primary.main, 0.06),
        },
      },
    },
  },
})

export { palette }
