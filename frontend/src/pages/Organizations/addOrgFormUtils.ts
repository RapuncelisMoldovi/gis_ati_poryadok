import type { CreateEntityFormType, OrgUnitItem, OrgUnitType, WarehouseItem } from './types'

/** Отображаемый в каталоге город «—» → пусто в форме */
export function cityToFormField(city: string): string {
  return city === '—' ? '' : city
}

/** Категория склада в форме (WH_*) */
export function warehouseCategoryToFormType(t: WarehouseItem['type']): CreateEntityFormType {
  if (t === 'Основной') return 'WH_CENTRAL'
  if (t === 'Окружной') return 'WH_BRANCH'
  return 'WH_LOCAL'
}

export function getAllowedCreateTypes(
  parentId: string | null,
  orgUnits: OrgUnitItem[],
): { value: CreateEntityFormType; label: string }[] {
  if (!parentId) {
    return [{ value: 'HEAD', label: 'Главное командование' }]
  }
  const p = orgUnits.find((o) => o.id === parentId)
  if (!p) return []
  if (p.type === 'HEAD') {
    return [
      { value: 'BRANCH', label: 'Объединение' },
      { value: 'DIVISION', label: 'Соединение' },
      { value: 'SERVICE', label: 'Воинская часть' },
      { value: 'WH_CENTRAL', label: 'Склад (центральный)' },
    ]
  }
  if (p.type === 'BRANCH') {
    return [
      { value: 'DIVISION', label: 'Соединение' },
      { value: 'SERVICE', label: 'Воинская часть' },
      { value: 'WH_BRANCH', label: 'Склад (окружной)' },
    ]
  }
  if (p.type === 'DIVISION') {
    return [
      { value: 'SERVICE', label: 'Воинская часть' },
      { value: 'WH_BRANCH', label: 'Склад (окружной)' },
    ]
  }
  if (p.type === 'SERVICE') {
    return [
      { value: 'UNIT', label: 'Подразделение' },
      { value: 'WH_LOCAL', label: 'Склад (местный)' },
    ]
  }
  return []
}

export function isWarehouseFormType(t: CreateEntityFormType): boolean {
  return t === 'WH_CENTRAL' || t === 'WH_BRANCH' || t === 'WH_LOCAL'
}

export function mapFormTypeToWarehouseCategory(
  t: CreateEntityFormType,
): 'Основной' | 'Окружной' | 'Локальный' {
  if (t === 'WH_CENTRAL') return 'Основной'
  if (t === 'WH_BRANCH') return 'Окружной'
  return 'Локальный'
}

export function getOrgUnitTypeFromForm(t: CreateEntityFormType): OrgUnitType | null {
  if (t === 'HEAD' || t === 'BRANCH' || t === 'DIVISION' || t === 'SERVICE' || t === 'UNIT') return t
  return null
}

/** Цепочка id от корня до указанного узла (включительно) — для раскрытия дерева */
export function pathIdsFromRoot(orgUnits: OrgUnitItem[], nodeId: string): string[] {
  const path: string[] = []
  let cur: OrgUnitItem | undefined = orgUnits.find((o) => o.id === nodeId)
  while (cur) {
    path.unshift(cur.id)
    const parentId = cur.parentId
    if (!parentId) break
    const next = orgUnits.find((o) => o.id === parentId)
    if (!next) break
    cur = next
  }
  return path
}

/** Порядок оргузлов как в дереве (обход в глубину по parentId) */
export function orderedOrgUnits(orgUnits: OrgUnitItem[]): OrgUnitItem[] {
  const roots = orgUnits.filter((o) => !o.parentId).sort((a, b) => a.name.localeCompare(b.name, 'ru'))
  const out: OrgUnitItem[] = []
  const walk = (nodes: OrgUnitItem[]) => {
    nodes.forEach((n) => {
      out.push(n)
      const children = orgUnits
        .filter((o) => o.parentId === n.id)
        .sort((a, b) => a.name.localeCompare(b.name, 'ru'))
      walk(children)
    })
  }
  walk(roots)
  return out
}
