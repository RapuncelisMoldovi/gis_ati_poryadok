import { useState, useMemo, useEffect, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Box, Typography, Button } from '@mui/material'
import { getMockAssetGroups, MOCK_TOTAL_IN_SYSTEM } from './mockData'
import type { AssetFiltersState, AssetGroup } from './types'
import { AssetFilters, AssetTable, AssetDrawer, AssetSearchBar } from './components'
import { applySearch } from './searchLogic'
import { useDebounce } from './useDebounce'

const SEARCH_PARAM = 'search'
const PAGE_SIZE = 10

const defaultFilters: AssetFiltersState = {
  department: 'Все',
  category: 'Все',
  nomenclatureCode: '',
  resourceMin: 0,
  resourceMax: 100,
  dateFrom: '',
  dateTo: '',
}

export function Assets() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlSearch = searchParams.get(SEARCH_PARAM) ?? ''

  const [searchInput, setSearchInput] = useState(urlSearch)
  const [filters, setFilters] = useState<AssetFiltersState>(defaultFilters)
  const [filtersCollapsed, setFiltersCollapsed] = useState(false)
  const [drawerGroup, setDrawerGroup] = useState<AssetGroup | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [highlightUnitId, setHighlightUnitId] = useState<string | null>(null)
  const [page, setPage] = useState(1)

  const debouncedSearch = useDebounce(searchInput, 300)

  useEffect(() => {
    setSearchInput(urlSearch)
  }, [urlSearch])

  const updateSearchUrl = useCallback((value: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value.trim()) next.set(SEARCH_PARAM, value.trim())
        else next.delete(SEARCH_PARAM)
        return next
      },
      { replace: true }
    )
  }, [setSearchParams])

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchInput(value)
      updateSearchUrl(value)
      setHighlightUnitId(null)
    },
    [updateSearchUrl]
  )

  const allGroups = useMemo(() => getMockAssetGroups(), [])

  const filteredByFilters = useMemo(() => {
    return allGroups.filter((row) => {
      if (filters.department !== 'Все' && row.department !== filters.department) return false
      if (filters.category !== 'Все' && row.category !== filters.category) return false
      if (
        filters.nomenclatureCode.trim() &&
        !row.nomenclatureCode.toLowerCase().includes(filters.nomenclatureCode.trim().toLowerCase())
      )
        return false
      if (filters.resourceMin > 0 || filters.resourceMax < 100) {
        const anyInRange = row.units.some(
          (u) => u.resourcePercent >= filters.resourceMin && u.resourcePercent <= filters.resourceMax
        )
        if (!anyInRange) return false
      }
      if (filters.dateFrom || filters.dateTo) {
        const from = filters.dateFrom ? new Date(filters.dateFrom).getTime() : 0
        const to = filters.dateTo ? new Date(filters.dateTo).getTime() : Infinity
        const match = row.units.some((u) => {
          const d = new Date(u.manufactureDate).getTime()
          return d >= from && d <= (to === Infinity ? d + 1 : to)
        })
        if (!match) return false
      }
      return true
    })
  }, [allGroups, filters])

  const searchResult = useMemo(
    () => applySearch(filteredByFilters, debouncedSearch),
    [filteredByFilters, debouncedSearch]
  )

  const filteredRows = searchResult.rows
  const matchedUnit = searchResult.matchedUnit

  useEffect(() => {
    if (matchedUnit) {
      setExpandedId(matchedUnit.groupId)
      setHighlightUnitId(matchedUnit.unitId)
      const idx = filteredRows.findIndex((r) => r.id === matchedUnit.groupId)
      if (idx >= 0) setPage(Math.floor(idx / PAGE_SIZE) + 1)
    }
  }, [matchedUnit?.groupId, matchedUnit?.unitId, filteredRows])

  const expiringInFiltered = useMemo(() => {
    return filteredRows.reduce(
      (acc, row) => acc + row.units.filter((u) => u.resourcePercent < 30).length,
      0
    )
  }, [filteredRows])

  const handleOpenDrawer = (row: AssetGroup) => {
    setDrawerGroup(row)
    setDrawerOpen(true)
  }

  const handleCloseDrawer = () => {
    setDrawerOpen(false)
    setDrawerGroup(null)
  }

  const isSearchActive = debouncedSearch.trim().length > 0

  return (
    <Box sx={{ minHeight: '100%', bgcolor: 'background.default' }}>
      <Box sx={{ maxWidth: 1600, mx: 'auto', px: 2, py: 3 }}>
        <Box component="nav" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Link to="/dashboard" style={{ textDecoration: 'none' }}>
            <Typography component="span" variant="body2" color="text.secondary" sx={{ '&:hover': { color: 'primary.main' } }}>
              Главная
            </Typography>
          </Link>
          <Typography component="span" variant="body2" color="text.secondary">/</Typography>
          <Typography variant="body2" fontWeight={600} color="text.primary">Имущество</Typography>
        </Box>

        <Typography variant="h5" fontWeight={600} color="primary.dark" sx={{ mb: 2 }}>
          Имущество
        </Typography>

        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 2,
            mb: 3,
          }}
        >
          <AssetSearchBar value={searchInput} onChange={handleSearchChange} />
          <Box sx={{ display: 'flex', gap: 1, flexShrink: 0, ml: 'auto' }}>
            <Button variant="contained" size="medium">Экспорт</Button>
            <Button variant="outlined" size="medium">Обновить</Button>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3, mb: 3, p: 2, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Найдено: <Box component="span" fontWeight={600} color="text.primary">{filteredRows.length}</Box>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Всего в системе: <Box component="span" fontWeight={600} color="text.primary">{MOCK_TOTAL_IN_SYSTEM}</Box>
          </Typography>
          <Typography variant="body2" color="text.secondary">
            С истекающим ресурсом: <Box component="span" fontWeight={600} color="error.main">{expiringInFiltered}</Box>
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <AssetFilters
            filters={filters}
            onFiltersChange={setFilters}
            collapsed={filtersCollapsed}
            onCollapsedChange={setFiltersCollapsed}
          />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <AssetTable
              rows={filteredRows}
              onOpenDrawer={handleOpenDrawer}
              expandedId={expandedId}
              onExpandedChange={setExpandedId}
              page={page}
              onPageChange={setPage}
              highlightUnitId={highlightUnitId}
              searchHighlightQuery={isSearchActive ? debouncedSearch.trim() : undefined}
              emptyState={isSearchActive && filteredRows.length === 0}
            />
          </Box>
        </Box>
      </Box>

      <AssetDrawer open={drawerOpen} onClose={handleCloseDrawer} group={drawerGroup} />
    </Box>
  )
}
