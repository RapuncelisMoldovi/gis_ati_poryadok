import { useMemo, useState, useCallback, useEffect, useRef } from 'react'
import {
  fetchNomenclatureGroups,
  fetchNomenclatureList,
  NOMENCLATURE_PAGE_SIZE,
  type NomenclatureListItemDto,
} from '../../api/nomenclature'
import { Link } from 'react-router-dom'
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  RadioGroup,
  FormControlLabel,
  Radio,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Drawer,
  Button,
  IconButton,
  useMediaQuery,
  useTheme,
  CircularProgress,
  Pagination,
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import FilterListIcon from '@mui/icons-material/FilterList'
import CloseIcon from '@mui/icons-material/Close'
import AddIcon from '@mui/icons-material/Add'

type AvailabilityFilter = 'all' | 'has' | 'none'

interface NomenclatureItem {
  id: string
  number: string
  name: string
  unit: string
  quantity: number
  groupCode: string
  groupName: string
}

function mapDtoToItem(row: NomenclatureListItemDto): NomenclatureItem {
  return {
    id: String(row.id),
    number: row.nomenclature_number ?? '',
    name: row.name,
    unit: row.unit,
    quantity: row.quantity_in_system,
    groupCode: row.group_code ?? '',
    groupName: row.group_name ?? '',
  }
}

// Top search
function NomenclatureSearchBar(props: { value: string; onChange: (v: string) => void }) {
  const { value, onChange } = props
  return (
    <Box sx={{ maxWidth: 640, width: '100%' }}>
      <TextField
        fullWidth
        size="small"
        placeholder="Поиск по номеру или наименованию"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            bgcolor: 'background.paper',
          },
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: 'text.secondary', fontSize: 22 }} />
            </InputAdornment>
          ),
          endAdornment: value ? (
            <InputAdornment position="end">
              <IconButton size="small" onClick={() => onChange('')} aria-label="Очистить">
                <CloseIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ) : null,
        }}
      />
    </Box>
  )
}

// Left filters
interface FilterPanelProps {
  group: string
  availability: AvailabilityFilter
  groupOptions: { code: string; label: string }[]
  groupSelectDisabled?: boolean
  groupsError?: string | null
  onGroupChange: (code: string) => void
  onAvailabilityChange: (value: AvailabilityFilter) => void
}

const FILTER_SELECT_MENU_PAPER_SX = {
  width: { xs: 'calc(100vw - 32px)', md: 260 },
  maxWidth: { xs: 'calc(100vw - 32px)', md: 260 },
} as const

