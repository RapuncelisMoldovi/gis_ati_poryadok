import { Typography, Box } from '@mui/material'

export function Departments() {
  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 600, color: 'primary.dark' }}>
        Подразделения
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Раздел в разработке
      </Typography>
    </Box>
  )
}
