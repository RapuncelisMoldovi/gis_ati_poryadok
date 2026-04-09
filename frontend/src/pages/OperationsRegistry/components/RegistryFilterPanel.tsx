import { Box, Button, FormControl, InputLabel, MenuItem, Radio, RadioGroup, FormControlLabel, Select, TextField, Typography } from '@mui/material'
import FilterListIcon from '@mui/icons-material/FilterList'
import { SubdivisionTree } from '../../Assets/components/SubdivisionTree'
import type { SubdivisionNode } from '../../Assets/types'
import type { OperationStatus, OperationType, RegistryFilters, TreeNode } from '../types'

interface RegistryFilterPanelProps {
  open: boolean
  onToggleOpen: () => void
  filters: RegistryFilters
  onChange: (next: RegistryFilters) => void
  onReset: () => void
  tree: TreeNode[]
}

export function RegistryFilterPanel({
  open,
  onToggleOpen,
  filters,
  onChange,
  onReset,
  tree,
}: RegistryFilterPanelProps) {
  const toSubdivisionNodes = (nodes: TreeNode[], parentId: string | null = null): SubdivisionNode[] =>
    nodes.map((node) => ({
      id: node.id,
      name: node.name,
      responsible: '',
      parentId,
      children: toSubdivisionNodes(node.children, node.id),
    }))

  const subdivisionTree = toSubdivisionNodes(tree)

  const set = <K extends keyof RegistryFilters>(key: K, value: RegistryFilters[K]) =>
    onChange({ ...filters, [key]: value })

  return (
    <Box sx={{ width: open ? 280 : 48, flexShrink: 0, transition: 'width 200ms', display: { xs: 'none', lg: 'block' } }}>
      <Button
        fullWidth
        startIcon={<FilterListIcon />}
        onClick={onToggleOpen}
        sx={{ justifyContent: open ? 'flex-start' : 'center', mb: 1 }}
      >
        {open ? 'Фильтры' : ''}
      </Button>
      {open && (
        <Box sx={{ bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1, p: 2, border: 1, borderColor: '#e6edf5' }}>
          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel>Тип операции</InputLabel>
            <Select value={filters.type} label="Тип операции" onChange={(e) => set('type', e.target.value as OperationType | '')}>
              <MenuItem value="">Все</MenuItem>
              <MenuItem value="transfer">Передача</MenuItem>
              <MenuItem value="receive">Прием</MenuItem>
              <MenuItem value="writeoff">Списание</MenuItem>
              <MenuItem value="install">Установка</MenuItem>
              <MenuItem value="withdraw">Изъятие</MenuItem>
              <MenuItem value="category_change">Изменение категории</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth size="small" sx={{ mb: 2 }}>
            <InputLabel>Статус</InputLabel>
            <Select value={filters.status} label="Статус" onChange={(e) => set('status', e.target.value as OperationStatus | '')}>
              <MenuItem value="">Все</MenuItem>
              <MenuItem value="draft">Черновик</MenuItem>
              <MenuItem value="on_approval">На согласовании</MenuItem>
              <MenuItem value="ready">Готов</MenuItem>
              <MenuItem value="conducted">Проведен</MenuItem>
              <MenuItem value="cancelled">Отменен</MenuItem>
            </Select>
          </FormControl>

          <Typography variant="caption" color="text.secondary">Подразделение отправитель</Typography>
          <Box sx={{ maxHeight: 180, overflow: 'auto', border: '1px solid #e6edf5', borderRadius: 1, mb: 2, mt: 0.5, p: 0.5 }}>
            <RadioGroup
              value={filters.senderSubdivisionId}
              onChange={(e) => set('senderSubdivisionId', e.target.value)}
              sx={{ mb: 1 }}
            >
              <FormControlLabel value="" control={<Radio size="small" />} label="Все подразделения" />
            </RadioGroup>
            <SubdivisionTree nodes={subdivisionTree} selectedId={filters.senderSubdivisionId || null} onSelect={(id) => set('senderSubdivisionId', id)} />
          </Box>

          <Typography variant="caption" color="text.secondary">Подразделение получатель</Typography>
          <Box sx={{ maxHeight: 180, overflow: 'auto', border: '1px solid #e6edf5', borderRadius: 1, mb: 2, mt: 0.5, p: 0.5 }}>
            <RadioGroup
              value={filters.receiverSubdivisionId}
              onChange={(e) => set('receiverSubdivisionId', e.target.value)}
              sx={{ mb: 1 }}
            >
              <FormControlLabel value="" control={<Radio size="small" />} label="Все подразделения" />
            </RadioGroup>
            <SubdivisionTree nodes={subdivisionTree} selectedId={filters.receiverSubdivisionId || null} onSelect={(id) => set('receiverSubdivisionId', id)} />
          </Box>

          <Typography variant="caption" color="text.secondary">Период</Typography>
          <TextField size="small" type="date" fullWidth sx={{ mt: 0.5, mb: 1 }} value={filters.dateFrom} onChange={(e) => set('dateFrom', e.target.value)} />
          <TextField size="small" type="date" fullWidth sx={{ mb: 2 }} value={filters.dateTo} onChange={(e) => set('dateTo', e.target.value)} />

          <TextField size="small" label="Автор" fullWidth sx={{ mb: 2 }} value={filters.author} onChange={(e) => set('author', e.target.value)} />

          <Button fullWidth variant="outlined" onClick={onReset}>Сбросить фильтры</Button>
        </Box>
      )}
    </Box>
  )
}

