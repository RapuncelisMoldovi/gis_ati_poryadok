import { Link as RouterLink } from 'react-router-dom'
import { Box, Button, Container, Typography } from '@mui/material'

/**
 * Заглушка маршрута «Забыли пароль?» — замените экраном восстановления доступа при появлении API.
 */
export function ForgotPassword() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#F3F4F6',
        px: 2,
        fontFamily: '"Inter", "Roboto", sans-serif',
      }}
    >
      <Container maxWidth="sm">
        <Typography variant="h6" sx={{ color: '#374151', mb: 2, textAlign: 'center' }}>
          Восстановление пароля
        </Typography>
        <Typography variant="body2" sx={{ color: '#6B7280', mb: 3, textAlign: 'center' }}>
          Раздел в разработке. Обратитесь к администратору системы.
        </Typography>
        <Box sx={{ textAlign: 'center' }}>
          <Button component={RouterLink} to="/login" variant="contained" sx={{ bgcolor: '#00AEEF', textTransform: 'none' }}>
            На страницу входа
          </Button>
        </Box>
      </Container>
    </Box>
  )
}