function FilterPanel({
  group,
  availability,
  groupOptions,
  groupSelectDisabled,
  groupsError,
  onGroupChange,
  onAvailabilityChange,
}: FilterPanelProps) {
  const menuClampCleanupRef = useRef<(() => void) | null>(null)

  const bindMenuPaperMaxHeight = useCallback((paper: HTMLElement) => {
    const apply = () => {
      const top = paper.getBoundingClientRect().top
      const vh = window.visualViewport?.height ?? window.innerHeight
      const margin = 8
      const maxH = Math.max(160, vh - top - margin)
      paper.style.maxHeight = `${maxH}px`
      paper.style.overflow = 'auto'
    }
    apply()
    menuClampCleanupRef.current?.()
    const onChange = () => apply()
    const vv = window.visualViewport
    vv?.addEventListener('resize', onChange)
    window.addEventListener('resize', onChange)
    window.addEventListener('scroll', onChange, true)
    menuClampCleanupRef.current = () => {
      vv?.removeEventListener('resize', onChange)
      window.removeEventListener('resize', onChange)
      window.removeEventListener('scroll', onChange, true)
    }
  }, [])

  /** Верх списка у нижней границы поля; высота ограничена низом экрана (прокрутка внутри списка). */
  const filterSelectMenuProps = useMemo(
    () => ({
      variant: 'menu' as const,
      anchorOrigin: { vertical: 'bottom' as const, horizontal: 'left' as const },
      transformOrigin: { vertical: 'top' as const, horizontal: 'left' as const },
      marginThreshold: null,
      PaperProps: {
        sx: FILTER_SELECT_MENU_PAPER_SX,
        ref: (el: HTMLDivElement | null) => {
          if (!el) {
            menuClampCleanupRef.current?.()
            menuClampCleanupRef.current = null
          }
        },
      },
      TransitionProps: {
        onEntered: (node: HTMLElement) => {
          bindMenuPaperMaxHeight(node)
        },
      },
    }),
    [bindMenuPaperMaxHeight],
  )
  const MARQUEE_THRESHOLD = 26

  return (
    <>
      {groupsError ? (
        <Typography variant="caption" color="error" sx={{ display: 'block', mb: 0.5 }}>
          {groupsError}
        </Typography>
      ) : null}
      <FormControl size="small" fullWidth disabled={groupSelectDisabled}>
        <InputLabel>Номенклатурная группа</InputLabel>
        <Select
          label="Номенклатурная группа"
          value={group}
          onChange={(e) => onGroupChange(e.target.value)}
          MenuProps={filterSelectMenuProps}
        >
          <MenuItem value="">Все группы</MenuItem>
          {groupOptions.map((g) => (
            <MenuItem
              key={g.code}
              value={g.code}
              sx={
                g.label.length > MARQUEE_THRESHOLD
                  ? {
                      '&:hover .nom-marquee': {
                        animation: 'nomMarquee 9s linear infinite',
                      },
                      '@keyframes nomMarquee': {
                        '0%': { transform: 'translateX(0)' },
                        '50%': { transform: 'translateX(-35%)' },
                        '100%': { transform: 'translateX(0)' },
                      },
                    }
                  : undefined
              }
            >
              <Box sx={{ width: '100%', overflow: 'hidden' }}>
                <Box
                  component="span"
                  className={g.label.length > MARQUEE_THRESHOLD ? 'nom-marquee' : undefined}
                  sx={
                    g.label.length > MARQUEE_THRESHOLD
                      ? {
                          display: 'inline-block',
                          whiteSpace: 'nowrap',
                          minWidth: 'max-content',
                          animation: 'none',
                        }
                      : { whiteSpace: 'nowrap' }
                  }
                >
                  {g.code} — {g.label}
                </Box>
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, display: 'block' }}>
          Наличие в системе
        </Typography>
        <RadioGroup
          value={availability}
          onChange={(e) => onAvailabilityChange(e.target.value as AvailabilityFilter)}
        >
          <FormControlLabel value="all" control={<Radio size="small" />} label="Все" />
          <FormControlLabel
            value="has"
            control={<Radio size="small" />}
            label="Есть в системе"
          />
          <FormControlLabel
            value="none"
            control={<Radio size="small" />}
            label="Нет в системе"
          />
        </RadioGroup>
      </Box>
    </>
  )
}

// Main table
function NomenclatureTable(props: {
  items: NomenclatureItem[]
  loading: boolean
  error: string | null
  onRowClick: (item: NomenclatureItem) => void
}) {
  const { items, loading, error, onRowClick } = props

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        borderRadius: 2,
        boxShadow: 1,
        border: 1,
        borderColor: 'divider',
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box sx={{ flex: 1, overflow: 'auto', position: 'relative', minHeight: 200 }}>
        {loading ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 220,
            }}
          >
            <CircularProgress size={36} />
          </Box>
        ) : error ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="error">{error}</Typography>
          </Box>
        ) : (
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow>
                <TableCell>Номенклатурный номер</TableCell>
                <TableCell>Наименование</TableCell>
                <TableCell>Единица измерения</TableCell>
                <TableCell align="right">Количество в системе</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((item) => (
                <TableRow
                  key={item.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => onRowClick(item)}
                >
                  <TableCell sx={{ fontFamily: 'monospace' }}>{item.number}</TableCell>
                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.unit}</TableCell>
                  <TableCell align="right">{item.quantity}</TableCell>
                </TableRow>
              ))}
              {items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                    Нет данных по выбранным условиям
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Box>
    </Box>
  )
}

