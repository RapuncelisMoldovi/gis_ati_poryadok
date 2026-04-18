import { IconButton, List, ListItem, ListItemIcon, ListItemText, Typography } from '@mui/material'
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import type { CreateOrderFileRow } from '../types'

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} КБ`
  return `${bytes} Б`
}

interface OrderFilesListProps {
  files: CreateOrderFileRow[]
  onRemove: (id: string) => void
}

export function OrderFilesList({ files, onRemove }: OrderFilesListProps) {
  if (files.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
        Файлы не прикреплены
      </Typography>
    )
  }

  return (
    <List dense disablePadding sx={{ border: '1px solid #e6edf5', borderRadius: 2, bgcolor: 'background.paper' }}>
      {files.map((f) => (
        <ListItem
          key={f.id}
          secondaryAction={
            <IconButton edge="end" size="small" aria-label="Удалить файл" onClick={() => onRemove(f.id)} color="error">
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          }
          sx={{
            py: 0.75,
            borderBottom: '1px solid #eef2f7',
            '&:last-child': { borderBottom: 'none' },
            '&:hover': { bgcolor: '#f8fbff' },
          }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <InsertDriveFileOutlinedIcon fontSize="small" color="action" />
          </ListItemIcon>
          <ListItemText
            primary={f.name}
            secondary={formatSize(f.size)}
            primaryTypographyProps={{ variant: 'body2', noWrap: true }}
            secondaryTypographyProps={{ variant: 'caption' }}
          />
        </ListItem>
      ))}
    </List>
  )
}
