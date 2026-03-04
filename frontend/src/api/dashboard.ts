/**
 * Заглушки API для дашборда.
 * После подключения к backend заменить на реальные вызовы axios.
 */

export interface DashboardKpi {
  total: number
  inRepair: number
  expiring: number
  writtenOff: number
}

export interface ResourceAnalytics {
  expiringPercent: number
  totalUnits: number
  withLowResource: number
}

export interface StatusDistribution {
  status: string
  label: string
  count: number
  percent: number
}

export interface LastOperation {
  id: number
  date: string
  type: string
  typeLabel: string
  assetName: string
  assetInventoryNumber: string
  departmentName: string
}

export async function fetchDashboardKpi(): Promise<DashboardKpi> {
  // TODO: replace with axios.get('/api/dashboard/kpi/')
  await delay(300)
  return {
    total: 1248,
    inRepair: 23,
    expiring: 47,
    writtenOff: 89,
  }
}

export async function fetchResourceAnalytics(): Promise<ResourceAnalytics> {
  // TODO: replace with axios.get('/api/dashboard/analytics/resource/')
  await delay(300)
  return {
    expiringPercent: 3.8,
    totalUnits: 1248,
    withLowResource: 47,
  }
}

export async function fetchStatusDistribution(): Promise<StatusDistribution[]> {
  // TODO: replace with axios.get('/api/dashboard/analytics/status/')
  await delay(300)
  return [
    { status: 'in_use', label: 'В эксплуатации', count: 1089, percent: 87.3 },
    { status: 'in_repair', label: 'В ремонте', count: 23, percent: 1.8 },
    { status: 'expiring', label: 'Истекающий ресурс', count: 47, percent: 3.8 },
    { status: 'written_off', label: 'Списано', count: 89, percent: 7.1 },
  ]
}

export async function fetchLastOperations(_limit = 10): Promise<LastOperation[]> {
  // TODO: replace with axios.get('/api/operations/', { params: { limit: _limit } })
  await delay(400)
  return [
    {
      id: 1,
      date: '2025-03-03T14:32:00',
      type: 'transfer',
      typeLabel: 'Передача',
      assetName: 'Двигатель ТРД',
      assetInventoryNumber: 'АТИ-001234',
      departmentName: 'Цех №1',
    },
    {
      id: 2,
      date: '2025-03-03T11:15:00',
      type: 'repair',
      typeLabel: 'Ремонт',
      assetName: 'Шасси комплект',
      assetInventoryNumber: 'АТИ-005678',
      departmentName: 'Ремонтная зона',
    },
    {
      id: 3,
      date: '2025-03-02T16:45:00',
      type: 'write_off',
      typeLabel: 'Списание',
      assetName: 'Блок управления',
      assetInventoryNumber: 'АТИ-009012',
      departmentName: 'Склад списанного',
    },
    {
      id: 4,
      date: '2025-03-02T10:20:00',
      type: 'transfer',
      typeLabel: 'Передача',
      assetName: 'Турбина',
      assetInventoryNumber: 'АТИ-003456',
      departmentName: 'Цех №2',
    },
    {
      id: 5,
      date: '2025-03-01T15:00:00',
      type: 'inventory',
      typeLabel: 'Инвентаризация',
      assetName: 'Двигатель ТРД',
      assetInventoryNumber: 'АТИ-001234',
      departmentName: 'Цех №1',
    },
  ]
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
