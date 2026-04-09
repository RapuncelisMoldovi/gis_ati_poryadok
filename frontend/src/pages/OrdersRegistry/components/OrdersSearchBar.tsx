import { IconButton, InputAdornment, TextField } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import CloseIcon from '@mui/icons-material/Close'

interface OrdersSearchBarProps {
  value: string
  onChange: (value: string) => void
}

export function OrdersSearchBar({ value, onChange }: OrdersSearchBarProps) {
  return (
    <TextField
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Поиск по номеру наряда, наименованию, подразделению, имуществу"
      size="small"
      fullWidth
      sx={{
        maxWidth: 640,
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
