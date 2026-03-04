import { Box, Card, CardContent, Typography, LinearProgress, Skeleton } from '@mui/material'
import type { StatusDistribution } from '../../api/dashboard'
import { palette } from '../../theme'

const statusColorMap: Record<string, string> = {
  in_use: palette.status.inUse,
  in_repair: palette.status.inRepair,
  expiring: palette.status.expiring,
  written_off: palette.status.writtenOff,
}

export interface AssetStatusBarsProps {
  statusDistribution: StatusDistribution[]
  loading: boolean
}

export function AssetStatusBars({ statusDistribution, loading }: AssetStatusBarsProps) {
  return (
    <Card variant="outlined" sx={{ height: '100%', borderRadius: 2 }}>
      <CardContent>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2, color: 'text.primary' }}>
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
      </CardContent>
    </Card>
  )
}
