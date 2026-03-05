import { useState, useMemo } from 'react'
import {
  Box,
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
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import type { AssetUnit } from '../types'

function getColor(p: number): 'primary' | 'warning' | 'error' {
  if (p > 60) return 'primary'
  if (p >= 30) return 'warning'
  return 'error'
}

const DRAWER_PAGE_SIZE = 50

export interface UnitsDrawerProps {
  open: boolean
  onClose: () => void
  title: string
  units: AssetUnit[]
  subdivisionDisplay: string
}

export function UnitsDrawer({ open, onClose, title, units, subdivisionDisplay }: UnitsDrawerProps) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    if (!search.trim()) return units
    const q = search.trim().toLowerCase()
    return units.filter((u) => u.serialNumber.toLowerCase().includes(q))
  }, [units, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / DRAWER_PAGE_SIZE))
  const slice = useMemo(() => {
    const start = (page - 1) * DRAWER_PAGE_SIZE
    return filtered.slice(start, start + DRAWER_PAGE_SIZE)
  }, [filtered, page])

  return (
    <Drawer anchor="right" open={open} onClose={onClose} BackdropProps={{ sx: { bgcolor: 'rgba(0,0,0,0.2)' } }}>
      <Box sx={{ width: { xs: '100%', sm: 560 }, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6">{title}</Typography>
          <IconButton onClick={onClose} size="small"><CloseIcon /></IconButton>
        </Box>
        <Box sx={{ p: 2 }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Поиск по заводскому №"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          />
        </Box>
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Заводской №</TableCell>
                <TableCell>Дата</TableCell>
                <TableCell>Ресурс</TableCell>
                <TableCell>Подразделение</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {slice.map((u) => (
                <TableRow key={u.id} hover>
                  <TableCell sx={{ fontFamily: 'monospace' }}>{u.serialNumber}</TableCell>
                  <TableCell>{u.manufactureDate}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LinearProgress variant="determinate" value={u.resourcePercent} color={getColor(u.resourcePercent)} sx={{ flex: 1, height: 6, borderRadius: 1 }} />
                      <span>{u.resourcePercent}%</span>
                    </Box>
                  </TableCell>
                  <TableCell>{subdivisionDisplay}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
        <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            {(page - 1) * DRAWER_PAGE_SIZE + 1}–{Math.min(page * DRAWER_PAGE_SIZE, filtered.length)} из {filtered.length}
          </Typography>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton size="small" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>←</IconButton>
            <Typography variant="body2" sx={{ alignSelf: 'center' }}>{page} / {totalPages}</Typography>
            <IconButton size="small" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>→</IconButton>
          </Box>
        </Box>
      </Box>
    </Drawer>
  )
}
