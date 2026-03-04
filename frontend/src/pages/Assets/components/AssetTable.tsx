import { useMemo, useState, useCallback } from 'react'
import { Box, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'
import type { AssetGroup } from '../types'
import { DRAWER_THRESHOLD } from '../types'
import { AssetRow } from './AssetRow'
import { Pagination } from './Pagination'

export interface AssetTableProps {
  rows: AssetGroup[]
  onOpenDrawer?: (row: AssetGroup) => void
  expandedId?: string | null
  onExpandedChange?: (rowId: string | null) => void
  page?: number
  onPageChange?: (page: number) => void
  highlightUnitId?: string | null
  searchHighlightQuery?: string
  emptyState?: boolean
}

const PAGE_SIZE = 10

export function AssetTable({
  rows,
  onOpenDrawer,
  expandedId: controlledExpandedId,
  onExpandedChange,
  page: controlledPage,
  onPageChange,
  highlightUnitId,
  searchHighlightQuery,
  emptyState = false,
}: AssetTableProps) {
  const [internalExpandedId, setInternalExpandedId] = useState<string | null>(null)
  const [internalPage, setInternalPage] = useState(1)

  const expandedId = controlledExpandedId !== undefined ? controlledExpandedId : internalExpandedId
  const setExpandedId = useCallback(
    (nextId: string | null) => {
      if (onExpandedChange) onExpandedChange(nextId)
      else setInternalExpandedId(nextId)
    },
    [onExpandedChange]
  )
  const page = controlledPage !== undefined ? controlledPage : internalPage
  const setPage = onPageChange ?? setInternalPage

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const paginatedRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return rows.slice(start, start + PAGE_SIZE)
  }, [rows, page])

  const from = (page - 1) * PAGE_SIZE + 1
  const to = Math.min(page * PAGE_SIZE, rows.length)

  const handleToggle = useCallback(
    (row: AssetGroup) => {
      if (row.quantity >= DRAWER_THRESHOLD && onOpenDrawer) {
        onOpenDrawer(row)
        return
      }
      setExpandedId(expandedId === row.id ? null : row.id)
    },
    [expandedId, onOpenDrawer, setExpandedId]
  )

  if (emptyState) {
    return (
      <Box
        sx={{
          bgcolor: 'background.paper',
          borderRadius: 2,
          boxShadow: 2,
          border: 1,
          borderColor: 'divider',
          p: 6,
          textAlign: 'center',
        }}
      >
        <Typography color="text.secondary">По запросу ничего не найдено</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Измените параметры поиска или фильтры
        </Typography>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        borderRadius: 2,
        boxShadow: 2,
        border: 1,
        borderColor: 'divider',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: 40 }} />
              <TableCell>Подразделение</TableCell>
              <TableCell>Наименование</TableCell>
              <TableCell>Номенклатурный номер</TableCell>
              <TableCell>Категория</TableCell>
              <TableCell>Количество</TableCell>
              <TableCell>Индикатор риска</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedRows.map((row) => (
              <AssetRow
                key={row.id}
                row={row}
                isExpanded={expandedId === row.id}
                onToggle={() => handleToggle(row)}
                isOnlyExpanded={expandedId === row.id}
                searchHighlightQuery={searchHighlightQuery}
                highlightUnitId={highlightUnitId}
              />
            ))}
          </TableBody>
        </Table>
      </Box>
      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        totalItems={rows.length}
        pageSize={PAGE_SIZE}
        from={rows.length === 0 ? 0 : from}
        to={to}
      />
    </Box>
  )
}
