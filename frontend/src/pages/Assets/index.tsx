import { Link } from 'react-router-dom'
import { Box, Button, Tab, Tabs, Typography } from '@mui/material'
import { AssetsStoreProvider, useAssetsStore } from './assetsStore'
import { AssetSearchBar } from './components/AssetSearchBar'
import { FilterChips } from './components/FilterChips'
import { ListView } from './views/ListView'
import { AnalyticsView } from './views/AnalyticsView'
import type { AssetsViewMode } from './types'

function AssetsContent() {
  const { state, setViewMode, setSearchQuery, clearFilters } = useAssetsStore()

  return (
    <Box sx={{ minHeight: '100%', bgcolor: 'background.default' }}>
      <Box sx={{ maxWidth: 1600, mx: 'auto', px: 2, py: 3 }}>
        <Box component="nav" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Link to="/dashboard" style={{ textDecoration: 'none' }}>
            <Typography component="span" variant="body2" color="text.secondary" sx={{ '&:hover': { color: 'primary.main' } }}>
              Главная
            </Typography>
          </Link>
          <Typography component="span" variant="body2" color="text.secondary">/</Typography>
          <Typography variant="body2" fontWeight={600} color="text.primary">Имущество</Typography>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, mb: 2 }}>
          <Typography variant="h5" fontWeight={600} color="primary.dark">
            Имущество
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
            <Button variant="contained" size="medium">Экспорт</Button>
            <Button variant="outlined" size="medium">Импорт</Button>
          </Box>
        </Box>

        <Tabs
          value={state.viewMode}
          onChange={(_, v: AssetsViewMode) => setViewMode(v)}
          sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}
        >
          <Tab label="Учет" value="list" />
          <Tab label="Аналитика" value="analytics" />
        </Tabs>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 2 }}>
          <AssetSearchBar value={state.searchQuery} onChange={setSearchQuery} />
          <Box sx={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: 1 }}>
            <FilterChips filters={state.filters} onClear={clearFilters} />
          </Box>
        </Box>

        {state.viewMode === 'list' && <ListView />}
        {state.viewMode === 'analytics' && <AnalyticsView />}
      </Box>
    </Box>
  )
}

export function Assets() {
  return (
    <AssetsStoreProvider>
      <AssetsContent />
    </AssetsStoreProvider>
  )
}
