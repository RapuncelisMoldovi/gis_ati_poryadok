import { Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import { Box, Button, Card, CardContent, Typography } from '@mui/material'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined'
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined'
import TodayOutlinedIcon from '@mui/icons-material/TodayOutlined'
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined'
import { RegistrySearchBar } from './components/RegistrySearchBar'
import { RegistryFilterPanel } from './components/RegistryFilterPanel'
import { OperationsTable } from './components/OperationsTable'
import { OPERATIONS, SUBDIVISION_TREE } from './mockData'
import type { RegistryFilters } from './types'

const DEFAULT_FILTERS: RegistryFilters = {
  type: '',
  status: '',
  senderSubdivisionId: '',
  receiverSubdivisionId: '',
  dateFrom: '',
  dateTo: '',
  author: '',
}

const KPI_ICON_SX = { fontSize: 30 } as const

type KpiFilterKey = 'all' | 'draft' | 'on_approval' | 'ready' | 'conducted_today' | 'cancelled'

export function OperationsRegistry() {
  const [search, setSearch] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(true)
  const [filters, setFilters] = useState<RegistryFilters>(DEFAULT_FILTERS)
  const [kpiFilter, setKpiFilter] = useState<KpiFilterKey>('all')

  const today = new Date().toISOString().slice(0, 10)

  const kpi = useMemo(() => {
    const draft = OPERATIONS.filter((x) => x.status === 'draft').length
    const onApproval = OPERATIONS.filter((x) => x.status === 'on_approval').length
    const ready = OPERATIONS.filter((x) => x.status === 'ready').length
    const conductedToday = OPERATIONS.filter((x) => x.status === 'conducted' && x.conductedAt === today).length
    const cancelled = OPERATIONS.filter((x) => x.status === 'cancelled').length
    return { total: OPERATIONS.length, draft, onApproval, ready, conductedToday, cancelled }
  }, [today])

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return OPERATIONS.filter((row) => {
      if (filters.type && row.type !== filters.type) return false
      if (filters.status && row.status !== filters.status) return false
      if (filters.senderSubdivisionId && row.senderSubdivisionId !== filters.senderSubdivisionId) return false
      if (filters.receiverSubdivisionId && row.receiverSubdivisionId !== filters.receiverSubdivisionId) return false
      if (filters.author && !row.author.toLowerCase().includes(filters.author.toLowerCase())) return false
      if (filters.dateFrom && row.createdAt < filters.dateFrom) return false
      if (filters.dateTo && row.createdAt > filters.dateTo) return false

      if (kpiFilter !== 'all') {
        if (kpiFilter === 'conducted_today') {
          if (row.status !== 'conducted' || row.conductedAt !== today) return false
        } else if (row.status !== kpiFilter) return false
      }

      if (!q) return true
      const inDocument = row.documentNumber.toLowerCase().includes(q)
      const inSubdivisions =
        row.senderSubdivisionName.toLowerCase().includes(q) ||
        row.receiverSubdivisionName.toLowerCase().includes(q)
      const inItems = row.items.some((it) => it.name.toLowerCase().includes(q) || it.nomenclatureNumber.toLowerCase().includes(q))
      return inDocument || inSubdivisions || inItems
    })
  }, [search, filters, today, kpiFilter])

  const toggleKpi = (key: KpiFilterKey) => {
    setKpiFilter((prev) => (prev === key ? 'all' : key))
  }

  const kpiCardSx = (key: KpiFilterKey) => ({
    minWidth: key === 'conducted_today' ? 170 : 150,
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
      <Box sx={{ maxWidth: 1600, mx: 'auto', px: 2, py: 3 }}>
        <Box component="nav" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Link to="/dashboard" style={{ textDecoration: 'none' }}>
            <Typography component="span" variant="body2" color="text.secondary" sx={{ '&:hover': { color: 'primary.main' } }}>
              Главная
            </Typography>
          </Link>
          <Typography component="span" variant="body2" color="text.secondary">/</Typography>
          <Typography component="span" variant="body2" color="text.secondary">Операции</Typography>
          <Typography component="span" variant="body2" color="text.secondary">/</Typography>
          <Typography variant="body2" fontWeight={600}>Реестр</Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2 }}>
          <Typography variant="h5" fontWeight={600} color="primary.dark">Реестр операций</Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="contained">Экспорт</Button>
            <Button variant="outlined">Сформировать</Button>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 2 }}>
          <Card sx={kpiCardSx('all')} onClick={() => toggleKpi('all')}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Inventory2OutlinedIcon sx={{ ...KPI_ICON_SX, color: '#2962ff' }} />
              <Box>
                <Typography variant="caption">Всего</Typography>
                <Typography variant="h5">{kpi.total}</Typography>
                <Typography variant="caption" color="text.secondary">операций</Typography>
              </Box>
            </CardContent>
          </Card>
          <Card sx={kpiCardSx('draft')} onClick={() => toggleKpi('draft')}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <DescriptionOutlinedIcon sx={{ ...KPI_ICON_SX, color: '#7b1fa2' }} />
              <Box>
                <Typography variant="caption">Черновики</Typography>
                <Typography variant="h5">{kpi.draft}</Typography>
                <Typography variant="caption" color="text.secondary">операций</Typography>
              </Box>
            </CardContent>
          </Card>
          <Card sx={kpiCardSx('on_approval')} onClick={() => toggleKpi('on_approval')}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <HourglassTopOutlinedIcon sx={{ ...KPI_ICON_SX, color: '#f57c00' }} />
              <Box>
                <Typography variant="caption">На согласовании</Typography>
                <Typography variant="h5">{kpi.onApproval}</Typography>
                <Typography variant="caption" color="text.secondary">операций</Typography>
              </Box>
            </CardContent>
          </Card>
          <Card sx={kpiCardSx('ready')} onClick={() => toggleKpi('ready')}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <TaskAltOutlinedIcon sx={{ ...KPI_ICON_SX, color: '#00acc1' }} />
              <Box>
                <Typography variant="caption">Готовы к проводке</Typography>
                <Typography variant="h5">{kpi.ready}</Typography>
                <Typography variant="caption" color="text.secondary">операций</Typography>
              </Box>
            </CardContent>
          </Card>
          <Card sx={kpiCardSx('conducted_today')} onClick={() => toggleKpi('conducted_today')}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <TodayOutlinedIcon sx={{ ...KPI_ICON_SX, color: '#2e7d32' }} />
              <Box>
                <Typography variant="caption">Проведено сегодня</Typography>
                <Typography variant="h5">{kpi.conductedToday}</Typography>
                <Typography variant="caption" color="text.secondary">операций</Typography>
              </Box>
            </CardContent>
          </Card>
          <Card sx={kpiCardSx('cancelled')} onClick={() => toggleKpi('cancelled')}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <CancelOutlinedIcon sx={{ ...KPI_ICON_SX, color: '#d32f2f' }} />
              <Box>
                <Typography variant="caption">Отмененные</Typography>
                <Typography variant="h5">{kpi.cancelled}</Typography>
                <Typography variant="caption" color="text.secondary">операций</Typography>
              </Box>
            </CardContent>
          </Card>
        </Box>

        <Box sx={{ mb: 2 }}>
          <RegistrySearchBar value={search} onChange={setSearch} />
        </Box>

        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
          <Box sx={{ position: 'sticky', top: 12 }}>
            <RegistryFilterPanel
              open={filtersOpen}
              onToggleOpen={() => setFiltersOpen((v) => !v)}
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
              tree={SUBDIVISION_TREE}
            />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <OperationsTable rows={rows} />
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
