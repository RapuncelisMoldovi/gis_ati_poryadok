import { useRef, useEffect, useCallback } from 'react'
import { IconButton, InputAdornment, TextField } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import CloseIcon from '@mui/icons-material/Close'

export interface AssetSearchBarProps {
  value: string
  onChange: (value: string) => void
  onFocusMatch?: (match: { groupId: string; unitId: string } | null) => void
  placeholder?: string
  'data-testid'?: string
}

const PLACEHOLDER = 'Поиск по наименованию, номенклатурному номеру или зав. №'

export function AssetSearchBar({
  value,
  onChange,
  placeholder = PLACEHOLDER,
  'data-testid': dataTestId,
}: AssetSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleClear = useCallback(() => {
    onChange('')
    inputRef.current?.focus()
  }, [onChange])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        handleClear()
      }
    },
    [handleClear]
  )

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <TextField
      inputRef={inputRef}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      size="small"
      fullWidth
      data-testid={dataTestId}
      sx={{
        maxWidth: 520,
        minWidth: { xs: '100%', sm: 280 },
        width: { xs: '100%', sm: 420 },
        '& .MuiOutlinedInput-root': {
          borderRadius: 2,
          bgcolor: 'background.paper',
          transition: 'box-shadow 200ms, border-color 200ms',
          '&.Mui-focused': {
            boxShadow: '0 0 0 2px rgba(77, 166, 255, 0.35)',
          },
          '& fieldset': {
            transition: 'border-color 200ms',
          },
        },
      }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon sx={{ color: 'text.secondary', fontSize: 22 }} />
          </InputAdornment>
        ),
        endAdornment: value ? (
          <InputAdornment position="end">
            <IconButton
              size="small"
              onClick={handleClear}
              aria-label="Очистить поиск"
              sx={{ transition: 'color 200ms' }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </InputAdornment>
        ) : null,
      }}
    />
  )
}
