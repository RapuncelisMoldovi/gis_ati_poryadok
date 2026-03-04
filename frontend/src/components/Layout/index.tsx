import { Outlet } from 'react-router-dom'
import { Box } from '@mui/material'
import { Header, HEADER_HEIGHT } from './Header'
import { Sidebar } from './Sidebar'

/**
 * Общий layout приложения: Sidebar + (Header + Content).
 * Маршруты не меняются.
 */
export function Layout() {
  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        bgcolor: 'background.default',
      }}
    >
      <Sidebar />
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Header />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minHeight: `calc(100vh - ${HEADER_HEIGHT}px)`,
            overflow: 'auto',
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}
