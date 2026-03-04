import { useEffect, useRef } from 'react'
import { Box, LinearProgress, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material'
import type { AssetUnit } from '../types'
import { ASSET_UNIT_STATUS_LABELS } from '../types'
import { alpha } from '@mui/material/styles'
import { highlightMatch } from '../searchLogic'

export interface AssetDetailsProps {
  units: AssetUnit[]
  highlightUnitId?: string | null
  searchHighlightQuery?: string
}

function getResourceColor(percent: number): 'primary' | 'warning' | 'error' {
  if (percent > 60) return 'primary'
  if (percent >= 30) return 'warning'
  return 'error'
}

export function AssetDetails({ units, highlightUnitId, searchHighlightQuery }: AssetDetailsProps) {
  const highlightedRowRef = useRef<HTMLTableRowElement>(null)

  useEffect(() => {
    if (highlightUnitId && highlightedRowRef.current) {
      highlightedRowRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [highlightUnitId])

  const highlight = (text: string) =>
    searchHighlightQuery ? highlightMatch(text, searchHighlightQuery) : text

  return (
    <Box
      sx={{
        bgcolor: (t) => alpha(t.palette.primary.main, 0.08),
        borderTop: 1,
        borderColor: 'divider',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ maxHeight: 400, overflow: 'auto' }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell>Заводской номер</TableCell>
              <TableCell>Дата выпуска</TableCell>
              <TableCell sx={{ minWidth: 140 }}>Остаточный ресурс</TableCell>
              <TableCell>Статус</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {units.map((u) => {
              const isHighlighted = highlightUnitId === u.id
              return (
                <TableRow
                  key={u.id}
                  ref={isHighlighted ? highlightedRowRef : undefined}
                  hover
                  sx={{
                    '&:hover': { bgcolor: 'background.paper' },
                    ...(isHighlighted && {
                      bgcolor: (t) => alpha(t.palette.primary.main, 0.2),
                    }),
                  }}
                >
                  <TableCell sx={{ fontFamily: 'monospace' }}>{highlight(u.serialNumber)}</TableCell>
                  <TableCell>{u.manufactureDate}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={Math.max(0, Math.min(100, u.resourcePercent))}
                        color={getResourceColor(u.resourcePercent)}
                        sx={{ flex: 1, minWidth: 80, height: 8, borderRadius: 1 }}
                      />
                      <Box component="span" sx={{ width: 32, textAlign: 'right' }}>{u.resourcePercent}%</Box>
                    </Box>
                  </TableCell>
                  <TableCell>{ASSET_UNIT_STATUS_LABELS[u.status]}</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Box>
    </Box>
  )
}
