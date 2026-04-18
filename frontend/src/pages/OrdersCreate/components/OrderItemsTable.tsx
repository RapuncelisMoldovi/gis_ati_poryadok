import {
  Box,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import type { CreateOrderItemRow } from '../types'

interface OrderItemsTableProps {
  items: CreateOrderItemRow[]
  onQtyChange: (id: string, qty: number) => void
  onCommentChange: (id: string, comment: string) => void
  onRemove: (id: string) => void
}

export function OrderItemsTable({ items, onQtyChange, onCommentChange, onRemove }: OrderItemsTableProps) {
  const cellSx = {
    py: 0.75,
    px: 1,
    fontSize: '0.8125rem',
  }

  return (
    <Box sx={{ bgcolor: 'background.paper', border: '1px solid #e6edf5', borderRadius: 2, overflow: 'hidden' }}>
      <Table size="small" stickyHeader sx={{ tableLayout: 'fixed', '& .MuiTableCell-root': cellSx }}>
        <TableHead>
          <TableRow sx={{ '& th': { bgcolor: '#f4f7fb', fontWeight: 600, borderBottom: '1px solid #e6edf5' } }}>
            <TableCell sx={{ width: '22%' }}>Наименование</TableCell>
            <TableCell sx={{ width: '14%', fontFamily: 'monospace' }}>Номенклатурный номер</TableCell>
            <TableCell sx={{ width: '8%' }}>Категория</TableCell>
            <TableCell sx={{ width: '10%' }} align="right">
              Количество
            </TableCell>
            <TableCell sx={{ width: '28%' }}>Комментарий</TableCell>
            <TableCell sx={{ width: '8%' }} align="center">
              Удалить
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6}>
                <Typography variant="body2" color="text.secondary">
                  Нет позиций. Добавьте имущество или подберите из остатков.
                </Typography>
              </TableCell>
            </TableRow>
          ) : (
            items.map((row, idx) => (
              <TableRow
                key={row.id}
                hover
                sx={{
                  bgcolor: idx % 2 ? '#fbfdff' : 'white',
                  '&:hover': { bgcolor: '#f2f6fc' },
                }}
              >
                <TableCell sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }} title={row.name}>
                  {row.name}
                </TableCell>
                <TableCell sx={{ fontFamily: 'monospace' }}>{row.nomenclature}</TableCell>
                <TableCell>{row.category}</TableCell>
                <TableCell align="right">
                  <TextField
                    size="small"
                    type="number"
                    inputProps={{ min: 1, step: 1, style: { textAlign: 'right', padding: '4px 8px', fontSize: '0.8125rem' } }}
                    sx={{ width: 72, '& .MuiOutlinedInput-root': { bgcolor: 'white' } }}
                    value={row.qty}
                    onChange={(e) => {
                      const n = Number(e.target.value)
                      onQtyChange(row.id, Number.isFinite(n) && n > 0 ? Math.floor(n) : 1)
                    }}
                  />
                </TableCell>
                <TableCell sx={{ p: 0.5 }}>
                  <TextField
                    size="small"
                    fullWidth
                    placeholder="—"
                    value={row.comment}
                    onChange={(e) => onCommentChange(row.id, e.target.value)}
                    sx={{ '& .MuiOutlinedInput-root': { fontSize: '0.8125rem', bgcolor: 'white' } }}
                  />
                </TableCell>
                <TableCell align="center">
                  <IconButton size="small" aria-label="Удалить" onClick={() => onRemove(row.id)} color="error">
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </Box>
  )
}
