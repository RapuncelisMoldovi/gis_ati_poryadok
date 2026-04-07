import { Box, Button, TextField } from '@mui/material'
import AddIcon from '@mui/icons-material/Add'

interface OrgToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  onAddClick: () => void
}

export function OrgToolbar({ search, onSearchChange, onAddClick }: OrgToolbarProps) {
  return (
    <Box
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 3,
        bgcolor: '#f6f8fb',
        borderBottom: '1px solid #e6edf5',
        py: 1.5,
      }}
    >
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={onAddClick}>
          Добавить
        </Button>
        <TextField
          size="small"
          placeholder="Поиск по названию"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          sx={{ minWidth: 300, flex: 1 }}
        />
      </Box>
    </Box>
  )
}
