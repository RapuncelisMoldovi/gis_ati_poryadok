import { Box, Button, Typography } from '@mui/material'

export interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  totalItems: number
  pageSize: number
  from: number
  to: number
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  from,
  to,
  totalItems,
}: PaginationProps) {
  const canPrev = page > 1
  const canNext = page < totalPages

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderTop: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        px: 2,
        py: 1.5,
        borderRadius: '0 0 12px 12px',
      }}
    >
      <Typography variant="body2" color="text.secondary">
        Показано <Box component="span" fontWeight={600}>{from}</Box>–<Box component="span" fontWeight={600}>{to}</Box> из{' '}
        <Box component="span" fontWeight={600}>{totalItems}</Box>
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Button
          size="small"
          onClick={() => onPageChange(page - 1)}
          disabled={!canPrev}
          sx={{ textTransform: 'none' }}
        >
          Назад
        </Button>
        <Typography variant="body2" color="text.secondary">
          Страница {page} из {totalPages}
        </Typography>
        <Button
          size="small"
          onClick={() => onPageChange(page + 1)}
          disabled={!canNext}
          sx={{ textTransform: 'none' }}
        >
          Вперёд
        </Button>
      </Box>
    </Box>
  )
}
