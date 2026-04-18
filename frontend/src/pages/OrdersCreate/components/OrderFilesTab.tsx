import { useRef } from 'react'
import { Box, Button, Paper, Typography } from '@mui/material'
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined'
import type { CreateOrderFileRow } from '../types'
import { OrderFilesList } from './OrderFilesList'

interface OrderFilesTabProps {
  files: CreateOrderFileRow[]
  onAddFiles: (files: File[]) => void
  onRemove: (id: string) => void
}

export function OrderFilesTab({ files, onAddFiles, onRemove }: OrderFilesTabProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFiles = (list: FileList | null) => {
    if (!list?.length) return
    onAddFiles(Array.from(list))
  }

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <Button variant="outlined" size="small" startIcon={<CloudUploadOutlinedIcon />} onClick={() => inputRef.current?.click()}>
          Загрузить файл
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          onChange={(e) => {
            handleFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </Box>

      <OrderFilesList files={files} onRemove={onRemove} />

      <Paper
        variant="outlined"
        onDragOver={(e) => {
          e.preventDefault()
          e.dataTransfer.dropEffect = 'copy'
        }}
        onDrop={(e) => {
          e.preventDefault()
          handleFiles(e.dataTransfer.files)
        }}
        sx={{
          mt: 2,
          p: 3,
          textAlign: 'center',
          borderStyle: 'dashed',
          borderColor: 'primary.light',
          bgcolor: '#f8fbff',
          borderRadius: 2,
          cursor: 'pointer',
          transition: 'border-color 0.15s, background 0.15s',
          '&:hover': { borderColor: 'primary.main', bgcolor: '#f0f6ff' },
        }}
        onClick={() => inputRef.current?.click()}
      >
        <CloudUploadOutlinedIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
        <Typography variant="body2" fontWeight={500}>
          Перетащите файлы сюда
        </Typography>
        <Typography variant="caption" color="text.secondary">
          или нажмите для выбора
        </Typography>
      </Paper>
    </Box>
  )
}
