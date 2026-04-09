import { Fragment, useMemo, useState } from 'react'
import {
  Box,
  Chip,
  IconButton,
  LinearProgress,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TableSortLabel,
  Tabs,
  Tooltip,
  Typography,
} from '@mui/material'
import BlockOutlinedIcon from '@mui/icons-material/BlockOutlined'
import DrawOutlinedIcon from '@mui/icons-material/DrawOutlined'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined'
import ThumbDownAltOutlinedIcon from '@mui/icons-material/ThumbDownAltOutlined'
import type { SxProps, Theme } from '@mui/material/styles'
import type { OrderPurposeCode, OrderRecord, OrderStatus } from '../types'
import { ORDER_PURPOSE_LABELS, ORDER_STATUS_LABELS, formatOrderNumber } from '../mockData'

interface OrdersTableProps {
  rows: OrderRecord[]
}

const PURPOSE_CHIP_SX: Record<OrderPurposeCode, SxProps<Theme>> = {
  '01': { bgcolor: '#dbeafe', color: '#1e4976', fontWeight: 500 },
  '07': { bgcolor: '#e8eaf6', color: '#373b8c', fontWeight: 500 },
  '14': { bgcolor: '#e0f7fa', color: '#006064', fontWeight: 500 },
  '19': { bgcolor: '#d1f4e8', color: '#1b5e3a', fontWeight: 500 },
  '20': { bgcolor: '#fff8e1', color: '#7a4a1c', fontWeight: 500 },
  '23': { bgcolor: '#fce4ec', color: '#880e4f', fontWeight: 500 },
  '29': { bgcolor: '#ede7f6', color: '#4a3f6b', fontWeight: 500 },
  '40': { bgcolor: '#ffecb3', color: '#6d4c00', fontWeight: 500 },
  '45': { bgcolor: '#c8e6c9', color: '#1b5e20', fontWeight: 500 },
  '50': { bgcolor: '#ffcdd2', color: '#b71c1c', fontWeight: 500 },
  '55': { bgcolor: '#e1bee7', color: '#4a148c', fontWeight: 500 },
}

const chipLabelSx = {
  '& .MuiChip-label': {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    px: 0.75,
    maxWidth: 280,
  },
} as const

const STATUS_CHIP_SX: Record<OrderStatus, SxProps<Theme>> = {
  draft: { bgcolor: '#eef1f4', color: '#4b5568', fontWeight: 500 },
  on_signature: { bgcolor: '#fff1d6', color: '#7a4f12', fontWeight: 500 },
  in_progress: { bgcolor: '#d8f3dc', color: '#206b3c', fontWeight: 500 },
  cancelled: { bgcolor: '#fce4e6', color: '#8a3540', fontWeight: 500 },
}

type SortField =
  | 'purpose'
  | 'kind'
  | 'number'
  | 'documentDate'
  | 'validUntil'
  | 'sender'
  | 'receiver'
  | 'status'
  | 'completion'