// Right drawer
function splitNumber(item: NomenclatureItem | null) {
  if (!item) return null
  const num = item.number
  if (num.length < 5) return null

  const prefix = num.slice(0, 2)
  const groupCodeFromNumber = num.slice(2, 5)

  return {
    prefix: {
      code: prefix,
      label: 'авиационно-техническое имущество',
    },
    group: {
      code: groupCodeFromNumber,
      label: item.groupName,
    },
  }
}

interface NomenclatureDrawerProps {
  open: boolean
  item: NomenclatureItem | null
  onClose: () => void
  onShowAssets: (item: NomenclatureItem) => void
}

function NomenclatureDrawer({ open, item, onClose, onShowAssets }: NomenclatureDrawerProps) {
  const theme = useTheme()
  const isSmall = useMediaQuery(theme.breakpoints.down('sm'))
  const breakdown = splitNumber(item)

  const handleShowAssets = useCallback(() => {
    if (item) onShowAssets(item)
  }, [item, onShowAssets])

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: isSmall ? '100%' : 420,
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        },
      }}
    >
      {item && (
        <>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {item.name}
            </Typography>
            <IconButton size="small" onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Номенклатурный номер
              </Typography>
              <Typography sx={{ fontFamily: 'monospace' }}>{item.number}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Единица измерения
              </Typography>
              <Typography>{item.unit}</Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">
                Количество в системе
              </Typography>
              <Typography>{item.quantity}</Typography>
            </Box>
          </Box>

          {breakdown && (
            <Box sx={{ mt: 1 }}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>
                Разбор номенклатурного номера
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                <Typography variant="body2">
                  <Box component="span" sx={{ fontFamily: 'monospace', mr: 1 }}>
                    {breakdown.prefix.code}
                  </Box>
                  — {breakdown.prefix.label}
                </Typography>
                <Typography variant="body2">
                  <Box component="span" sx={{ fontFamily: 'monospace', mr: 1 }}>
                    {breakdown.group.code}
                  </Box>
                  — {breakdown.group.label}
                </Typography>
              </Box>
            </Box>
          )}

          <Box sx={{ mt: 'auto', pt: 2 }}>
            <Button
              variant="contained"
              fullWidth
              onClick={handleShowAssets}
              sx={{ borderRadius: 2 }}
            >
              Показать имущество
            </Button>
          </Box>
        </>
      )}
    </Drawer>
  )
}

