import { useMemo } from 'react'
import { Box, Card, CardContent, Typography } from '@mui/material'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { SubdivisionTree } from '../components/SubdivisionTree'
import { getSubdivisionTree } from '../mockData'
import {
  getAnalyticsKpi,
  getSubdivisionHeatmap,
  getResourceDistribution,
  getCategoryDistribution,
  getTopProblematic,
} from '../mockData'

const CATEGORY_COLORS = ['#4DA6FF', '#1E5CB3', '#93C5FD', '#FFA940', '#FF4D4F']

export function AnalyticsView() {
  const kpi = useMemo(() => getAnalyticsKpi(), [])
  const heatmap = useMemo(() => getSubdivisionHeatmap(), [])
  const resourceData = useMemo(() => getResourceDistribution(), [])
  const categoryData = useMemo(() => getCategoryDistribution(), [])
  const topProblematic = useMemo(() => getTopProblematic(5), [])
  const tree = useMemo(() => getSubdivisionTree(), [])

  const heatmapMap = useMemo(() => {
    const m: Record<string, number> = {}
    heatmap.forEach((h) => { m[h.id] = h.problemRatio })
    return m
  }, [heatmap])

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
        <Card sx={{ minWidth: 140, borderRadius: 2 }}>
          <CardContent>
            <Typography variant="caption" color="text.secondary">Общее количество</Typography>
            <Typography variant="h5">{kpi.total}</Typography>
          </CardContent>
        </Card>
        <Card sx={{ minWidth: 140, borderRadius: 2 }}>
          <CardContent>
            <Typography variant="caption" color="text.secondary">Без движения &gt; 1 года</Typography>
            <Typography variant="h5">{kpi.noMovementOverYear}</Typography>
          </CardContent>
        </Card>
        <Card sx={{ minWidth: 140, borderRadius: 2 }}>
          <CardContent>
            <Typography variant="caption" color="text.secondary">Подлежит списанию</Typography>
            <Typography variant="h5" color="error.main">{kpi.toWriteOff}</Typography>
          </CardContent>
        </Card>
        <Card sx={{ minWidth: 140, borderRadius: 2 }}>
          <CardContent>
            <Typography variant="caption" color="text.secondary">В ремонте</Typography>
            <Typography variant="h5" color="warning.main">{kpi.inRepair}</Typography>
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <Box
          sx={{
            width: 280,
            flexShrink: 0,
            display: { xs: 'none', lg: 'block' },
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 2,
            border: 1,
            borderColor: 'divider',
            p: 2,
          }}
        >
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
            Подразделения (heatmap)
          </Typography>
          <SubdivisionTree nodes={tree} selectedId={null} onSelect={() => {}} heatmap={heatmapMap} />
        </Box>

        <Box sx={{ flex: 1, minWidth: 300, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Card sx={{ borderRadius: 2 }}>
            <CardContent>
              <Typography variant="subtitle2" sx={{ mb: 2 }}>Распределение по ресурсу</Typography>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={resourceData}>
                  <XAxis dataKey="range" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4DA6FF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Card sx={{ flex: 1, minWidth: 240, borderRadius: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" sx={{ mb: 2 }}>По категориям</Typography>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={70}
                      label={({ name }) => name}
                    >
                      {categoryData.map((_, i) => (
                        <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card sx={{ flex: 1, minWidth: 240, borderRadius: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" sx={{ mb: 2 }}>Топ проблемных номенклатур</Typography>
                <Box component="ul" sx={{ m: 0, pl: 2 }}>
                  {topProblematic.map((r, i) => (
                    <li key={i}>
                      <Typography variant="body2">{r.name} ({r.code}) — &lt;30%: {r.under30}</Typography>
                    </li>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Box>
    </Box>
  )
}
