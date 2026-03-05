import { memo, useState, Fragment } from 'react'
import {
  Box,
  Checkbox,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableSortLabel,
} from '@mui/material'
import type { NomenclatureRow } from '../types'
import { INLINE_UNITS_THRESHOLD, getCategoryLabel, getCategoryShortLabel } from '../types'
import { getSubdivisionDisplay } from '../mockData'
import { UnitsInline } from './UnitsInline'
import { UnitsDrawer } from './UnitsDrawer'
import { TablePagination } from '@mui/material'

export interface NomenclatureTableProps {
  rows: NomenclatureRow[]
  totalCount: number
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  sortField: string
  sortOrder: 'asc' | 'desc'
  onSort: (field: string) => void
  expandedRowId: string | null
  onExpand: (id: string | null) => void
  selectedIds: Set<string>
  onToggleSelect: (id: string) => void
  searchHighlight?: string
}

function highlightText(text: string, q: string): React.ReactNode {
  if (!q?.trim()) return text
  const lower = text.toLowerCase()
  const i = lower.indexOf(q.trim().toLowerCase())
  if (i === -1) return text
  return (
    <>
      {text.slice(0, i)}
      <mark style={{ backgroundColor: 'rgba(77,166,255,0.3)', padding: '0 1px', borderRadius: 2 }}>
        {text.slice(i, i + q.length)}
      </mark>
      {text.slice(i + q.length)}
    </>
  )
}

export const NomenclatureTable = memo(function NomenclatureTable({
  rows,
  totalCount,
  page,
  pageSize,
  onPageChange,
  sortField,
  sortOrder,
  onSort,
  expandedRowId,
  onExpand,
  selectedIds,
  onToggleSelect,
  searchHighlight,
}: NomenclatureTableProps) {
  const [drawerRow, setDrawerRow] = useState<NomenclatureRow | null>(null)

  const handleExpand = (row: NomenclatureRow) => {
    if (expandedRowId === row.id) {
      onExpand(null)
      return
    }
    if (row.units.length > INLINE_UNITS_THRESHOLD) {
      setDrawerRow(row)
    } else {
      onExpand(row.id)
    }
  }

  const h = (text: string) => (searchHighlight ? highlightText(text, searchHighlight) : text)

  return (
    <>
      <Box sx={{ overflow: 'auto' }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={selectedIds.size > 0 && selectedIds.size < rows.length}
                  checked={rows.length > 0 && rows.every((r) => selectedIds.has(r.id))}
                  onChange={(_, checked) => rows.forEach((r) => { if (selectedIds.has(r.id) !== checked) onToggleSelect(r.id) })}
                />
              </TableCell>
              <TableCell />
              <TableCell sortDirection={sortField === 'name' ? sortOrder : false}>
                <TableSortLabel active={sortField === 'name'} direction={sortField === 'name' ? sortOrder : 'asc'} onClick={() => onSort('name')}>
                  Наименование
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'nomenclatureCode' ? sortOrder : false}>
                <TableSortLabel active={sortField === 'nomenclatureCode'} direction={sortField === 'nomenclatureCode' ? sortOrder : 'asc'} onClick={() => onSort('nomenclatureCode')}>
                  Номенклатурный №
                </TableSortLabel>
              </TableCell>
              <TableCell>Категория</TableCell>
              <TableCell align="right" sortDirection={sortField === 'quantity' ? sortOrder : false}>
                <TableSortLabel active={sortField === 'quantity'} direction={sortField === 'quantity' ? sortOrder : 'asc'} onClick={() => onSort('quantity')}>
                  Количество
                </TableSortLabel>
              </TableCell>
              <TableCell align="right">&lt;30%</TableCell>
              <TableCell align="right">Средний ресурс</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => {
              const isExpanded = expandedRowId === row.id
              return (
                <Fragment key={row.id}>
                  <TableRow
                    key={row.id}
                    hover
                    sx={{ cursor: 'pointer', bgcolor: isExpanded ? 'action.selected' : undefined }}
                    onClick={() => handleExpand(row)}
                  >
                    <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                      <Checkbox checked={selectedIds.has(row.id)} onChange={() => onToggleSelect(row.id)} />
                    </TableCell>
                    <TableCell sx={{ width: 40 }}>
                      <Box component="span" sx={{ display: 'inline-flex', transform: isExpanded ? 'rotate(90deg)' : 'none', transition: 'transform 200ms' }}>
                        ▶
                      </Box>
                    </TableCell>
                    <TableCell>{h(row.name)}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace' }}>{h(row.nomenclatureCode)}</TableCell>
                    <TableCell title={getCategoryLabel(row.category)}>{getCategoryShortLabel(row.category)}</TableCell>
                    <TableCell align="right">{row.quantity}</TableCell>
                    <TableCell align="right">{row.under30Count}</TableCell>
                    <TableCell align="right">{row.avgResource}%</TableCell>
                  </TableRow>
                  {isExpanded && row.units.length <= INLINE_UNITS_THRESHOLD && (
                    <TableRow>
                      <TableCell colSpan={8} sx={{ p: 0, verticalAlign: 'top', width: '100%' }}>
                        <UnitsInline units={row.units} subdivisionDisplay={getSubdivisionDisplay(row.subdivisionId)} />
                      </TableCell>
                    </TableRow>
                  )}
                </Fragment>
              )
            })}
          </TableBody>
        </Table>
      </Box>
      <TablePagination
        component="div"
        count={totalCount}
        page={page - 1}
        onPageChange={(_, p) => onPageChange(p + 1)}
        rowsPerPage={pageSize}
        rowsPerPageOptions={[20]}
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} из ${count}`}
      />
      <UnitsDrawer
        open={Boolean(drawerRow)}
        onClose={() => setDrawerRow(null)}
        title={drawerRow ? `${drawerRow.name} (${drawerRow.units.length})` : ''}
        units={drawerRow?.units ?? []}
        subdivisionDisplay={drawerRow ? getSubdivisionDisplay(drawerRow.subdivisionId) : ''}
      />
    </>
  )
})
