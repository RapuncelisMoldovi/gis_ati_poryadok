import { Typography, Box } from '@mui/material'

export function OrgUnit() {
  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 600, color: 'primary.dark' }}>
        Оргподразделения
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Раздел в разработке
      </Typography>
    </Box>
  )
}
