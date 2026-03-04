import type { AssetGroup, AssetUnit } from './types'

export interface SearchMatchUnit {
  groupId: string
  unitId: string
}

export interface SearchResult {
  rows: AssetGroup[]
  matchedUnit: SearchMatchUnit | null
}

function normalizeQuery(q: string): string {
  return q.trim().toLowerCase()
}

/**
 * Поиск по наименованию, номенклатурному номеру или заводскому номеру.
 * Если запрос точно совпадает с одним заводским номером — возвращаем одну группу и matchedUnit.
 * Иначе фильтруем группы по вхождению запроса в название, номенклатуру или любой зав. №.
 */
export function applySearch(groups: AssetGroup[], query: string): SearchResult {
  const q = normalizeQuery(query)
  if (!q) {
    return { rows: groups, matchedUnit: null }
  }

  const allUnits: { unit: AssetUnit; group: AssetGroup }[] = []
  for (const group of groups) {
    for (const unit of group.units) {
      allUnits.push({ unit, group })
    }
  }

  const exactSerialMatch = allUnits.filter(
    (x) => x.unit.serialNumber.toLowerCase() === q
  )

  if (exactSerialMatch.length === 1) {
    const { group, unit } = exactSerialMatch[0]
    return {
      rows: groups.filter((g) => g.id === group.id),
      matchedUnit: { groupId: group.id, unitId: unit.id },
    }
  }

  const rows = groups.filter((group) => {
    const nameMatch = group.name.toLowerCase().includes(q)
    const nomMatch = group.nomenclatureCode.toLowerCase().includes(q)
    const serialMatch = group.units.some((u) =>
      u.serialNumber.toLowerCase().includes(q)
    )
    return nameMatch || nomMatch || serialMatch
  })

  return { rows, matchedUnit: null }
}

/**
 * Подсветка совпадения в тексте: разбивает строку на части и оборачивает совпадение в <mark>.
 */
export function highlightMatch(text: string, query: string): React.ReactNode {
  const q = normalizeQuery(query)
  if (!q || !text) return text

  const lower = text.toLowerCase()
  const idx = lower.indexOf(q)
  if (idx === -1) return text

  return (
    <>
      {text.slice(0, idx)}
      <mark
        style={{
          backgroundColor: 'rgba(77, 166, 255, 0.25)',
          padding: '0 1px',
          borderRadius: 2,
        }}
      >
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  )
}
