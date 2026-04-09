import { Fragment, useMemo, useState } from 'react'
import {
  Box,
  Chip,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableSortLabel,
  TablePagination,
  TableRow,
  Typography,
} from '@mui/material'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DoneOutlinedIcon from '@mui/icons-material/DoneOutlined'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import MoreVertIcon from '@mui/icons-material/MoreVert'
import type { SxProps, Theme } from '@mui/material/styles'
import type { OperationRecord, OperationStatus, OperationType } from '../types'
import { OPERATION_STATUS_LABELS, OPERATION_TYPE_LABELS } from '../mockData'

/** Пастельный фон + приглушённый цвет текста (без ярких стандартных палитр MUI). */
const TYPE_CHIP_SX: Record<OperationType, SxProps<Theme>> = {
  transfer: { bgcolor: '#dbeafe', color: '#1e4976', fontWeight: 500 },
  receive: { bgcolor: '#d1f4e8', color: '#1b5e3a', fontWeight: 500 },
  writeoff: { bgcolor: '#fde2e4', color: '#8f2f3a', fontWeight: 500 },
  install: { bgcolor: '#ede7f6', color: '#4a3f6b', fontWeight: 500 },
  withdraw: { bgcolor: '#ffe8cc', color: '#7a4a1c', fontWeight: 500 },
  category_change: { bgcolor: '#e8eaed', color: '#4a5059', fontWeight: 500 },
}

const STATUS_CHIP_SX: Record<OperationStatus, SxProps<Theme>> = {
  draft: { bgcolor: '#eef1f4', color: '#4b5568', fontWeight: 500 },
  on_approval: { bgcolor: '#fff1d6', color: '#7a4f12', fontWeight: 500 },
  ready: { bgcolor: '#d4ebfa', color: '#15608c', fontWeight: 500 },
  conducted: { bgcolor: '#d8f3dc', color: '#206b3c', fontWeight: 500 },
  cancelled: { bgcolor: '#fce4e6', color: '#8a3540', fontWeight: 500 },
}

const chipLabelSx = {
  '& .MuiChip-label': {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    px: 0.75,
  },
} as const

interface OperationsTableProps {
  rows: OperationRecord[]
}

type SortField =
  | 'type'
  | 'sender'
  | 'receiver'
  | 'document'
  | 'status'
  | 'author'
  | 'createdAt'
  | 'conductedAt'

