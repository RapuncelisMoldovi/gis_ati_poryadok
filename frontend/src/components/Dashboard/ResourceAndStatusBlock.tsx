import { Box, Card, CardContent, Typography, LinearProgress, Skeleton } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import type { ResourceAnalytics as ResourceAnalyticsType, StatusDistribution } from '../../api/dashboard'
import { palette } from '../../theme'

const statusColorMap: Record<string, string> = {
  in_use: palette.status.inUse,
  in_repair: palette.status.inRepair,
  expiring: palette.status.expiring,
  written_off: palette.status.writtenOff,
}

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
        <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ px: 1 }}>
          Ресурс на исходе
        </Typography>
        <Typography variant="h4" fontWeight={700} color="primary.dark">
          {value}%
        </Typography>
      </Box>
    </Box>
  )
}

export interface ResourceAndStatusBlockProps {
  analytics: ResourceAnalyticsType | null
  statusDistribution: StatusDistribution[]
  loading: boolean
}

export function ResourceAndStatusBlock({
  analytics,
  statusDistribution,
  loading,
}: ResourceAndStatusBlockProps) {
  const displayPercent = analytics ? Math.round(analytics.expiringPercent) : 0

  return (
    <Card variant="outlined" sx={{ borderRadius: 2, boxShadow: 1 }}>
      <CardContent>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2, color: 'text.primary' }}>
          Аналитика ресурса
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { md: 'flex-start' },
            gap: 4,
          }}
        >
          {/* Левая половина — донат */}
          <Box sx={{ display: 'flex', justifyContent: 'center', flexShrink: 0 }}>
            {loading ? (
              <Skeleton variant="circular" width={160} height={160} />
            ) : (
              <DonutChart value={displayPercent} />
            )}
          </Box>
          {/* Правая половина — состояние имущества */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="subtitle2"
              fontWeight={600}
              sx={{ mb: 2, color: 'primary.dark' }}
            >
              Состояние имущества
            </Typography>
            {loading ? (
              <Skeleton variant="rectangular" height={140} sx={{ borderRadius: 1 }} />
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                {statusDistribution.map((item) => (
                  <Box key={item.status}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                      <Typography variant="body2" color="text.secondary">
                        {item.label}
                      </Typography>
                      <Typography variant="body2" fontWeight={600}>
                        {item.percent}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={item.percent}
                      sx={{
                        height: 10,
                        borderRadius: 5,
                        bgcolor: `${statusColorMap[item.status] ?? palette.primary.main}30`,
                        '& .MuiLinearProgress-bar': {
                          bgcolor: statusColorMap[item.status] ?? palette.primary.main,
                          borderRadius: 5,
                        },
                      }}
                    />
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}
