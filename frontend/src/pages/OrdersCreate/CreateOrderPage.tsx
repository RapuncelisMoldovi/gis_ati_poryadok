import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Box, Button, Typography } from '@mui/material'
import { OrderTabs } from './components/OrderTabs'
import { OrderMainTab } from './components/OrderMainTab'
import { OrderItemsTab } from './components/OrderItemsTab'
import { OrderFilesTab } from './components/OrderFilesTab'
import type { CreateOrderDraft, CreateOrderFileRow, CreateOrderItemRow, CreateOrderTabValue } from './types'
import { MOCK_INITIAL_FILES, MOCK_INITIAL_ITEMS, MOCK_INITIAL_ORDER } from './mockData'

function nextId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function CreateOrderPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<CreateOrderTabValue>('main')
  const [draft, setDraft] = useState<CreateOrderDraft>(MOCK_INITIAL_ORDER)
  const [items, setItems] = useState<CreateOrderItemRow[]>(MOCK_INITIAL_ITEMS)
  const [files, setFiles] = useState<CreateOrderFileRow[]>(MOCK_INITIAL_FILES)

  const patchDraft = useCallback((patch: Partial<CreateOrderDraft>) => {
    setDraft((d) => ({ ...d, ...patch }))
  }, [])

  const saveDraft = useCallback(() => {
    // mock: без backend
    console.info('[mock] Сохранить черновик', { draft, items, files })
  }, [draft, items, files])

  const submitForApproval = useCallback(() => {
    console.info('[mock] Отправить на согласование', { draft, items, files })
  }, [draft, items, files])

  const onQtyChange = useCallback((id: string, qty: number) => {
    setItems((prev) => prev.map((r) => (r.id === id ? { ...r, qty } : r)))
  }, [])

  const onItemCommentChange = useCallback((id: string, comment: string) => {
    setItems((prev) => prev.map((r) => (r.id === id ? { ...r, comment } : r)))
  }, [])

  const onRemoveItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((r) => r.id !== id))
  }, [])

  const onAddItem = useCallback(() => {
    setItems((prev) => [
      ...prev,
      {
        id: nextId('it'),
        name: 'Новая позиция',
        nomenclature: '—',
        category: '—',
        qty: 1,
        comment: '',
      },
    ])
  }, [])

  const onPickFromStock = useCallback(() => {
    console.info('[mock] Подбор из остатков')
  }, [])

  const onAddFiles = useCallback((fileList: File[]) => {
    if (!fileList.length) return
    const base = Date.now()
    setFiles((prev) => [
      ...prev,
      ...fileList.map((file, i) => ({
        id: `f-${base}-${i}`,
        name: file.name,
        size: file.size,
        url: URL.createObjectURL(file),
      })),
    ])
  }, [])

  const onRemoveFile = useCallback((id: string) => {
    setFiles((prev) => {
      const row = prev.find((f) => f.id === id)
      if (row?.url.startsWith('blob:')) URL.revokeObjectURL(row.url)
      return prev.filter((f) => f.id !== id)
    })
  }, [])

  const footerBar = (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'flex-end',
        gap: 1,
        maxWidth: 1200,
        mx: 'auto',
        width: '100%',
        px: { xs: 1.5, sm: 2 },
        py: 1.25,
      }}
    >
      <Button variant="text" color="inherit" onClick={() => navigate('/orders/registry')} sx={{ mr: { xs: 0, sm: 'auto' }, width: { xs: '100%', sm: 'auto' } }}>
        Отмена
      </Button>
      <Button variant="outlined" onClick={saveDraft}>
        Сохранить черновик
      </Button>
      <Button variant="contained" onClick={submitForApproval}>
        Отправить на согласование
      </Button>
    </Box>
  )

  return (
    <Box
      sx={{
        minHeight: '100%',
        bgcolor: '#f6f8fb',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          flex: 1,
          maxWidth: 1200,
          mx: 'auto',
          width: '100%',
          px: { xs: 1.5, sm: 2 },
          pt: { xs: 2, md: 3 },
          pb: 2,
        }}
      >
        <Box component="nav" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          <Link to="/dashboard" style={{ textDecoration: 'none' }}>
            <Typography component="span" variant="body2" color="text.secondary" sx={{ '&:hover': { color: 'primary.main' } }}>
              Главная
            </Typography>
          </Link>
          <Typography component="span" variant="body2" color="text.secondary">
            /
          </Typography>
          <Link to="/orders/registry" style={{ textDecoration: 'none' }}>
            <Typography component="span" variant="body2" color="text.secondary" sx={{ '&:hover': { color: 'primary.main' } }}>
              Распоряжения
            </Typography>
          </Link>
          <Typography component="span" variant="body2" color="text.secondary">
            /
          </Typography>
          <Typography variant="body2" fontWeight={600}>
            Сформировать
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'stretch', md: 'flex-start' },
            justifyContent: 'space-between',
            gap: 2,
            mb: 2,
          }}
        >
          <Typography variant="h5" fontWeight={600} color="primary.dark">
            Сформировать распоряжение
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: { xs: 'stretch', md: 'flex-end' } }}>
            <Button variant="outlined" size="medium" onClick={saveDraft} sx={{ flex: { xs: 1, md: 'none' } }}>
              Сохранить черновик
            </Button>
            <Button variant="contained" size="medium" onClick={submitForApproval} sx={{ flex: { xs: 1, md: 'none' } }}>
              Отправить на согласование
            </Button>
          </Box>
        </Box>

        <OrderTabs value={tab} onChange={setTab} />

        <Box sx={{ pb: 10 }}>
          {tab === 'main' && <OrderMainTab draft={draft} onChange={patchDraft} />}
          {tab === 'items' && (
            <OrderItemsTab
              items={items}
              onQtyChange={onQtyChange}
              onCommentChange={onItemCommentChange}
              onRemove={onRemoveItem}
              onAddRow={onAddItem}
              onPickFromStock={onPickFromStock}
            />
          )}
          {tab === 'files' && <OrderFilesTab files={files} onAddFiles={onAddFiles} onRemove={onRemoveFile} />}
        </Box>
      </Box>

      <Box
        sx={{
          position: 'sticky',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 8,
          mt: 'auto',
          width: '100%',
          bgcolor: 'background.paper',
          borderTop: '1px solid #e6edf5',
          boxShadow: '0 -4px 12px rgba(15, 23, 42, 0.06)',
        }}
      >
        {footerBar}
      </Box>
    </Box>
  )
}
