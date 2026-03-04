import { useState, useMemo, useEffect } from 'react'
import {
  Box,
  Button,
  Drawer,
  IconButton,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import type { AssetGroup, AssetUnit } from '../types'
import { ASSET_UNIT_STATUS_LABELS } from '../types'

export interface AssetDrawerProps {
  open: boolean
  onClose: () => void
  group: AssetGroup | null
}

function getResourceColor(percent: number): 'primary' | 'warning' | 'error' {
  if (percent > 60) return 'primary'
  if (percent >= 30) return 'warning'
  return 'error'
}

const DRAWER_PAGE_SIZE = 20

export function AssetDrawer({ open, onClose, group }: AssetDrawerProps) {
  const [search, setSearch] = useState('')
  const [resourceFilter, setResourceFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all')
  const [page, setPage] = useState(1)

  const filteredUnits = useMemo(() => {
    if (!group) return []
    let list: AssetUnit[] = group.units
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter((u) => u.serialNumber.toLowerCase().includes(q))
    }
    if (resourceFilter === 'low') list = list.filter((u) => u.resourcePercent > 60)
    if (resourceFilter === 'medium') list = list.filter((u) => u.resourcePercent >= 30 && u.resourcePercent <= 60)
    if (resourceFilter === 'high') list = list.filter((u) => u.resourcePercent < 30)
    return list
  }, [group, search, resourceFilter])

  const totalPages = Math.max(1, Math.ceil(filteredUnits.length / DRAWER_PAGE_SIZE))
  const paginatedUnits = useMemo(() => {
    const start = (page - 1) * DRAWER_PAGE_SIZE
    return filteredUnits.slice(start, start + DRAWER_PAGE_SIZE)
  }, [filteredUnits, page])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (open) window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [open, onClose])

  useEffect(() => {
    setPage(1)
    setSearch('')
    setResourceFilter('all')
  }, [group?.id])

  if (!group) return null

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        backdrop: { sx: { bgcolor: 'rgba(0,0,0,0.2)' } },
      }}
      sx={{
        '& .MuiDrawer-paper': {
          width: { xs: '100%', sm: 600 },
          maxWidth: '100vw',
          transition: 'transform 200ms ease-out',
        },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: 1,
            borderColor: 'divider',
            px: 3,
            py: 2,
          }}
        >
          <Typography variant="h6" fontWeight={600} color="primary.dark">
            {group.name} — единицы ({group.units.length})
          </Typography>
          <IconButton onClick={onClose} aria-label="Закрыть" size="small">
            <CloseIcon />
          </IconButton>
        </Box>

        <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Поиск по заводскому номеру..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <FormControl fullWidth size="small">
            <InputLabel>Ресурс</InputLabel>
            <Select
              value={resourceFilter}
              label="Ресурс"
              onChange={(e) => setResourceFilter(e.target.value as typeof resourceFilter)}
            >
              <MenuItem value="all">Все по ресурсу</MenuItem>
              <MenuItem value="low">Ресурс &gt; 60%</MenuItem>
              <MenuItem value="medium">Ресурс 30–60%</MenuItem>
              <MenuItem value="high">Ресурс &lt; 30%</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Box sx={{ flex: 1, overflow: 'auto' }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Заводской номер</TableCell>
                <TableCell>Дата выпуска</TableCell>
                <TableCell sx={{ minWidth: 120 }}>Остаточный ресурс</TableCell>
                <TableCell>Статус</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedUnits.map((u) => (
                <TableRow key={u.id} hover>
                  <TableCell sx={{ fontFamily: 'monospace' }}>{u.serialNumber}</TableCell>
                  <TableCell>{u.manufactureDate}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={Math.max(0, Math.min(100, u.resourcePercent))}
                        color={getResourceColor(u.resourcePercent)}
                        sx={{ flex: 1, minWidth: 60, height: 8, borderRadius: 1 }}
                      />
                      <Box component="span" sx={{ width: 28, textAlign: 'right' }}>{u.resourcePercent}%</Box>
                    </Box>
                  </TableCell>
                  <TableCell>{ASSET_UNIT_STATUS_LABELS[u.status]}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: 1,
            borderColor: 'divider',
            px: 2,
            py: 1.5,
            bgcolor: 'action.hover',
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Показано {(page - 1) * DRAWER_PAGE_SIZE + 1}–
            {Math.min(page * DRAWER_PAGE_SIZE, filteredUnits.length)} из {filteredUnits.length}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button size="small" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
              Назад
            </Button>
            <Typography variant="body2" color="text.secondary">
              {page} / {totalPages}
            </Typography>
            <Button size="small" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
              Вперёд
            </Button>
          </Box>
        </Box>
      </Box>
    </Drawer>
  )
}
