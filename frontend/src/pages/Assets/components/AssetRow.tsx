import { Box, TableCell, TableRow } from '@mui/material'
import type { AssetGroup } from '../types'
import { highlightMatch } from '../searchLogic'
import { AssetDetails } from './AssetDetails'

export interface AssetRowProps {
  row: AssetGroup
  isExpanded: boolean
  onToggle: () => void
  isOnlyExpanded: boolean
  searchHighlightQuery?: string
  highlightUnitId?: string | null
}

export function AssetRow({
  row,
  isExpanded,
  onToggle,
  isOnlyExpanded,
  searchHighlightQuery,
  highlightUnitId,
}: AssetRowProps) {
  const highlight = (text: string) =>
    searchHighlightQuery ? highlightMatch(text, searchHighlightQuery) : text

  return (
    <>
      <TableRow
        onClick={onToggle}
        hover
        sx={{
          cursor: 'pointer',
          bgcolor: isExpanded ? 'action.hover' : 'transparent',
          '&:hover': { bgcolor: 'action.hover' },
        }}
      >
        <TableCell sx={{ width: 40 }}>
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              transform: isExpanded ? 'rotate(90deg)' : 'none',
              transition: 'transform 200ms',
            }}
          >
            <svg width={20} height={20} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Box>
        </TableCell>
        <TableCell>{row.department}</TableCell>
        <TableCell sx={{ fontWeight: 500 }}>{highlight(row.name)}</TableCell>
        <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}>
          {highlight(row.nomenclatureCode)}
        </TableCell>
        <TableCell>{row.category}</TableCell>
        <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{row.quantity}</TableCell>
        <TableCell>
          {row.riskSummary ? (
            <Box
              component="span"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                px: 1,
                py: 0.25,
                borderRadius: 10,
                bgcolor: 'error.main',
                color: 'white',
                fontSize: '0.75rem',
                fontWeight: 500,
                opacity: 0.9,
              }}
            >
              {row.riskSummary}
            </Box>
          ) : (
            <Box component="span" sx={{ color: 'text.disabled', fontSize: '0.875rem' }}>—</Box>
          )}
        </TableCell>
      </TableRow>
      {isExpanded && isOnlyExpanded && (
        <TableRow>
          <TableCell colSpan={7} sx={{ p: 0, verticalAlign: 'top' }}>
            <AssetDetails
              units={row.units}
              highlightUnitId={highlightUnitId}
              searchHighlightQuery={searchHighlightQuery}
            />
          </TableCell>
        </TableRow>
      )}
    </>
  )
}
