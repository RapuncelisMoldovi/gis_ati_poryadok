import {
  Box,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material'
import type { CreateOrderDraft, CreateOrderPurposeCode } from '../types'
import { MOCK_PARTICIPANTS, PURPOSE_OPTIONS } from '../mockData'

interface OrderMainTabProps {
  draft: CreateOrderDraft
  onChange: (patch: Partial<CreateOrderDraft>) => void
}

export function OrderMainTab({ draft, onChange }: OrderMainTabProps) {
  const set = <K extends keyof CreateOrderDraft>(key: K, v: CreateOrderDraft[K]) => onChange({ [key]: v } as Partial<CreateOrderDraft>)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Card variant="outlined" sx={{ borderColor: '#e6edf5', boxShadow: 1, borderRadius: 2 }}>
        <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
          <Typography variant="subtitle2" fontWeight={600} color="primary.dark" sx={{ mb: 2 }}>
            Основные данные
          </Typography>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
              gap: 2,
            }}
          >
            <FormControl fullWidth size="small" required>
              <InputLabel>Цель операции</InputLabel>
              <Select
                label="Цель операции"
                value={draft.purpose}
                onChange={(e) => set('purpose', e.target.value as CreateOrderPurposeCode | '')}
              >
                {PURPOSE_OPTIONS.map((o) => (
                  <MenuItem key={o.value} value={o.value}>
                    {o.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              required
              size="small"
              label="Основание"
              fullWidth
              value={draft.basis}
              onChange={(e) => set('basis', e.target.value)}
            />
            <TextField
              required
              size="small"
              label="Наименование"
              fullWidth
              value={draft.name}
              onChange={(e) => set('name', e.target.value)}
            />
            <TextField size="small" label="Номер" fullWidth value={draft.number} onChange={(e) => set('number', e.target.value)} />
            <TextField size="small" type="date" label="Дата" fullWidth value={draft.date} onChange={(e) => set('date', e.target.value)} InputLabelProps={{ shrink: true }} />
            <TextField
              size="small"
              type="date"
              label="Действителен до"
              fullWidth
              value={draft.validUntil}
              onChange={(e) => set('validUntil', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <Box sx={{ gridColumn: { xs: '1', md: '1 / -1' } }}>
              <TextField size="small" label="Комментарий" fullWidth multiline minRows={2} value={draft.comment} onChange={(e) => set('comment', e.target.value)} />
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ borderColor: '#e6edf5', boxShadow: 1, borderRadius: 2 }}>
        <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
          <Typography variant="subtitle2" fontWeight={600} color="primary.dark" sx={{ mb: 2 }}>
            Участники
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <FormControl fullWidth size="small" required>
              <InputLabel>Отправитель</InputLabel>
              <Select label="Отправитель" value={draft.sender} onChange={(e) => set('sender', e.target.value)}>
                {MOCK_PARTICIPANTS.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth size="small" required>
              <InputLabel>Получатель</InputLabel>
              <Select label="Получатель" value={draft.receiver} onChange={(e) => set('receiver', e.target.value)}>
                {MOCK_PARTICIPANTS.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
