import { Box, Tab, Tabs } from '@mui/material'

export type WarehouseCardTab = 'info' | 'history'

interface WarehouseTabsProps {
  value: WarehouseCardTab
  onChange: (tab: WarehouseCardTab) => void
}

export function WarehouseTabs({ value, onChange }: WarehouseTabsProps) {
  return (
    <Box sx={{ borderBottom: 1, borderColor: '#e6edf5', bgcolor: 'background.paper', px: 2 }}>
      <Tabs value={value} onChange={(_, tab: WarehouseCardTab) => onChange(tab)}>
        <Tab value="info" label="Информация" />
        <Tab value="history" label="История" />
      </Tabs>
    </Box>
  )
}
