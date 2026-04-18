import { Tab, Tabs } from '@mui/material'
import type { CreateOrderTabValue } from '../types'

interface OrderTabsProps {
  value: CreateOrderTabValue
  onChange: (tab: CreateOrderTabValue) => void
}

export function OrderTabs({ value, onChange }: OrderTabsProps) {
  return (
    <Tabs
      value={value}
      onChange={(_, v: CreateOrderTabValue) => onChange(v)}
      variant="scrollable"
      scrollButtons="auto"
      sx={{
        borderBottom: 1,
        borderColor: 'divider',
        mb: 2,
        minHeight: 42,
        '& .MuiTab-root': {
          minHeight: 42,
          py: 1,
          px: 2,
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '0.875rem',
        },
        '& .MuiTabs-indicator': {
          height: 2,
        },
      }}
    >
      <Tab label="Основное" value="main" />
      <Tab label="Имущество" value="items" />
      <Tab label="Прикрепленные файлы" value="files" />
    </Tabs>
  )
}