export function Nomenclature() {
  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [group, setGroup] = useState('')
  const [availability, setAvailability] = useState<AvailabilityFilter>('all')
  const [filtersOpen, setFiltersOpen] = useState(true)
  const [selectedItem, setSelectedItem] = useState<NomenclatureItem | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [groupOptions, setGroupOptions] = useState<{ code: string; label: string }[]>([])
  const [groupsLoading, setGroupsLoading] = useState(true)
  const [groupsError, setGroupsError] = useState<string | null>(null)
  const [listItems, setListItems] = useState<NomenclatureItem[]>([])
  const [listLoading, setListLoading] = useState(true)
  const [listError, setListError] = useState<string | null>(null)
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(1)

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchInput.trim()), 400)
    return () => window.clearTimeout(t)
  }, [searchInput])

  useEffect(() => {
    setPage(1)
  }, [debouncedSearch, availability])

  useEffect(() => {
    let cancelled = false
    setGroupsLoading(true)
    setGroupsError(null)
    fetchNomenclatureGroups()
      .then((rows) => {
        if (cancelled) return
        setGroupOptions(rows.map((g) => ({ code: g.code, label: g.name })))
      })
      .catch(() => {
        if (cancelled) return
        setGroupOptions([])
        setGroupsError('Не удалось загрузить номенклатурные группы')
      })
      .finally(() => {
        if (!cancelled) setGroupsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    setListLoading(true)
    setListError(null)
    fetchNomenclatureList({
      page,
      group: group || undefined,
      search: debouncedSearch || undefined,
      availability,
    })
      .then((res) => {
        if (cancelled) return
        setListItems(res.results.map(mapDtoToItem))
        setTotalCount(res.count)
      })
      .catch(() => {
        if (cancelled) return
        setListItems([])
        setTotalCount(0)
        setListError('Не удалось загрузить номенклатуру')
      })
      .finally(() => {
        if (!cancelled) setListLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [page, group, debouncedSearch, availability])

  const handleRowClick = (item: NomenclatureItem) => {
    setSelectedItem(item)
    setDrawerOpen(true)
  }

  const handleCloseDrawer = () => {
    setDrawerOpen(false)
  }

  const handleShowAssets = (item: NomenclatureItem) => {
    // заглушка: тут можно интегрировать переход на раздел "Имущество" с фильтром
    // eslint-disable-next-line no-console
    console.log('Показать имущество по номенклатуре', item.number)
  }

  const handleGroupChange = (code: string) => {
    setGroup(code)
    setPage(1)
  }

  const handleAvailabilityChange = (value: AvailabilityFilter) => {
    setAvailability(value)
    setPage(1)
  }

  const pageCount = Math.max(1, Math.ceil(totalCount / NOMENCLATURE_PAGE_SIZE))

  return (
    <Box sx={{ minHeight: '100%', bgcolor: 'background.default' }}>
      <Box sx={{ maxWidth: 1600, mx: 'auto', px: 2, py: 3 }}>
        <Box component="nav" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <Link to="/dashboard" style={{ textDecoration: 'none' }}>
            <Typography
              component="span"
              variant="body2"
              color="text.secondary"
              sx={{ '&:hover': { color: 'primary.main' } }}
            >
              Главная
            </Typography>
          </Link>
          <Typography component="span" variant="body2" color="text.secondary">
            /
          </Typography>
          <Typography component="span" variant="body2" color="text.secondary">
            Справочники
          </Typography>
          <Typography component="span" variant="body2" color="text.secondary">
            /
          </Typography>
          <Typography variant="body2" fontWeight={600} color="text.primary">
            Номенклатор
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            mb: 2,
          }}
        >
          <Typography variant="h5" fontWeight={600} color="primary.dark">
            Номенклатор
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
            <Button variant="contained" size="medium" startIcon={<AddIcon />}>
              Добавить
            </Button>
            <Button variant="outlined" size="medium">
              Импорт
            </Button>
          </Box>
        </Box>

        <Box sx={{ mb: 2 }}>
          <NomenclatureSearchBar value={searchInput} onChange={setSearchInput} />
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 2,
            alignItems: 'flex-start',
          }}
        >
          <Box
            sx={{
              width: { xs: '100%', md: filtersOpen ? 260 : 48 },
              flexShrink: 0,
              transition: 'width 200ms',
            }}
          >
            <Button
              fullWidth
              startIcon={<FilterListIcon />}
              onClick={() => setFiltersOpen((v) => !v)}
              sx={{ justifyContent: filtersOpen ? 'flex-start' : 'center', mb: 1 }}
            >
              {filtersOpen ? 'Фильтры' : ''}
            </Button>
            {filtersOpen && (
              <Box
                sx={{
                  bgcolor: 'background.paper',
                  borderRadius: 2,
                  p: 2,
                  boxShadow: 1,
                  border: 1,
                  borderColor: 'divider',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                <FilterPanel
                  group={group}
                  availability={availability}
                  groupOptions={groupOptions}
                  groupSelectDisabled={groupsLoading}
                  groupsError={groupsError}
                  onGroupChange={handleGroupChange}
                  onAvailabilityChange={handleAvailabilityChange}
                />
              </Box>
            )}
          </Box>

          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
              width: '100%',
            }}
          >
            <NomenclatureTable
              items={listItems}
              loading={listLoading}
              error={listError}
              onRowClick={handleRowClick}
            />
            {!listLoading && !listError && totalCount > 0 && (
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                  py: 0.5,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Всего записей: {totalCount}
                </Typography>
                <Pagination
                  count={pageCount}
                  page={page}
                  onChange={(_, p) => setPage(p)}
                  color="primary"
                  size="small"
                  showFirstButton
                  showLastButton
                />
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      <NomenclatureDrawer
        open={drawerOpen}
        item={selectedItem}
        onClose={handleCloseDrawer}
        onShowAssets={handleShowAssets}
      />
    </Box>
  )
}
