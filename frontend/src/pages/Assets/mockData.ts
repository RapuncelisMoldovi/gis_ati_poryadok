import type { AssetGroup, AssetUnit, AssetUnitStatus } from './types'

const categories = ['Двигатели', 'Шасси', 'Авионика', 'Корпус', 'Внутреннее оборудование']
const departments = ['Цех №1', 'Цех №2', 'Склад комплектующих', 'Участок сборки', 'Испытательный стенд']

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function randomDate(startYear: number, endYear: number): string {
  const y = randomInt(startYear, endYear)
  const m = String(randomInt(1, 12)).padStart(2, '0')
  const d = String(randomInt(1, 28)).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function genUnits(count: number, baseId: string): AssetUnit[] {
  const statuses: AssetUnitStatus[] = ['in_use', 'in_repair', 'expiring', 'written_off']
  return Array.from({ length: count }, (_, i) => {
    const idx = i + 1
    const status = statuses[randomInt(0, statuses.length - 1)]
    return {
      id: `${baseId}-unit-${idx}`,
      serialNumber: `SN-${baseId}-${String(idx).padStart(5, '0')}`,
      manufactureDate: randomDate(2015, 2023),
      resourcePercent: randomInt(5, 95),
      status,
    }
  })
}

export function getMockAssetGroups(): AssetGroup[] {
  const groups: AssetGroup[] = []
  const names = [
    'Двигатель ТВД',
    'Стойка шасси носовая',
    'Блок управления',
    'Датчик давления',
    'Компрессор',
    'Турбина',
    'Клапан регулирующий',
    'Фильтр масляный',
    'Насос гидравлический',
    'Аккумуляторная батарея',
    'Блок питания',
    'Датчик температуры',
    'Радиатор',
    'Муфта сцепления',
    'Редуктор',
  ]

  for (let i = 0; i < 80; i++) {
    const dept = departments[i % departments.length]
    const cat = categories[i % categories.length]
    const name = names[i % names.length]
    const nomCode = `NOM-${String(1000 + i).padStart(4, '0')}`
    const isLargeRow = i === 5
    const unitCount = isLargeRow ? 350 : randomInt(20, 150)
    const units = genUnits(unitCount, `row-${i}`)
    const under30 = units.filter((u) => u.resourcePercent < 30).length
    const riskSummary = under30 > 0 ? `${under30} ед. < 30%` : null

    groups.push({
      id: `group-${i}`,
      department: dept,
      name,
      nomenclatureCode: nomCode,
      category: cat,
      quantity: unitCount,
      riskSummary,
      units,
    })
  }

  return groups
}

export const MOCK_TOTAL_IN_SYSTEM = 8420
export const MOCK_EXPIRING_COUNT = 127
