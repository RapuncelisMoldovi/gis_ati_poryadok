import { useMemo, useState, useEffect } from 'react'
import { Box, Button, FormControl, InputLabel, MenuItem, Select, Skeleton, TextField, Typography } from '@mui/material'
import FilterListIcon from '@mui/icons-material/FilterList'
import { NomenclatureTable } from '../components/NomenclatureTable'
import { SubdivisionTree } from '../components/SubdivisionTree'
import { getNomenclatureList, getSubdivisionTree } from '../mockData'
import { useAssetsStore } from '../assetsStore'
import type { NomenclatureRow } from '../types'
import { ASSET_CATEGORIES } from '../types'

const types = ['', 'Тип А', 'Тип Б', 'Тип В']
const statuses = ['', 'В эксплуатации', 'В ремонте', 'Истекающий', 'Списано']

export function ListView() {
  const { state, setFilters, setPagination, setSorting, setExpandedRowId, setSelectedSubdivisionId, toggleRowSelection } = useAssetsStore()
  const [filtersOpen, setFiltersOpen] = useState(true)
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<{ rows: NomenclatureRow[]; totalCount: number }>({ rows: [], totalCount: 0 })
  const tree = useMemo(() => getSubdivisionTree(), [])
  const isAllSubdivisions = state.selectedSubdivisionId === '' || state.selectedSubdivisionId === null

  useEffect(() => {
    setLoading(true)
    const t = setTimeout(() => {
      const result = getNomenclatureList(
        state.filters,
        state.pagination.page,
        state.pagination.pageSize,
        state.sorting.field,
        state.sorting.order,
        state.selectedSubdivisionId
      )
      setData(result)
      setPagination({ totalCount: result.totalCount })
      setLoading(false)
    }, 200)
    return () => clearTimeout(t)
  }, [state.filters, state.pagination.page, state.pagination.pageSize, state.sorting.field, state.sorting.order, state.selectedSubdivisionId, setPagination])

  return (
    <Box sx={{ display: 'flex', gap: 2 }}>
      <Box
        sx={{
          width: filtersOpen ? 260 : 48,
          flexShrink: 0,
          transition: 'width 200ms',
          display: { xs: 'none', lg: 'block' },
        }}
      >
        <Button
          fullWidth
          startIcon={<FilterListIcon />}
          onClick={() => setFiltersOpen((v) => !v)}
          sx={{ justifyContent: filtersOpen ? 'flex-start' : 'center', mb: 1 }}
        >
          {filtersOpen ? 'Фильтры' : ''}
        </Button>
        {filtersOpen && (
          <>
            <Box sx={{ bgcolor: 'background.paper', borderRadius: 2, boxShadow: 2, p: 2, border: 1, borderColor: 'divider' }}>
              <FormControl fullWidth size="small" sx={{ mb: 2 }}>
              <InputLabel>Категория</InputLabel>
              <Select value={state.filters.category} label="Категория" onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}>
                <MenuItem value="">Все</MenuItem>
                {ASSET_CATEGORIES.map((c) => (
                  <MenuItem key={c.value} value={c.value}>
                    {c.value} категория
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
              <InputLabel>Тип</InputLabel>
              <Select value={state.filters.type} label="Тип" onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}>
                {types.map((t) => (
                  <MenuItem key={t || 'all'} value={t}>{t || 'Все'}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>Ресурс %</Typography>
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <TextField type="number" size="small" value={state.filters.resourceMin} onChange={(e) => setFilters((f) => ({ ...f, resourceMin: Number(e.target.value) || 0 }))} sx={{ width: 80 }} />
              <TextField type="number" size="small" value={state.filters.resourceMax} onChange={(e) => setFilters((f) => ({ ...f, resourceMax: Number(e.target.value) || 100 }))} sx={{ width: 80 }} />
            </Box>
            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
              <InputLabel>Статус</InputLabel>
              <Select value={state.filters.status} label="Статус" onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}>
                {statuses.map((s) => (
                  <MenuItem key={s || 'all'} value={s}>{s || 'Все'}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography variant="caption" color="text.secondary">Дата выпуска</Typography>
            <TextField type="date" size="small" fullWidth value={state.filters.dateFrom} onChange={(e) => setFilters((f) => ({ ...f, dateFrom: e.target.value }))} InputLabelProps={{ shrink: true }} sx={{ mb: 1 }} />
            <TextField type="date" size="small" fullWidth value={state.filters.dateTo} onChange={(e) => setFilters((f) => ({ ...f, dateTo: e.target.value }))} InputLabelProps={{ shrink: true }} />
            </Box>
            <Box sx={{ mt: 2, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 2, p: 2, border: 1, borderColor: 'divider' }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
              Подразделения
            </Typography>
            <Box
              onClick={() => setSelectedSubdivisionId('')}
              sx={{
                pl: 1,
                pr: 1,
                py: 1,
                mb: 0.5,
                borderRadius: 1,
                cursor: 'pointer',
                bgcolor: isAllSubdivisions ? 'primary.main' : 'transparent',
                color: isAllSubdivisions ? 'primary.contrastText' : 'text.primary',
                transition: 'background-color 200ms, color 200ms',
                '&:hover': { bgcolor: isAllSubdivisions ? 'primary.dark' : 'action.hover' },
              }}
            >
              <Typography variant="body2" fontWeight={isAllSubdivisions ? 600 : 500}>
                Все подразделения
              </Typography>
            </Box>
            <SubdivisionTree nodes={tree} selectedId={state.selectedSubdivisionId} onSelect={setSelectedSubdivisionId} />
            </Box>
          </>
        )}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ bgcolor: 'background.paper', borderRadius: 2, boxShadow: 2, overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ p: 2 }}>
              <Skeleton variant="rectangular" height={40} sx={{ mb: 1 }} />
              <Skeleton variant="rectangular" height={40} sx={{ mb: 1 }} />
              <Skeleton variant="rectangular" height={40} />
            </Box>
          ) : (
            <NomenclatureTable
              rows={data.rows}
              totalCount={data.totalCount}
              page={state.pagination.page}
              pageSize={state.pagination.pageSize}
              onPageChange={(p) => setPagination({ page: p })}
              sortField={state.sorting.field}
              sortOrder={state.sorting.order}
              onSort={(field) => setSorting({ field, order: state.sorting.order === 'asc' ? 'desc' : 'asc' })}
              expandedRowId={state.expandedRowId}
              onExpand={setExpandedRowId}
              selectedIds={state.selectedRowIds}
              onToggleSelect={toggleRowSelection}
              searchHighlight={state.searchQuery.trim() || undefined}
            />
          )}
        </Box>
      </Box>
    </Box>
  )
}
