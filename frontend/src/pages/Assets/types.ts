/** Единица имущества (одна позиция в раскрытой строке или в Drawer). */
export interface AssetUnit {
  id: string
  serialNumber: string
  manufactureDate: string
  resourcePercent: number
  status: AssetUnitStatus
}

export type AssetUnitStatus = 'in_use' | 'in_repair' | 'expiring' | 'written_off'

/** Агрегированная строка таблицы имущества. */
export interface AssetGroup {
  id: string
  department: string
  name: string
  nomenclatureCode: string
  category: string
  quantity: number
  riskSummary: string | null
  units: AssetUnit[]
}

export interface AssetFiltersState {
  department: string
  category: string
  nomenclatureCode: string
  resourceMin: number
  resourceMax: number
  dateFrom: string
  dateTo: string
}

export const ASSET_UNIT_STATUS_LABELS: Record<AssetUnitStatus, string> = {
  in_use: 'В эксплуатации',
  in_repair: 'В ремонте',
  expiring: 'Истекающий',
  written_off: 'Списано',
}

export const DRAWER_THRESHOLD = 300
