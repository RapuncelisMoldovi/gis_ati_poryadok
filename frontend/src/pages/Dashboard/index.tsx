import { useEffect, useState } from 'react'
import { Box, Grid, Card, CardContent, Skeleton } from '@mui/material'
import {
  FlightTakeoff,
  Build,
  Schedule,
  WorkOutline,
} from '@mui/icons-material'
import {
  fetchDashboardKpi,
  fetchResourceAnalytics,
  fetchStatusDistribution,
  fetchLastOperations,
  type DashboardKpi as KpiType,
  type ResourceAnalytics as AnalyticsType,
  type StatusDistribution as StatusType,
  type LastOperation,
} from '../../api/dashboard'
import { palette } from '../../theme'
import { KpiCard } from '../../components/Dashboard/KpiCard'
import { ResourceAndStatusBlock } from '../../components/Dashboard/ResourceAndStatusBlock'
import { OperationsTable } from '../../components/Dashboard/OperationsTable'

const CONTENT_MAX_WIDTH = 1200

export function Dashboard() {
  const [kpi, setKpi] = useState<KpiType | null>(null)
  const [analytics, setAnalytics] = useState<AnalyticsType | null>(null)
  const [statusDistribution, setStatusDistribution] = useState<StatusType[]>([])
  const [operations, setOperations] = useState<LastOperation[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    Promise.all([
      fetchDashboardKpi(),
      fetchResourceAnalytics(),
      fetchStatusDistribution(),
      fetchLastOperations(10),
    ])
      .then(([kpiData, analyticsData, statusData, opsData]) => {
        if (!cancelled) {
          setKpi(kpiData)
          setAnalytics(analyticsData)
          setStatusDistribution(statusData)
          setOperations(opsData)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <Box
      sx={{
        minHeight: 'calc(100vh - 64px)',
        background: `linear-gradient(180deg, ${palette.primary.light}08 0%, transparent 120px)`,
        position: 'relative',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 140,
          background: `repeating-linear-gradient(
            90deg,
            transparent,
            transparent 40px,
            ${palette.primary.light}12 40px,
            ${palette.primary.light}12 80px
          )`,
          borderRadius: '0 0 24px 24px',
          opacity: 0.8,
        }}
      />
      <Box sx={{ position: 'relative', maxWidth: CONTENT_MAX_WIDTH, mx: 'auto', px: 3, py: 4 }}>
        <Box
          sx={{
            bgcolor: 'background.paper',
            borderRadius: 3,
            boxShadow: 2,
            p: 4,
            overflow: 'hidden',
          }}
        >
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {loading ? (
              [...Array(4)].map((_, i) => (
                <Grid item xs={12} sm={6} md={3} key={i}>
                  <Card variant="outlined" sx={{ borderRadius: 2 }}>
                    <CardContent>
                      <Skeleton variant="text" width="70%" height={24} />
                      <Skeleton variant="text" width="40%" height={40} />
                    </CardContent>
                  </Card>
                </Grid>
              ))
            ) : (
              <>
                <Grid item xs={12} sm={6} md={3}>
                  <KpiCard
                    title="Всего имущества"
                    value={kpi?.total ?? 0}
                    icon={<FlightTakeoff />}
                    variant="primary"
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <KpiCard
                    title="В ремонте"
                    value={kpi?.inRepair ?? 0}
                    icon={<Build />}
                    variant="inRepair"
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <KpiCard
                    title="С истекающим ресурсом"
                    value={kpi?.expiring ?? 0}
                    icon={<Schedule />}
                    variant="expiring"
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <KpiCard
                    title="Списано"
                    value={kpi?.writtenOff ?? 0}
                    icon={<WorkOutline />}
                    variant="writtenOff"
                  />
                </Grid>
              </>
            )}
          </Grid>

          <Grid container spacing={3}>
            <Grid item xs={12}>
              <ResourceAndStatusBlock
                analytics={analytics}
                statusDistribution={statusDistribution}
                loading={loading}
              />
            </Grid>
            <Grid item xs={12}>
              <OperationsTable operations={operations} loading={loading} />
            </Grid>
          </Grid>
        </Box>
      </Box>
    </Box>
  )
}
