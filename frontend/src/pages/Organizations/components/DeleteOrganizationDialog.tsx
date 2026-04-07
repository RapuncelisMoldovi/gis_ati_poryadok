import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material'

interface DeleteOrganizationDialogProps {
  open: boolean
  /** Наименование (name) */
  entityName: string
  loading?: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function DeleteOrganizationDialog({
  open,
  entityName,
  loading = false,
  onCancel,
  onConfirm,
}: DeleteOrganizationDialogProps) {
  return (
    <Dialog open={open} onClose={loading ? undefined : onCancel} maxWidth="sm" fullWidth>
      <DialogTitle>Удаление</DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ lineHeight: 1.6 }}>
          Вы действительно хотите удалить «{entityName}»? Все данные о закрепленных подразделениях,
          имуществе и операциях будут утрачены.
        </Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onCancel} disabled={loading} color="inherit">
          Отмена
        </Button>
        <Button
          color="error"
          variant="contained"
          onClick={onConfirm}
          disabled={loading}
          startIcon={loading ? <CircularProgress color="inherit" size={18} /> : undefined}
        >
          Удалить
        </Button>
      </DialogActions>
    </Dialog>
  )
}
