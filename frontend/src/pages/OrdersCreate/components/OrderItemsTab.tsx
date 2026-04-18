import { Box, Button, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import type { CreateOrderItemRow } from '../types'
import { OrderItemsTable } from './OrderItemsTable'

interface OrderItemsTabProps {
  items: CreateOrderItemRow[]
  onQtyChange: (id: string, qty: number) => void
  onCommentChange: (id: string, comment: string) => void
  onRemove: (id: string) => void
  onAddRow: () => void
  onPickFromStock: () => void
}

export function OrderItemsTab({
  items,
  onQtyChange,
  onCommentChange,
  onRemove,
  onAddRow,
  onPickFromStock,
}: OrderItemsTabProps) {
  const totalQty = items.reduce((s, r) => s + r.qty, 0)

  return (
    <Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
        <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={onAddRow}>
          Добавить имущество
        </Button>
        <Button variant="outlined" size="small" startIcon={<Inventory2OutlinedIcon />} onClick={onPickFromStock}>
          Подбор из остатков
        </Button>
      </Box>

      <OrderItemsTable items={items} onQtyChange={onQtyChange} onCommentChange={onCommentChange} onRemove={onRemove} />

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mt: 2, px: 0.5 }}>
        <Typography variant="body2" color="text.secondary">
          Итого позиций: <strong style={{ color: 'inherit' }}>{items.length}</strong>
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Общее количество: <strong style={{ color: 'inherit' }}>{totalQty}</strong>
        </Typography>
      </Box>
    </Box>
  )
}
