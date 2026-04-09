import { IconButton, InputAdornment, TextField } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import CloseIcon from '@mui/icons-material/Close'

interface RegistrySearchBarProps {
  value: string
  onChange: (value: string) => void
}

export function RegistrySearchBar({ value, onChange }: RegistrySearchBarProps) {
  return (
    <TextField
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Поиск по номеру документа, имуществу, подразделению"
      size="small"
      sx={{
        width: 640,
        maxWidth: '100%',
        '& .MuiOutlinedInput-root': {
          borderRadius: 2,
          bgcolor: 'background.paper',
          '&.Mui-focused': { boxShadow: '0 0 0 2px rgba(47, 128, 237, 0.25)' },
        },
      }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon sx={{ color: 'text.secondary' }} />
          </InputAdornment>
        ),
        endAdornment: value ? (
          <InputAdornment position="end">
            <IconButton size="small" onClick={() => onChange('')} aria-label="Очистить">
              <CloseIcon fontSize="small" />
            </IconButton>
          </InputAdornment>
        ) : null,
      }}
    />
  )
}

