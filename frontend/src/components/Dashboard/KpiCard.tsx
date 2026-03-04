import { Card, CardContent, Typography, Box } from '@mui/material'
import { ReactNode } from 'react'

export type KpiCardVariant = 'primary' | 'inRepair' | 'expiring' | 'writtenOff'

export interface KpiCardProps {
  title: string
  value: number
  icon: ReactNode
  variant: KpiCardVariant
  formatValue?: (n: number) => string
}

// Фон карточек (ещё на 1 тон светлее)
const variantStyles: Record<
  KpiCardVariant,
  { bgcolor: string; boxShadow: string }
> = {
  primary: {
    bgcolor: '#3B7BEB',
    boxShadow: '0 4px 12px rgba(59, 123, 235, 0.35)',
  },
  inRepair: {
    bgcolor: '#E09A40',
    boxShadow: '0 4px 12px rgba(224, 154, 64, 0.35)',
  },
  expiring: {
    bgcolor: '#E05557',
    boxShadow: '0 4px 12px rgba(224, 85, 87, 0.35)',
  },
  writtenOff: {
    bgcolor: '#AFAFAF',
    boxShadow: '0 4px 12px rgba(175, 175, 175, 0.35)',
  },
}

export function KpiCard({
  title,
  value,
  icon,
  variant,
  formatValue = (n) => n.toLocaleString('ru-RU'),
}: KpiCardProps) {
  const styles = variantStyles[variant]

  return (
    <Card
      sx={{
        bgcolor: styles.bgcolor,
        color: '#fff',
        borderRadius: 2,
        boxShadow: styles.boxShadow,
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 6px 16px rgba(0,0,0,0.12)',
        },
      }}
    >
      <CardContent>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 1,
          }}
        >
          <Typography variant="body2" sx={{ color: '#fff', opacity: 0.95 }}>
            {title}
          </Typography>
          <Box sx={{ color: '#fff', opacity: 0.95, '& .MuiSvgIcon-root': { fontSize: 28 } }}>
            {icon}
          </Box>
        </Box>
        <Typography variant="h4" fontWeight={700} sx={{ color: '#fff' }}>
          {formatValue(value)}
        </Typography>
      </CardContent>
    </Card>
  )
}
