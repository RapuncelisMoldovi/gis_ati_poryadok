import { Typography, Box } from '@mui/material'

export function ReportRequest() {
  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 600, color: 'primary.dark' }}>
        Отчет-заявка
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Раздел в разработке
      </Typography>
    </Box>
  )
}
