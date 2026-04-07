import { useEffect, useState } from 'react'
import { Box, Chip, Typography } from '@mui/material'
import type { OrgUnitItem, WarehouseItem } from '../types'
import { WarehouseTabs, type WarehouseCardTab } from './WarehouseTabs'

interface WarehouseCardProps {
  warehouse: WarehouseItem
  orgUnit: OrgUnitItem | null
}

export function WarehouseCard({ warehouse, orgUnit }: WarehouseCardProps) {
  const [tab, setTab] = useState<WarehouseCardTab>('info')

  useEffect(() => {
    setTab('info')
  }, [warehouse.id])

  const hideSecondary = orgUnit?.type === 'SERVICE' && warehouse.type === 'Локальный'
  const showCity = !hideSecondary

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 2,
          bgcolor: 'background.paper',
          borderBottom: '1px solid #e6edf5',
          px: 2,
          py: 1.5,
        }}
      >
        <Typography variant="h6" color="primary.dark">
          {warehouse.name}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
          <Chip label={warehouse.status} color={warehouse.status === 'Онлайн' ? 'success' : 'default'} size="small" />
          <Chip label="Склад" variant="outlined" size="small" />
          {showCity && <Chip label={warehouse.city} size="small" />}
        </Box>
        <Box sx={{ mt: 1 }}>
          <WarehouseTabs value={tab} onChange={setTab} />
        </Box>
      </Box>

      <Box sx={{ overflowY: 'auto', minHeight: 0 }}>
        {tab === 'info' && (
          <Box sx={{ p: 2, display: 'grid', gridTemplateColumns: '170px 1fr', rowGap: 1.2, columnGap: 2 }}>
            <Typography color="text.secondary">Название</Typography>
            <Typography>{warehouse.name}</Typography>
            <Typography color="text.secondary">Тип</Typography>
            <Typography>Склад</Typography>
            <Typography color="text.secondary">Категория склада</Typography>
            <Typography>{warehouse.type}</Typography>
            <Typography color="text.secondary">Почтовый адрес</Typography>
            <Typography>{warehouse.fullAddress?.trim() ? warehouse.fullAddress : '—'}</Typography>
            <Typography color="text.secondary">Руководитель</Typography>
            <Typography>{warehouse.leader}</Typography>
            <Typography color="text.secondary">Номер телефона</Typography>
            <Typography>{warehouse.phone?.trim() ? warehouse.phone : '—'}</Typography>
            <Typography color="text.secondary">Описание</Typography>
            <Typography>{warehouse.description}</Typography>
            <Typography color="text.secondary">Довольствующий орган</Typography>
            <Typography>{orgUnit?.name ?? '—'}</Typography>
          </Box>
        )}

        {tab === 'history' && (
          <Box sx={{ p: 2 }}>
            <Typography color="text.secondary">
              История изменений склада появится после подключения backend API.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  )
}
