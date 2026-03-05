import { Box, Chip, Tooltip } from '@mui/material'
import type { AssetsFiltersState } from '../types'
import { getCategoryLabel } from '../types'

export interface FilterChipsProps {
  filters: AssetsFiltersState
  onClear: () => void
}

const labels: Record<keyof AssetsFiltersState, string> = {
  subdivisionId: 'Подразделение',
  category: 'Категория',
  type: 'Тип',
  resourceMin: 'Ресурс от',
  resourceMax: 'Ресурс до',
  status: 'Статус',
  dateFrom: 'Дата от',
  dateTo: 'Дата до',
}

export function FilterChips({ filters, onClear }: FilterChipsProps) {
  const active = (
    ['category', 'type', 'status'] as const
  ).filter((k) => filters[k] && String(filters[k]).trim())

  const hasResource = filters.resourceMin > 0 || filters.resourceMax < 100
  const hasDate = Boolean(filters.dateFrom || filters.dateTo)
  const count = active.length + (hasResource ? 1 : 0) + (hasDate ? 1 : 0)

  if (count === 0) return null

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
      {active.map((key) => {
        const value = String(filters[key])
        const chipLabel = `${labels[key]}: ${value}`
        const tooltipTitle = key === 'category' && value ? getCategoryLabel(value) : undefined
        return (
          <Tooltip key={key} title={tooltipTitle}>
            <Chip
              label={chipLabel}
              size="small"
              onDelete={onClear}
              sx={{ transition: 'opacity 200ms' }}
            />
          </Tooltip>
        )
      })}
      {hasResource && (
        <Chip
          label={`Ресурс: ${filters.resourceMin}–${filters.resourceMax}%`}
          size="small"
          onDelete={onClear}
        />
      )}
      {hasDate && (
        <Chip
          label={`Дата: ${filters.dateFrom || '…'} – ${filters.dateTo || '…'}`}
          size="small"
          onDelete={onClear}
        />
      )}
      <Chip label="Очистить все" size="small" onClick={onClear} variant="outlined" />
    </Box>
  )
}
