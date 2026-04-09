import { Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { Box, Button, Card, CardContent, Typography } from '@mui/material'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined'
import TodayOutlinedIcon from '@mui/icons-material/TodayOutlined'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined'
import { OrdersSearchBar } from './components/OrdersSearchBar'
import { OrdersFilterPanel } from './components/OrdersFilterPanel'
import { OrdersTable } from './components/OrdersTable'
import { ORDERS, SUBDIVISION_TREE, formatOrderNumber } from './mockData'
import type { OrderRegistryFilters } from './types'

const DEFAULT_FILTERS: OrderRegistryFilters = {
  purposeCode: '',
  department: '',
  senderSubdivisionId: '',
  receiverSubdivisionId: '',
  dateFrom: '',
  dateTo: '',
  author: '',
}

const KPI_ICON_SX = { fontSize: 30 } as const

type KpiFilterKey = 'all' | 'draft' | 'on_signature' | 'issued_today' | 'cancelled'

export function OrdersRegistry() {
  const [search, setSearch] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(true)
  const [filters, setFilters] = useState<OrderRegistryFilters>(DEFAULT_FILTERS)
  const [kpiFilter, setKpiFilter] = useState<KpiFilterKey>('all')

  const today = new Date().toISOString().slice(0, 10)

  const kpi = useMemo(() => {
    const draft = ORDERS.filter((x) => x.status === 'draft').length
    const onSignature = ORDERS.filter((x) => x.status === 'on_signature').length
    const issuedToday = ORDERS.filter((x) => x.status === 'in_progress' && x.issuedAt === today).length
    const cancelled = ORDERS.filter((x) => x.status === 'cancelled').length
    return { total: ORDERS.length, draft, onSignature, issuedToday, cancelled }
  }, [today])

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return ORDERS.filter((row) => {
      if (filters.purposeCode && row.purposeCode !== filters.purposeCode) return false
      if (filters.department !== '' && row.department !== filters.department) return false
      if (filters.senderSubdivisionId && row.senderSubdivisionId !== filters.senderSubdivisionId) return false
      if (filters.receiverSubdivisionId && row.receiverSubdivisionId !== filters.receiverSubdivisionId) return false
      if (filters.author && !row.author.toLowerCase().includes(filters.author.toLowerCase())) return false
      if (filters.dateFrom && row.documentDate < filters.dateFrom) return false
      if (filters.dateTo && row.documentDate > filters.dateTo) return false

      if (kpiFilter !== 'all') {
        if (kpiFilter === 'issued_today') {
          if (row.status !== 'in_progress' || row.issuedAt !== today) return false
        } else if (row.status !== kpiFilter) return false
      }

      if (!q) return true
      const num = formatOrderNumber(row.department, row.yearShort, row.sequence).toLowerCase()
      const inText =
        num.includes(q) ||
        row.kind.toLowerCase().includes(q) ||
        row.senderName.toLowerCase().includes(q) ||
        row.receiverName.toLowerCase().includes(q)
      const inItems = row.items.some((it) => it.name.toLowerCase().includes(q) || it.nomenclatureNumber.toLowerCase().includes(q))
      return inText || inItems
    })
  }, [search, filters, today, kpiFilter])

  const toggleKpi = (key: KpiFilterKey) => {
    setKpiFilter((prev) => (prev === key ? 'all' : key))
  }

  const kpiCardSx = (key: KpiFilterKey) => ({
    minWidth: key === 'issued_today' ? 170 : 150,
    border: '1px solid #e6edf5',
    boxShadow: 1,
    cursor: 'pointer',
    bgcolor: 'background.paper',
    transition: 'border-color 0.15s, box-shadow 0.15s',
    outline: kpiFilter === key ? '2px solid' : 'none',
    outlineColor: 'primary.main',
    outlineOffset: kpiFilter === key ? 0 : undefined,
    '&:hover': { borderColor: 'primary.light', boxShadow: 2 },
  })

  return (
    <Box sx={{ minHeight: '100%', bgcolor: '#f6f8fb' }}>
      <Box sx={{ maxWidth: 1600, mx: 'auto', px: { xs: 1.5, sm: 2 }, py: { xs: 2, md: 3 } }}>
        <Box component="nav" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          <Link to="/dashboard" style={{ textDecoration: 'none' }}>
            <Typography component="span" variant="body2" color="text.secondary" sx={{ '&:hover': { color: 'primary.main' } }}>
              Главная
            </Typography>
          </Link>
          <Typography component="span" variant="body2" color="text.secondary">
            /
          </Typography>
          <Typography component="span" variant="body2" color="text.secondary">
            Распоряжения
          </Typography>
          <Typography component="span" variant="body2" color="text.secondary">
            /
          </Typography>
          <Typography variant="body2" fontWeight={600}>
            Реестр
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
            mb: 2,
          }}
        >
          <Typography variant="h5" fontWeight={600} color="primary.dark">
            Реестр распоряжений
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: { xs: 'stretch', sm: 'flex-end' } }}>
            <Button variant="outlined" startIcon={<UploadFileOutlinedIcon />} sx={{ flex: { xs: 1, sm: 'none' } }}>
              Импорт
            </Button>
            <Button component={Link} to="/orders/create" variant="contained" sx={{ flex: { xs: 1, sm: 'none' } }}>
              Сформировать
            </Button>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
          <Card sx={kpiCardSx('all')} onClick={() => toggleKpi('all')}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Inventory2OutlinedIcon sx={{ ...KPI_ICON_SX, color: '#2962ff' }} />
              <Box>
                <Typography variant="caption">Всего</Typography>
                <Typography variant="h5">{kpi.total}</Typography>
                <Typography variant="caption" color="text.secondary">
                  нарядов
                </Typography>
              </Box>
            </CardContent>
          </Card>
          <Card sx={kpiCardSx('draft')} onClick={() => toggleKpi('draft')}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <DescriptionOutlinedIcon sx={{ ...KPI_ICON_SX, color: '#7b1fa2' }} />
              <Box>
                <Typography variant="caption">Черновики</Typography>
                <Typography variant="h5">{kpi.draft}</Typography>
                <Typography variant="caption" color="text.secondary">
                  нарядов
                </Typography>
              </Box>
            </CardContent>
          </Card>
          <Card sx={kpiCardSx('on_signature')} onClick={() => toggleKpi('on_signature')}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <HourglassTopOutlinedIcon sx={{ ...KPI_ICON_SX, color: '#f57c00' }} />
              <Box>
                <Typography variant="caption">На подписи</Typography>
                <Typography variant="h5">{kpi.onSignature}</Typography>
                <Typography variant="caption" color="text.secondary">
                  нарядов
                </Typography>
              </Box>
            </CardContent>
          </Card>
          <Card sx={kpiCardSx('issued_today')} onClick={() => toggleKpi('issued_today')}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <TodayOutlinedIcon sx={{ ...KPI_ICON_SX, color: '#2e7d32' }} />
              <Box>
                <Typography variant="caption">Выписаны сегодня</Typography>
                <Typography variant="h5">{kpi.issuedToday}</Typography>
                <Typography variant="caption" color="text.secondary">
                  нарядов
                </Typography>
              </Box>
            </CardContent>
          </Card>
          <Card sx={kpiCardSx('cancelled')} onClick={() => toggleKpi('cancelled')}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <CancelOutlinedIcon sx={{ ...KPI_ICON_SX, color: '#d32f2f' }} />
              <Box>
                <Typography variant="caption">Аннулированные</Typography>
                <Typography variant="h5">{kpi.cancelled}</Typography>
                <Typography variant="caption" color="text.secondary">
                  нарядов
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ mb: 2 }}>
          <OrdersSearchBar value={search} onChange={setSearch} />
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', lg: 'row' },
            gap: 2,
            alignItems: 'flex-start',
          }}
        >
          <Box sx={{ position: { lg: 'sticky' }, top: { lg: 12 }, width: { xs: '100%', lg: 'auto' }, alignSelf: 'stretch' }}>
            <OrdersFilterPanel
              open={filtersOpen}
              onToggleOpen={() => setFiltersOpen((v) => !v)}
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
              tree={SUBDIVISION_TREE}
            />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
            <OrdersTable rows={rows} />
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
