import { Box, Button, FormControl, InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material'
import FilterListIcon from '@mui/icons-material/FilterList'
import type { AssetFiltersState } from '../types'

export interface AssetFiltersProps {
  filters: AssetFiltersState
  onFiltersChange: (f: AssetFiltersState) => void
  collapsed: boolean
  onCollapsedChange: (v: boolean) => void
}

const DEPARTMENTS = ['Все', 'Цех №1', 'Цех №2', 'Склад комплектующих', 'Участок сборки', 'Испытательный стенд']
const CATEGORIES = ['Все', 'Двигатели', 'Шасси', 'Авионика', 'Корпус', 'Внутреннее оборудование']

const defaultFilters: AssetFiltersState = {
  department: 'Все',
  category: 'Все',
  nomenclatureCode: '',
  resourceMin: 0,
  resourceMax: 100,
  dateFrom: '',
  dateTo: '',
}

export function AssetFilters({
  filters,
  onFiltersChange,
  collapsed,
  onCollapsedChange,
}: AssetFiltersProps) {
  const setFilter = <K extends keyof AssetFiltersState>(key: K, value: AssetFiltersState[K]) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const handleReset = () => {
    onFiltersChange({ ...defaultFilters })
  }

  const handleApply = () => {
    onFiltersChange({ ...filters })
  }

  return (
    <Box
      component="aside"
      sx={{
        flexShrink: 0,
        width: collapsed ? 48 : 260,
        transition: 'width 200ms ease-out',
        alignSelf: 'flex-start',
        position: 'sticky',
        top: 16,
      }}
    >
      <Box
        component="button"
        type="button"
        onClick={() => onCollapsedChange(!collapsed)}
        aria-label={collapsed ? 'Развернуть фильтры' : 'Свернуть фильтры'}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          width: '100%',
          px: collapsed ? 1.5 : 2,
          py: 1.5,
          border: 1,
          borderBottom: collapsed ? 1 : 0,
          borderColor: 'divider',
          bgcolor: 'background.paper',
          borderRadius: collapsed ? 2 : '12px 12px 0 0',
          boxShadow: collapsed ? 2 : undefined,
          cursor: 'pointer',
          textAlign: 'left',
          '&:hover': { bgcolor: 'action.hover' },
        }}
      >
        <FilterListIcon sx={{ fontSize: 22, color: 'text.secondary' }} />
        {!collapsed && (
          <>
            <Typography variant="body2" fontWeight={500} color="text.primary" sx={{ flex: 1, ml: 1 }}>
              Фильтры
            </Typography>
            <Box
              component="span"
              sx={{
                display: 'inline-flex',
                transition: 'transform 200ms',
              }}
            >
              <svg width={20} height={20} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Box>
          </>
        )}
      </Box>

      {!collapsed && (
        <Box
          sx={{
            p: 2,
            bgcolor: 'background.paper',
            borderRadius: '0 0 12px 12px',
            boxShadow: 2,
            border: 1,
            borderTop: 0,
            borderColor: 'divider',
          }}
        >
          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel>Подразделение</InputLabel>
            <Select
              value={filters.department}
              label="Подразделение"
              onChange={(e) => setFilter('department', e.target.value)}
            >
              {DEPARTMENTS.map((d) => (
                <MenuItem key={d} value={d}>{d}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel>Категория</InputLabel>
            <Select
              value={filters.category}
              label="Категория"
              onChange={(e) => setFilter('category', e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <MenuItem key={c} value={c}>{c}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            size="small"
            label="Номенклатурный номер"
            placeholder="NOM-xxxx"
            value={filters.nomenclatureCode}
            onChange={(e) => setFilter('nomenclatureCode', e.target.value)}
            sx={{ mb: 2 }}
          />

          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            Остаточный ресурс, %
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <TextField
              type="number"
              size="small"
              inputProps={{ min: 0, max: 100 }}
              value={filters.resourceMin}
              onChange={(e) => setFilter('resourceMin', Number(e.target.value) || 0)}
              sx={{ width: 80 }}
            />
            <Typography variant="body2" color="text.secondary">—</Typography>
            <TextField
              type="number"
              size="small"
              inputProps={{ min: 0, max: 100 }}
              value={filters.resourceMax}
              onChange={(e) => setFilter('resourceMax', Number(e.target.value) || 100)}
              sx={{ width: 80 }}
            />
          </Box>

          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
            Дата выпуска
          </Typography>
          <TextField
            fullWidth
            type="date"
            size="small"
            value={filters.dateFrom}
            onChange={(e) => setFilter('dateFrom', e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 1 }}
          />
          <TextField
            fullWidth
            type="date"
            size="small"
            value={filters.dateTo}
            onChange={(e) => setFilter('dateTo', e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ mb: 2 }}
          />

          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button fullWidth variant="contained" size="small" onClick={handleApply}>
              Применить
            </Button>
            <Button fullWidth variant="outlined" size="small" onClick={handleReset}>
              Сбросить
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  )
}
