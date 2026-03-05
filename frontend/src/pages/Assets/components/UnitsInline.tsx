import { memo } from 'react'
import { Box, LinearProgress, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material'
import type { AssetUnit } from '../types'

function getColor(p: number): 'primary' | 'warning' | 'error' {
  if (p > 60) return 'primary'
  if (p >= 30) return 'warning'
  return 'error'
}

export interface UnitsInlineProps {
  units: AssetUnit[]
  subdivisionDisplay: string
}

export const UnitsInline = memo(function UnitsInline({ units, subdivisionDisplay }: UnitsInlineProps) {
  return (
    <Box sx={{ width: '100%', maxHeight: 320, overflow: 'auto', bgcolor: 'action.hover' }}>
      <Table size="small" stickyHeader sx={{ width: '100%' }}>
        <TableHead>
          <TableRow>
            <TableCell>Заводской №</TableCell>
            <TableCell>Дата выпуска</TableCell>
            <TableCell sx={{ minWidth: 120 }}>Ресурс</TableCell>
            <TableCell>Подразделение</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {units.map((u) => (
            <TableRow key={u.id} hover>
              <TableCell sx={{ fontFamily: 'monospace' }}>{u.serialNumber}</TableCell>
              <TableCell>{u.manufactureDate}</TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LinearProgress
                    variant="determinate"
                    value={u.resourcePercent}
                    color={getColor(u.resourcePercent)}
                    sx={{ flex: 1, height: 6, borderRadius: 1 }}
                  />
                  <span>{u.resourcePercent}%</span>
                </Box>
              </TableCell>
              <TableCell>{subdivisionDisplay}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  )
})
