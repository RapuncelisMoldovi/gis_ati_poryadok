import { Box, Button, Chip, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import type { WarehouseItem } from '../types'

interface WarehouseTableProps {
  items: WarehouseItem[]
}

export function WarehouseTable({ items }: WarehouseTableProps) {
  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
        <Typography variant="subtitle1" fontWeight={600}>
          Склады подразделения
        </Typography>
        <Button variant="contained" size="small" startIcon={<AddIcon />}>
          Добавить склад
        </Button>
      </Box>
      <Box sx={{ border: '1px solid #e6edf5', borderRadius: 2, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Название</TableCell>
              <TableCell>Код</TableCell>
              <TableCell>Тип склада</TableCell>
              <TableCell>Статус</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((warehouse) => (
              <TableRow key={warehouse.id} hover>
                <TableCell>{warehouse.name}</TableCell>
                <TableCell sx={{ fontFamily: 'monospace' }}>{warehouse.code}</TableCell>
                <TableCell>{warehouse.type}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={warehouse.status}
                    color={warehouse.status === 'Онлайн' ? 'success' : 'default'}
                    variant={warehouse.status === 'Онлайн' ? 'filled' : 'outlined'}
                  />
                </TableCell>
              </TableRow>
            ))}
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                  Склады не найдены
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Box>
    </Box>
  )
}
