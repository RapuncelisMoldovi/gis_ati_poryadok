import { useRef, useEffect, useCallback } from 'react'
import { IconButton, InputAdornment, TextField } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import CloseIcon from '@mui/icons-material/Close'

export interface AssetSearchBarProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

const PLACEHOLDER = 'Поиск по наименованию, номенклатурному или заводскому номеру'

export function AssetSearchBar({
  value,
  onChange,
  placeholder = PLACEHOLDER,
}: AssetSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleClear = useCallback(() => {
    onChange('')
    inputRef.current?.focus()
  }, [onChange])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClear()
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handleClear])

  return (
    <TextField
      inputRef={inputRef}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => e.key === 'Escape' && handleClear()}
      placeholder={placeholder}
      size="small"
      fullWidth
      sx={{
        width: 640,
        maxWidth: '100%',
        '& .MuiOutlinedInput-root': {
          borderRadius: 2,
          bgcolor: 'background.paper',
          transition: 'box-shadow 200ms, border-color 200ms',
          '&.Mui-focused': { boxShadow: '0 0 0 2px rgba(77, 166, 255, 0.35)' },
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
            <IconButton size="small" onClick={handleClear} aria-label="Очистить">
              <CloseIcon fontSize="small" />
            </IconButton>
          </InputAdornment>
        ) : null,
      }}
    />
  )
}
