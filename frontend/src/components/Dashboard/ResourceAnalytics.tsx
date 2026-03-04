import { Box, Card, CardContent, Typography, Skeleton } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import type { ResourceAnalytics as ResourceAnalyticsType } from '../../api/dashboard'

function DonutChart({ value, size = 160 }: { value: number; size?: number }) {
  const theme = useTheme()
  const r = (size - 12) / 2
  const circ = 2 * Math.PI * r
  const stroke = (value / 100) * circ
  const primaryMain = theme.palette.primary.main
  const primaryLight = theme.palette.primary.light

  return (
    <Box sx={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={primaryLight} strokeWidth={12} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={primaryMain}
          strokeWidth={12}
          strokeDasharray={`${stroke} ${circ}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Typography variant="h4" fontWeight={700} color="primary.dark">
          {value}%
        </Typography>
        <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ px: 1 }}>
          Ресурс на исходе
        </Typography>
      </Box>
    </Box>
  )
}

export interface ResourceAnalyticsProps {
  analytics: ResourceAnalyticsType | null
  loading: boolean
}

export function ResourceAnalytics({ analytics, loading }: ResourceAnalyticsProps) {
  const displayPercent = analytics ? Math.round(analytics.expiringPercent) : 0

  return (
    <Card variant="outlined" sx={{ height: '100%', borderRadius: 2 }}>
      <CardContent>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2, color: 'text.primary' }}>
          Аналитика ресурса
        </Typography>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <Skeleton variant="circular" width={160} height={160} />
          </Box>
        ) : (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
            <DonutChart value={displayPercent} />
          </Box>
        )}
      </CardContent>
    </Card>
  )
}