export function OrdersTable({ rows }: OrdersTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [detailTab, setDetailTab] = useState<Record<string, number>>({})
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(20)
  const [sortField, setSortField] = useState<SortField>('documentDate')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  const sortedRows = useMemo(() => {
    const list = [...rows]
    const sign = sortOrder === 'asc' ? 1 : -1
    const getValue = (r: OrderRecord): string | number => {
      switch (sortField) {
        case 'purpose':
          return ORDER_PURPOSE_LABELS[r.purposeCode]
        case 'kind':
          return r.kind
        case 'number':
          return formatOrderNumber(r.department, r.yearShort, r.sequence)
        case 'documentDate':
          return r.documentDate
        case 'validUntil':
          return r.validUntil
        case 'sender':
          return r.senderName
        case 'receiver':
          return r.receiverName
        case 'status':
          return ORDER_STATUS_LABELS[r.status]
        case 'completion':
          return r.completionPercent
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

  const tabFor = (id: string) => detailTab[id] ?? 0

  return (
    <Box sx={{ bgcolor: 'white', border: '1px solid #e6edf5', borderRadius: 2, overflow: 'hidden', minWidth: 0 }}>
      <Box
        sx={{
          maxHeight: { xs: 'none', md: 'calc(100vh - 380px)' },
          overflowY: 'auto',
          overflowX: 'auto',
          minWidth: 0,
        }}
      >
        <Table
          stickyHeader
          size="small"
          sx={{
            width: '100%',
            minWidth: 1240,
            tableLayout: 'fixed',
            '& .MuiTableCell-root': {
              py: 0.75,
            },
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell sortDirection={sortField === 'purpose' ? sortOrder : false} sx={{ width: '14%' }}>
                <TableSortLabel active={sortField === 'purpose'} direction={sortField === 'purpose' ? sortOrder : 'asc'} onClick={() => onSort('purpose')}>
                  Цель операции
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'kind' ? sortOrder : false} sx={{ width: '16%' }}>
                <TableSortLabel active={sortField === 'kind'} direction={sortField === 'kind' ? sortOrder : 'asc'} onClick={() => onSort('kind')}>
                  Наименование
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'number' ? sortOrder : false} sx={{ width: '9%' }}>
                <TableSortLabel active={sortField === 'number'} direction={sortField === 'number' ? sortOrder : 'asc'} onClick={() => onSort('number')}>
                  Номер
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'documentDate' ? sortOrder : false} sx={{ width: '9%' }}>
                <TableSortLabel active={sortField === 'documentDate'} direction={sortField === 'documentDate' ? sortOrder : 'asc'} onClick={() => onSort('documentDate')}>
                  Дата
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'validUntil' ? sortOrder : false} sx={{ width: '9%' }}>
                <TableSortLabel active={sortField === 'validUntil'} direction={sortField === 'validUntil' ? sortOrder : 'asc'} onClick={() => onSort('validUntil')}>
                  Действителен до
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'sender' ? sortOrder : false} sx={{ width: '12%' }}>
                <TableSortLabel active={sortField === 'sender'} direction={sortField === 'sender' ? sortOrder : 'asc'} onClick={() => onSort('sender')}>
                  Отправитель
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'receiver' ? sortOrder : false} sx={{ width: '11%' }}>
                <TableSortLabel active={sortField === 'receiver'} direction={sortField === 'receiver' ? sortOrder : 'asc'} onClick={() => onSort('receiver')}>
                  Получатель
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'status' ? sortOrder : false} sx={{ width: '11%' }}>
                <TableSortLabel active={sortField === 'status'} direction={sortField === 'status' ? sortOrder : 'asc'} onClick={() => onSort('status')}>
                  Статус
                </TableSortLabel>
              </TableCell>
              <TableCell sortDirection={sortField === 'completion' ? sortOrder : false} align="center" sx={{ width: '11%' }}>
                <TableSortLabel active={sortField === 'completion'} direction={sortField === 'completion' ? sortOrder : 'asc'} onClick={() => onSort('completion')}>
                  % выполнения
                </TableSortLabel>
              </TableCell>
              <TableCell align="right" sx={{ width: 168, minWidth: 168, maxWidth: 168, whiteSpace: 'nowrap', boxSizing: 'border-box' }}>
                Действия
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paged.map((row, idx) => {
              const expanded = expandedId === row.id
              const orderNo = formatOrderNumber(row.department, row.yearShort, row.sequence)
              const signatureActionsEnabled = row.status === 'on_signature'
              const editTitle = row.status === 'draft' ? 'Продолжить формирование' : 'Редактировать'
              return (
                <Fragment key={row.id}>
                  <TableRow
                    hover
                    onClick={() => setExpandedId(expanded ? null : row.id)}
                    sx={{
                      cursor: 'pointer',
                      bgcolor: idx % 2 ? '#fbfdff' : 'white',
                      '&:hover': { bgcolor: '#f2f6fc' },
                    }}
                  >
                    <TableCell sx={cellEllipsis}>
                      <Chip
                        size="small"
                        label={ORDER_PURPOSE_LABELS[row.purposeCode]}
                        title={ORDER_PURPOSE_LABELS[row.purposeCode]}
                        sx={{ maxWidth: '100%', ...PURPOSE_CHIP_SX[row.purposeCode], ...chipLabelSx }}
                      />
                    </TableCell>
                    <TableCell sx={cellEllipsis} title={row.kind}>
                      <Typography variant="body2" noWrap>
                        {row.kind}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ ...cellEllipsis, fontFamily: 'monospace' }} title={orderNo}>
                      {orderNo}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.documentDate}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{row.validUntil}</TableCell>
                    <TableCell sx={cellEllipsis} title={row.senderName}>
                      {row.senderName}
                    </TableCell>
                    <TableCell sx={cellEllipsis} title={row.receiverName}>
                      {row.receiverName}
                    </TableCell>
                    <TableCell sx={cellEllipsis}>
                      <Chip
                        size="small"
                        label={ORDER_STATUS_LABELS[row.status]}
                        title={ORDER_STATUS_LABELS[row.status]}
                        sx={{ maxWidth: '100%', ...STATUS_CHIP_SX[row.status], ...chipLabelSx }}
                      />
                    </TableCell>
                    <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 100 }}>
                        <LinearProgress
                          variant="determinate"
                          value={Math.min(100, Math.max(0, row.completionPercent))}
                          sx={{ flex: 1, height: 8, borderRadius: 1 }}
                        />
                        <Typography variant="body2" sx={{ minWidth: 36, textAlign: 'right' }}>
                          {row.completionPercent}%
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell
                      align="right"
                      onClick={(e) => e.stopPropagation()}
                      sx={{ width: 168, minWidth: 168, maxWidth: 168, whiteSpace: 'nowrap', boxSizing: 'border-box' }}
                    >
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0 }}>
                        <Tooltip title={editTitle}>
                          <IconButton size="small" sx={{ p: 0.5 }} aria-label={editTitle}>
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Подписать">
                          <span>
                            <IconButton size="small" sx={{ p: 0.5 }} disabled={!signatureActionsEnabled} aria-label="Подписать">
                              <DrawOutlinedIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Отклонить">
                          <span>
                            <IconButton size="small" sx={{ p: 0.5 }} disabled={!signatureActionsEnabled} aria-label="Отклонить">
                              <ThumbDownAltOutlinedIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Аннулировать">
                          <span>
                            <IconButton size="small" sx={{ p: 0.5 }} disabled={row.status === 'cancelled'} aria-label="Аннулировать">
                              <BlockOutlinedIcon fontSize="small" />
                            </IconButton>
                          </span>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                  {expanded && (
                    <TableRow sx={{ bgcolor: '#f8fbff' }}>
                      <TableCell colSpan={10} sx={{ py: 0, borderBottom: '1px solid #e6edf5', maxWidth: 0 }} onClick={(e) => e.stopPropagation()}>
                        <Box sx={{ py: 2, px: { xs: 1, sm: 2 } }}>
                          <Tabs
                            value={tabFor(row.id)}
                            onChange={(_, v) => setDetailTab((m) => ({ ...m, [row.id]: v }))}
                            sx={{ minHeight: 40, mb: 1 }}
                          >
                            <Tab label="Имущество" id={`${row.id}-tab-0`} aria-controls={`${row.id}-panel-0`} />
                            <Tab label="Прикреплённые файлы" id={`${row.id}-tab-1`} aria-controls={`${row.id}-panel-1`} />
                          </Tabs>
                          {tabFor(row.id) === 0 && (
                            <Box role="tabpanel" id={`${row.id}-panel-0`}>
                              <Table
                                size="small"
                                sx={{
                                  width: '100%',
                                  tableLayout: 'fixed',
                                  '& .MuiTableCell-root': {
                                    py: 0.5,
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
                                    <TableRow key={`${row.id}-${it.serialNumber}-${it.nomenclatureNumber}`}>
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
                          )}
                          {tabFor(row.id) === 1 && (
                            <Box role="tabpanel" id={`${row.id}-panel-1`}>
                              {row.attachments.length === 0 ? (
                                <Typography variant="body2" color="text.secondary">
                                  Файлы не прикреплены
                                </Typography>
                              ) : (
                                <Table size="small">
                                  <TableHead>
                                    <TableRow>
                                      <TableCell>Имя файла</TableCell>
                                      <TableCell align="right">Размер</TableCell>
                                      <TableCell>Загружен</TableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {row.attachments.map((f) => (
                                      <TableRow key={f.id}>
                                        <TableCell>
                                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                            <InsertDriveFileOutlinedIcon fontSize="small" color="action" />
                                            {f.name}
                                          </Box>
                                        </TableCell>
                                        <TableCell align="right">{f.sizeKb >= 1024 ? `${(f.sizeKb / 1024).toFixed(1)} МБ` : `${f.sizeKb} КБ`}</TableCell>
                                        <TableCell>{f.uploadedAt}</TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              )}
                            </Box>
                          )}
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
        sx={{
          '& .MuiTablePagination-toolbar': {
            justifyContent: 'flex-end',
            flexWrap: 'wrap',
            gap: 1,
          },
        }}
      />
    </Box>
  )
}