export function OperationsTable({ rows }: OperationsTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(20)
  const [sortField, setSortField] = useState<SortField>('createdAt')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null)
  const [selectedActionId, setSelectedActionId] = useState<string | null>(null)
  const [drawerRow, setDrawerRow] = useState<OperationRecord | null>(null)

  const sortedRows = useMemo(() => {
    const list = [...rows]
    const sign = sortOrder === 'asc' ? 1 : -1
    const getValue = (r: OperationRecord): string | number => {
      switch (sortField) {
        case 'type': return OPERATION_TYPE_LABELS[r.type]
        case 'sender': return r.senderSubdivisionName
        case 'receiver': return r.receiverSubdivisionName
        case 'document': return r.documentNumber
        case 'status': return OPERATION_STATUS_LABELS[r.status]
        case 'author': return r.author
        case 'createdAt': return r.createdAt
        case 'conductedAt': return r.conductedAt ?? ''
      }
    }
    list.sort((a, b) => {
      const av = getValue(a)
      const bv = getValue(b)
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * sign
      return String(av).localeCompare(String(bv), 'ru') * sign
    })
    return list
  }, [rows, sortField, sortOrder])

  const onSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((p) => (p === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortOrder('asc')
    }
    setPage(0)
  }

  const paged = useMemo(
    () => sortedRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [sortedRows, page, rowsPerPage]
  )

  const cellEllipsis = {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap' as const,
    maxWidth: 0,
  }

  return (
    <Box sx={{ bgcolor: 'white', border: '1px solid #e6edf5', borderRadius: 2, overflow: 'hidden', minWidth: 0 }}>
      <Box
        sx={{
          maxHeight: 'calc(100vh - 330px)',
          overflowY: 'auto',
          overflowX: 'hidden',
          minWidth: 0,
        }}
      >
        <Table
          stickyHeader
          size="small"
          sx={{
            width: '100%',
            tableLayout: 'fixed',
            '& .MuiTableCell-root': {
              py: 0.75,
            },
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell sortDirection={sortField === 'type' ? sortOrder : false} sx={{ width: '10%' }}>
                <TableSortLabel active={sortField === 'type'} direction={sortField === 'type' ? sortOrder : 'asc'} onClick={() => onSort('type')}>Тип операции</TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'sender' ? sortOrder : false} sx={{ width: '13%' }}>
                <TableSortLabel active={sortField === 'sender'} direction={sortField === 'sender' ? sortOrder : 'asc'} onClick={() => onSort('sender')}>Отправитель</TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'receiver' ? sortOrder : false} sx={{ width: '13%' }}>
                <TableSortLabel active={sortField === 'receiver'} direction={sortField === 'receiver' ? sortOrder : 'asc'} onClick={() => onSort('receiver')}>Получатель</TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'document' ? sortOrder : false} sx={{ width: '11%' }}>
                <TableSortLabel active={sortField === 'document'} direction={sortField === 'document' ? sortOrder : 'asc'} onClick={() => onSort('document')}>Документ</TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'status' ? sortOrder : false} sx={{ width: '13%' }}>
                <TableSortLabel active={sortField === 'status'} direction={sortField === 'status' ? sortOrder : 'asc'} onClick={() => onSort('status')}>Статус</TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'author' ? sortOrder : false} sx={{ width: '12%' }}>
                <TableSortLabel active={sortField === 'author'} direction={sortField === 'author' ? sortOrder : 'asc'} onClick={() => onSort('author')}>Автор</TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'createdAt' ? sortOrder : false} sx={{ width: '9%' }}>
                <TableSortLabel active={sortField === 'createdAt'} direction={sortField === 'createdAt' ? sortOrder : 'asc'} onClick={() => onSort('createdAt')}>Дата создания</TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'conductedAt' ? sortOrder : false} sx={{ width: '9%' }}>
                <TableSortLabel active={sortField === 'conductedAt'} direction={sortField === 'conductedAt' ? sortOrder : 'asc'} onClick={() => onSort('conductedAt')}>Дата проведения</TableSortLabel>
              </TableCell>
              <TableCell align="right" sx={{ width: 184, minWidth: 184, maxWidth: 184, whiteSpace: 'nowrap', boxSizing: 'border-box' }}>Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paged.map((row, idx) => {
              const expanded = expandedId === row.id
              return (
                <Fragment key={row.id}>
                  <TableRow
                    hover
                    onClick={() => setExpandedId(expanded ? null : row.id)}
                    onDoubleClick={() => setDrawerRow(row)}
                    sx={{ cursor: 'pointer', bgcolor: idx % 2 ? '#fbfdff' : 'white', '&:hover': { bgcolor: '#f2f6fc' } }}
                  >
                    <TableCell sx={cellEllipsis}>
                      <Chip
                        size="small"
                        label={OPERATION_TYPE_LABELS[row.type]}
                        sx={{ maxWidth: '100%', ...TYPE_CHIP_SX[row.type], ...chipLabelSx }}
                      />
                    </TableCell>
                    <TableCell sx={cellEllipsis} title={row.senderSubdivisionName}>{row.senderSubdivisionName}</TableCell>
                    <TableCell sx={cellEllipsis} title={row.receiverSubdivisionName}>{row.receiverSubdivisionName}</TableCell>
                    <TableCell sx={{ ...cellEllipsis, fontFamily: 'monospace' }} title={row.documentNumber}>{row.documentNumber}</TableCell>
                    <TableCell sx={cellEllipsis}>
                      <Chip
                        size="small"
                        label={OPERATION_STATUS_LABELS[row.status]}
                        sx={{ maxWidth: '100%', ...STATUS_CHIP_SX[row.status], ...chipLabelSx }}
                      />
                    </TableCell>
                    <TableCell sx={cellEllipsis} title={row.author}>{row.author}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.createdAt}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.conductedAt ?? '—'}</TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()} sx={{ whiteSpace: 'nowrap', width: 184, minWidth: 184, maxWidth: 184, boxSizing: 'border-box' }}>
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0, flexWrap: 'nowrap' }}>
                        <IconButton size="small" sx={{ p: 0.5 }}><VisibilityOutlinedIcon fontSize="small" /></IconButton>
                        <IconButton size="small" sx={{ p: 0.5 }}><EditOutlinedIcon fontSize="small" /></IconButton>
                        <IconButton size="small" sx={{ p: 0.5 }}><DoneOutlinedIcon fontSize="small" /></IconButton>
                        <IconButton size="small" sx={{ p: 0.5 }}><CancelOutlinedIcon fontSize="small" /></IconButton>
                        <IconButton
                          size="small"
                          sx={{ p: 0.5 }}
                          onClick={(e) => {
                            setMenuAnchor(e.currentTarget)
                            setSelectedActionId(row.id)
                          }}
                        >
                          <MoreVertIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </TableCell>
                  </TableRow>
                  {expanded && (
                    <TableRow sx={{ bgcolor: '#f8fbff' }}>
                      <TableCell colSpan={9} sx={{ py: 1.5, maxWidth: 0, overflow: 'hidden' }}>
                        <Typography variant="caption" color="text.secondary">Согласование</Typography>
                        <Table size="small" sx={{ mb: 1, '& .MuiTableCell-root': { py: 0.5 } }}>
                          <TableBody>
                            {row.approvals.map((a) => (
                              <TableRow key={`${row.id}-${a.fullName}`}>
                                <TableCell sx={{ borderBottom: 'none' }}>{a.position}</TableCell>
                                <TableCell sx={{ borderBottom: 'none' }}>{a.fullName}</TableCell>
                                <TableCell sx={{ borderBottom: 'none' }}>{a.approvedAt ?? '—'}</TableCell>
                                <TableCell sx={{ borderBottom: 'none' }}>{a.approved ? 'Согласовано' : 'Ожидает'}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                        <Typography variant="caption" color="text.secondary">Позиции операции</Typography>
                        <Box sx={{ width: '100%', maxWidth: '100%', overflow: 'hidden', minWidth: 0 }}>
                          <Table
                            size="small"
                            sx={{
                              width: '100%',
                              tableLayout: 'fixed',
                              '& .MuiTableCell-root': {
                                py: 0.5,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              },
                            }}
                          >
                            <TableHead>
                              <TableRow>
                                <TableCell>Номенклатурный номер</TableCell>
                                <TableCell>Наименование</TableCell>
                                <TableCell>Заводской номер</TableCell>
                                <TableCell>Категория</TableCell>
                                <TableCell align="right">Количество</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {row.items.map((it) => (
                                <TableRow key={`${row.id}-${it.serialNumber}`}>
                                  <TableCell sx={{ fontFamily: 'monospace' }}>{it.nomenclatureNumber}</TableCell>
                                  <TableCell title={it.name}>{it.name}</TableCell>
                                  <TableCell>{it.serialNumber}</TableCell>
                                  <TableCell>{it.category}</TableCell>
                                  <TableCell align="right">{it.quantity}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </Box>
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
        count={sortedRows.length}
        page={page}
        onPageChange={(_, p) => setPage(p)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(Number(e.target.value))
          setPage(0)
        }}
        rowsPerPageOptions={[10, 20, 50]}
        labelRowsPerPage="Строк на странице"
      />
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => {
          setMenuAnchor(null)
          setSelectedActionId(null)
        }}
      >
        {['Открыть', 'Редактировать', 'Провести', 'Отменить', 'Удалить'].map((text) => (
          <MenuItem key={text}>{text}</MenuItem>
        ))}
      </Menu>
      <Drawer anchor="right" open={Boolean(drawerRow)} onClose={() => setDrawerRow(null)}>
        <Box sx={{ width: { xs: '100%', sm: 520 }, p: 2 }}>
          <Typography variant="h6" sx={{ mb: 1 }}>Операция {drawerRow?.documentNumber}</Typography>
          <Typography color="text.secondary" sx={{ mb: 1 }}>
            Режим открытия по двойному клику по строке.
          </Typography>
          <Typography variant="body2">ID: {selectedActionId ?? drawerRow?.id}</Typography>
        </Box>
      </Drawer>
    </Box>
  )
}

