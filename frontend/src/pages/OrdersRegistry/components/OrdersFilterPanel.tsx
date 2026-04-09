import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  FormControlLabel,
  Select,
  TextField,
  Typography,
} from '@mui/material'
import FilterListIcon from '@mui/icons-material/FilterList'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { useTheme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'
import { SubdivisionTree } from '../../Assets/components/SubdivisionTree'
import type { SubdivisionNode } from '../../Assets/types'
import type { OrderDepartment, OrderPurposeCode, OrderRegistryFilters, TreeNode } from '../types'
import { ORDER_PURPOSE_LABELS } from '../mockData'

const PURPOSE_CODES = Object.keys(ORDER_PURPOSE_LABELS) as OrderPurposeCode[]

interface OrdersFilterPanelProps {
  open: boolean
  onToggleOpen: () => void
  filters: OrderRegistryFilters
  onChange: (next: OrderRegistryFilters) => void
  onReset: () => void
  tree: TreeNode[]
}

export function OrdersFilterPanel({
  open,
  onToggleOpen,
  filters,
  onChange,
  onReset,
  tree,
}: OrdersFilterPanelProps) {
  const theme = useTheme()
  const isLgUp = useMediaQuery(theme.breakpoints.up('lg'))

  const toSubdivisionNodes = (nodes: TreeNode[], parentId: string | null = null): SubdivisionNode[] =>
    nodes.map((node) => ({
      id: node.id,
      name: node.name,
      responsible: '',
      parentId,
      children: toSubdivisionNodes(node.children, node.id),
    }))

  const subdivisionTree = toSubdivisionNodes(tree)

  const set = <K extends keyof OrderRegistryFilters>(key: K, value: OrderRegistryFilters[K]) =>
    onChange({ ...filters, [key]: value })

  const fields = (
    <>
      <FormControl fullWidth size="small" sx={{ mb: 2 }}>
        <InputLabel>Цель операции</InputLabel>
        <Select
          value={filters.purposeCode}
          label="Цель операции"
          onChange={(e) => set('purposeCode', e.target.value as OrderPurposeCode | '')}
        >
          <MenuItem value="">Все</MenuItem>
          {PURPOSE_CODES.map((code) => (
            <MenuItem key={code} value={code}>
              {ORDER_PURPOSE_LABELS[code]}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl fullWidth size="small" sx={{ mb: 2 }}>
        <InputLabel>Отдел</InputLabel>
        <Select
          value={filters.department === '' ? '' : String(filters.department)}
          label="Отдел"
          onChange={(e) => {
            const v = e.target.value
            set('department', v === '' ? '' : (Number(v) as OrderDepartment))
          }}
        >
          <MenuItem value="">Все отделы</MenuItem>
          <MenuItem value="1">1 отдел</MenuItem>
          <MenuItem value="2">2 отдел</MenuItem>
          <MenuItem value="3">3 отдел</MenuItem>
        </Select>
      </FormControl>

      <Typography variant="caption" color="text.secondary">
        Отправитель
      </Typography>
      <Box sx={{ maxHeight: 180, overflow: 'auto', border: '1px solid #e6edf5', borderRadius: 1, mb: 2, mt: 0.5, p: 0.5 }}>
        <RadioGroup value={filters.senderSubdivisionId} onChange={(e) => set('senderSubdivisionId', e.target.value)} sx={{ mb: 1 }}>
          <FormControlLabel value="" control={<Radio size="small" />} label="Все подразделения" />
        </RadioGroup>
        <SubdivisionTree nodes={subdivisionTree} selectedId={filters.senderSubdivisionId || null} onSelect={(id) => set('senderSubdivisionId', id)} />
      </Box>

      <Typography variant="caption" color="text.secondary">
        Получатель
      </Typography>
      <Box sx={{ maxHeight: 180, overflow: 'auto', border: '1px solid #e6edf5', borderRadius: 1, mb: 2, mt: 0.5, p: 0.5 }}>
        <RadioGroup value={filters.receiverSubdivisionId} onChange={(e) => set('receiverSubdivisionId', e.target.value)} sx={{ mb: 1 }}>
          <FormControlLabel value="" control={<Radio size="small" />} label="Все подразделения" />
        </RadioGroup>
        <SubdivisionTree nodes={subdivisionTree} selectedId={filters.receiverSubdivisionId || null} onSelect={(id) => set('receiverSubdivisionId', id)} />
      </Box>

      <Typography variant="caption" color="text.secondary">
        Период
      </Typography>
      <TextField size="small" type="date" fullWidth sx={{ mt: 0.5, mb: 1 }} value={filters.dateFrom} onChange={(e) => set('dateFrom', e.target.value)} />
      <TextField size="small" type="date" fullWidth sx={{ mb: 2 }} value={filters.dateTo} onChange={(e) => set('dateTo', e.target.value)} />

      <TextField size="small" label="Автор" fullWidth sx={{ mb: 2 }} value={filters.author} onChange={(e) => set('author', e.target.value)} />

      <Button fullWidth variant="outlined" onClick={onReset}>
        Сбросить фильтры
      </Button>
    </>
  )

  if (!isLgUp) {
    return (
      <Accordion defaultExpanded disableGutters sx={{ bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1, border: 1, borderColor: '#e6edf5', '&:before': { display: 'none' } }}>
        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FilterListIcon color="primary" />
            <Typography fontWeight={600}>Фильтры</Typography>
          </Box>
        </AccordionSummary>
        <AccordionDetails sx={{ pt: 0, px: 2, pb: 2 }}>
          {fields}
        </AccordionDetails>
      </Accordion>
    )
  }

  return (
    <Box sx={{ width: open ? 280 : 48, flexShrink: 0, transition: 'width 200ms' }}>
      <Button fullWidth startIcon={<FilterListIcon />} onClick={onToggleOpen} sx={{ justifyContent: open ? 'flex-start' : 'center', mb: 1 }}>
        {open ? 'Фильтры' : ''}
      </Button>
      {open && (
        <Box sx={{ bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1, p: 2, border: 1, borderColor: '#e6edf5' }}>
          {fields}
        </Box>
      )}
    </Box>
  )
}
