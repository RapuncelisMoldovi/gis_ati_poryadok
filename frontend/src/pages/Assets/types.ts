/** Режим отображения страницы Имущество */
export type AssetsViewMode = 'list' | 'analytics'

/**
 * Категории имущества в авиации (римские цифры I–V).
 * Единый справочник для фронтенда и отображения.
 */
export const ASSET_CATEGORIES = [
  { value: 'I', label: 'Новое и исправное имущество, которое не было в эксплуатации' },
  { value: 'II', label: 'Исправное имущество, которое находится или было в эксплуатации' },
  { value: 'III', label: 'Неисправное имущество, подлежит ремонту силами эксплуатирующего подразделения' },
  { value: 'IV', label: 'Неисправное имущество, подлежит ремонту в ремонтных организациях' },
  { value: 'V', label: 'Неисправное и неремонтопригодное имущество, подлежит списанию' },
] as const

export type AssetCategoryCode = (typeof ASSET_CATEGORIES)[number]['value']

export function getCategoryLabel(code: string): string {
  const item = ASSET_CATEGORIES.find((c) => c.value === code)
  return item ? `${item.value} — ${item.label}` : code
}

export function getCategoryShortLabel(code: string): string {
  const item = ASSET_CATEGORIES.find((c) => c.value === code)
  return item ? item.value : code
}

/** Узел дерева подразделений */
export interface SubdivisionNode {
  id: string
  name: string
  responsible: string
  children: SubdivisionNode[]
  parentId: string | null
}

/** Единица имущества */
export interface AssetUnit {
  id: string
  serialNumber: string
  manufactureDate: string
  resourcePercent: number
  status: AssetUnitStatus
}

export type AssetUnitStatus = 'in_use' | 'in_repair' | 'expiring' | 'written_off'

/** Строка номенклатуры (агрегат по наименованию/номенклатурному №) */
export interface NomenclatureRow {
  id: string
  name: string
  nomenclatureCode: string
  category: string
  type?: string
  quantity: number
  under30Count: number
  avgResource: number
  subdivisionId: string
  units: AssetUnit[]
}

/** Фильтры списка */
export interface AssetsFiltersState {
  subdivisionId: string
  category: string
  type: string
  resourceMin: number
  resourceMax: number
  status: string
  dateFrom: string
  dateTo: string
}

/** Пагинация (эмуляция серверной) */
export interface PaginationState {
  page: number
  pageSize: number
  totalCount: number
}

/** Сортировка */
export interface SortState {
  field: string
  order: 'asc' | 'desc'
}

/** Состояние страницы Имущество */
export interface AssetsPageState {
  viewMode: AssetsViewMode
  selectedSubdivisionId: string | null
  expandedRowId: string | null
  searchQuery: string
  filters: AssetsFiltersState
  pagination: PaginationState
  sorting: SortState
  selectedRowIds: Set<string>
}

export const INLINE_UNITS_THRESHOLD = 150
