import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Typography,
  IconButton,
  Avatar,
  Button,
  Menu,
  MenuItem,
} from '@mui/material'
import { NotificationsOutlined, HelpOutline, ExpandMore } from '@mui/icons-material'
import { useTheme } from '@mui/material/styles'
import { clearStoredTokens } from '../../api/auth'

const HEADER_HEIGHT = 64

export function Header() {
  const theme = useTheme()
  const navigate = useNavigate()
  const [userAnchor, setUserAnchor] = useState<null | HTMLElement>(null)

  const handleLogout = () => {
    setUserAnchor(null)
    clearStoredTokens()
    navigate('/login', { replace: true })
  }

  return (
    <Box
      component="header"
      sx={{
        height: HEADER_HEIGHT,
        minHeight: HEADER_HEIGHT,
        flexShrink: 0,
        bgcolor: 'background.paper',
        borderBottom: 1,
        borderColor: 'divider',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        px: 3,
        gap: 0.5,
      }}
    >
      <IconButton size="large" aria-label="Уведомления" color="inherit" sx={{ color: 'text.secondary' }}>
        <NotificationsOutlined />
      </IconButton>
      <Typography variant="body2" color="text.secondary" sx={{ mx: 0.5 }}>
        Уведомления
      </Typography>
      <IconButton size="large" aria-label="Помощь" color="inherit" sx={{ color: 'text.secondary' }}>
        <HelpOutline />
      </IconButton>
      <Typography variant="body2" color="text.secondary" sx={{ mx: 0.5 }}>
        Помощь
      </Typography>
      <Button
        onClick={(e) => setUserAnchor(e.currentTarget)}
        endIcon={<ExpandMore />}
        sx={{ color: 'text.primary', textTransform: 'none', ml: 1 }}
      >
        <Avatar
          sx={{
            width: 32,
            height: 32,
            mr: 1.5,
            bgcolor: theme.palette.primary.light,
            fontSize: 14,
          }}
        >
          Ад
        </Avatar>
        Администратор
      </Button>
      <Menu
        anchorEl={userAnchor}
        open={Boolean(userAnchor)}
        onClose={() => setUserAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem onClick={() => setUserAnchor(null)}>Профиль</MenuItem>
        <MenuItem onClick={handleLogout}>Выход</MenuItem>
      </Menu>
    </Box>
  )
}

export { HEADER_HEIGHT }
