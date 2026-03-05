import type { SubdivisionNode, NomenclatureRow, AssetUnit, AssetsFiltersState } from './types'
import { INLINE_UNITS_THRESHOLD, ASSET_CATEGORIES } from './types'

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomDate(y1: number, y2: number) {
  const y = randomInt(y1, y2)
  const m = String(randomInt(1, 12)).padStart(2, '0')
  const d = String(randomInt(1, 28)).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const statuses: AssetUnit['status'][] = ['in_use', 'in_repair', 'expiring', 'written_off']

function genUnits(count: number, prefix: string): AssetUnit[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${prefix}-u-${i + 1}`,
    serialNumber: `SN-${prefix}-${String(i + 1).padStart(5, '0')}`,
    manufactureDate: randomDate(2016, 2023),
    resourcePercent: randomInt(5, 98),
    status: statuses[randomInt(0, 3)],
  }))
}

const categoryCodes = ASSET_CATEGORIES.map((c) => c.value)
const types = ['Тип А', 'Тип Б', 'Тип В']
const names = [
  'Двигатель ТВД',
  'Стойка шасси',
  'Блок управления',
  'Датчик давления',
  'Компрессор',
  'Турбина',
  'Фильтр масляный',
  'Насос гидравлический',
  'Аккумуляторная батарея',
  'Блок питания',
  'Датчик температуры',
  'Радиатор',
  'Редуктор',
]

/** Дерево подразделений (иерархия) */
export function getSubdivisionTree(): SubdivisionNode[] {
  const root: SubdivisionNode = {
    id: 'root',
    name: 'Организация',
    responsible: 'Иванов И.И.',
    parentId: null,
    children: [
      {
        id: 'dep-1',
        name: 'Цех №1',
        responsible: 'Петров П.П.',
        parentId: 'root',
        children: [
          {
            id: 'dep-1-1',
            name: 'Участок сборки',
            responsible: 'Сидоров С.С.',
            parentId: 'dep-1',
            children: [],
          },
          {
            id: 'dep-1-2',
            name: 'Склад комплектующих',
            responsible: 'Козлов К.К.',
            parentId: 'dep-1',
            children: [],
          },
        ],
      },
      {
        id: 'dep-2',
        name: 'Цех №2',
        responsible: 'Смирнов С.С.',
        parentId: 'root',
        children: [
          {
            id: 'dep-2-1',
            name: 'Испытательный стенд',
            responsible: 'Новиков Н.Н.',
            parentId: 'dep-2',
            children: [],
          },
        ],
      },
    ],
  }
  return [root]
}

/** Текст для колонки «Подразделение»: название подразделения / родительское подразделение */
export function getSubdivisionDisplay(subdivisionId: string): string {
  const tree = getSubdivisionTree()
  function find(n: SubdivisionNode, p: SubdivisionNode | null): { node: SubdivisionNode; parent: SubdivisionNode | null } | null {
    if (n.id === subdivisionId) return { node: n, parent: p }
    for (const ch of n.children) {
      const found = find(ch, n)
      if (found) return found
    }
    return null
  }
  for (const n of tree) {
    const found = find(n, null)
    if (found) {
      const parentName = found.parent?.name ?? '—'
      return `${found.node.name} / ${parentName}`
    }
  }
  return subdivisionId
}

/** Собрать id всех подразделений из дерева (кроме root) */
function collectAllSubdivisionIds(nodes: SubdivisionNode[]): string[] {
  let ids: string[] = []
  for (const n of nodes) {
    if (n.id !== 'root') ids.push(n.id)
    ids = ids.concat(collectAllSubdivisionIds(n.children))
  }
  return ids
}

/** Id выбранного узла и всех его потомков (для родителя — родитель + дети) */
function getSubdivisionIdsWithDescendants(nodes: SubdivisionNode[], targetId: string): string[] | null {
  for (const n of nodes) {
    if (n.id === targetId) return [n.id, ...collectAllSubdivisionIds(n.children)]
    const found = getSubdivisionIdsWithDescendants(n.children, targetId)
    if (found) return found
  }
  return null
}

/** Список id подразделений для выборки: '' = все, иначе узел + потомки */
export function getSubdivisionIdsForSelection(subdivisionId: string): string[] {
  const tree = getSubdivisionTree()
  const allIds = collectAllSubdivisionIds(tree)
  if (!subdivisionId) return allIds
  const withChildren = getSubdivisionIdsWithDescendants(tree, subdivisionId)
  return withChildren ?? [subdivisionId]
}

/** Номенклатура по подразделению (mock, с пагинацией в памяти) */
export function getNomenclatureBySubdivision(
  subdivisionId: string,
  _page: number,
  pageSize: number,
  _sortField: string,
  _sortOrder: 'asc' | 'desc'
): { rows: NomenclatureRow[]; totalCount: number } {
  const all: NomenclatureRow[] = []
  const depIds = ['dep-1', 'dep-1-1', 'dep-1-2', 'dep-2', 'dep-2-1']
  const targetIds = getSubdivisionIdsForSelection(subdivisionId)
  if (targetIds.length === 0) {
    return { rows: [], totalCount: 0 }
  }
  const validIds = targetIds.filter((id) => depIds.includes(id))
  if (validIds.length === 0) {
    return { rows: [], totalCount: 0 }
  }
  let idx = 0
  for (const depId of validIds) {
    for (let i = 0; i < 12; i++) {
      const nomId = `nom-${depId}-${i}`
      const unitCount = depId === 'dep-1-2' && i === 0 ? INLINE_UNITS_THRESHOLD + 20 : randomInt(10, 80)
      const units = genUnits(unitCount, nomId)
      const under30 = units.filter((u) => u.resourcePercent < 30).length
      const avgResource =
        units.length > 0
          ? Math.round(units.reduce((a, u) => a + u.resourcePercent, 0) / units.length)
          : 0
      all.push({
        id: nomId,
        name: names[i % names.length],
        nomenclatureCode: `NOM-${String(1000 + idx).padStart(4, '0')}`,
        category: categoryCodes[i % categoryCodes.length],
        type: types[i % types.length],
        quantity: unitCount,
        under30Count: under30,
        avgResource,
        subdivisionId: depId,
        units,
      })
      idx++
    }
  }
  const totalCount = all.length
  const start = (_page - 1) * pageSize
  const rows = all.slice(start, start + pageSize)
  return { rows, totalCount }
}

/** Общий список с фильтрами (mock). subdivisionId: '' = все, иначе выборка по подразделению и потомкам */
export function getNomenclatureList(
  filters: AssetsFiltersState,
  page: number,
  pageSize: number,
  sortField: string,
  sortOrder: 'asc' | 'desc',
  subdivisionId?: string | null
): { rows: NomenclatureRow[]; totalCount: number } {
  const subId = subdivisionId ?? ''
  const { rows: all } = getNomenclatureBySubdivision(subId, 1, 9999, sortField, sortOrder)
  let filtered = all
  if (filters.category?.trim()) {
    filtered = filtered.filter((r) => r.category === filters.category)
  }
  const totalCount = filtered.length
  const start = (page - 1) * pageSize
  const rows = filtered.slice(start, start + pageSize)
  return { rows, totalCount }
}

/** KPI для подразделения */
export function getSubdivisionKpi(subdivisionId: string): {
  total: number
  toRepair: number
  toWriteOff: number
} {
  const { rows } = getNomenclatureBySubdivision(subdivisionId, 1, 999, 'name', 'asc')
  let total = 0
  let toRepair = 0
  let toWriteOff = 0
  for (const r of rows) {
    total += r.quantity
    for (const u of r.units) {
      if (u.status === 'in_repair') toRepair++
      if (u.status === 'expiring' || u.resourcePercent < 30) toWriteOff++
    }
  }
  return { total, toRepair, toWriteOff }
}

/** Аналитика: общие KPI */
export function getAnalyticsKpi(): {
  total: number
  noMovementOverYear: number
  toWriteOff: number
  inRepair: number
} {
  const { rows } = getNomenclatureBySubdivision('', 1, 500, 'name', 'asc')
  let total = 0
  let noMovementOverYear = 0
  let toWriteOff = 0
  let inRepair = 0
  for (const r of rows) {
    total += r.quantity
    for (const u of r.units) {
      if (u.status === 'in_repair') inRepair++
      if (u.resourcePercent < 30 || u.status === 'expiring') toWriteOff++
      if (u.status === 'written_off') noMovementOverYear++
    }
  }
  return { total, noMovementOverYear, toWriteOff, inRepair }
}

/** Данные для heatmap подразделений (доля проблемных) */
export function getSubdivisionHeatmap(): { id: string; name: string; problemRatio: number }[] {
  const tree = getSubdivisionTree()
  const flat: { id: string; name: string; problemRatio: number }[] = []
  function walk(n: SubdivisionNode) {
    if (n.id !== 'root') {
      const kpi = getSubdivisionKpi(n.id)
      const ratio = kpi.total > 0 ? (kpi.toRepair + kpi.toWriteOff) / kpi.total : 0
      flat.push({ id: n.id, name: n.name, problemRatio: ratio })
    }
    n.children.forEach(walk)
  }
  tree.forEach(walk)
  return flat
}

/** Распределение по ресурсу (для bar chart) */
export function getResourceDistribution(): { range: string; count: number }[] {
  const { rows } = getNomenclatureBySubdivision('', 1, 200, 'name', 'asc')
  const buckets = { '0-30': 0, '31-60': 0, '61-100': 0 }
  for (const r of rows) {
    for (const u of r.units) {
      if (u.resourcePercent <= 30) buckets['0-30']++
      else if (u.resourcePercent <= 60) buckets['31-60']++
      else buckets['61-100']++
    }
  }
  return [
    { range: '0-30%', count: buckets['0-30'] },
    { range: '31-60%', count: buckets['31-60'] },
    { range: '61-100%', count: buckets['61-100'] },
  ]
}

/** Распределение по категориям (для pie) */
export function getCategoryDistribution(): { name: string; value: number }[] {
  const { rows } = getNomenclatureBySubdivision('', 1, 200, 'name', 'asc')
  const map: Record<string, number> = {}
  for (const r of rows) {
    map[r.category] = (map[r.category] || 0) + r.quantity
  }
  return Object.entries(map).map(([name, value]) => ({ name, value }))
}

/** Топ проблемных номенклатур */
export function getTopProblematic(limit: number): { name: string; code: string; under30: number }[] {
  const { rows } = getNomenclatureBySubdivision('', 1, 100, 'name', 'asc')
  const withUnder30 = rows.map((r) => ({ ...r, under30: r.under30Count }))
  withUnder30.sort((a, b) => b.under30 - a.under30)
  return withUnder30.slice(0, limit).map((r) => ({
    name: r.name,
    code: r.nomenclatureCode,
    under30: r.under30,
  }))
}
