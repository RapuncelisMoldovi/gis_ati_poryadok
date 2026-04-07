import {
  getOrgUnitTypeFromForm,
  isWarehouseFormType,
  mapFormTypeToWarehouseCategory,
  pathIdsFromRoot,
} from './addOrgFormUtils'
import type { AddOrganizationFormValues, OrgUnitItem, WarehouseItem } from './types'

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function mockCode(name: string): string {
  const slug =
    name
      .replace(/[^a-zA-Zа-яА-ЯёЁ0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 12)
      .toUpperCase() || 'NEW'
  return `${slug}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`
}

export function createOrgOrWarehouseFromForm(
  orgUnits: OrgUnitItem[],
  warehouses: WarehouseItem[],
  values: AddOrganizationFormValues,
): {
  orgUnits: OrgUnitItem[]
  warehouses: WarehouseItem[]
  newId: string
  kind: 'org' | 'warehouse'
  pathToExpand: string[]
} {
  const parentId = values.parentId.trim() || null
  const today = new Date().toISOString().slice(0, 10)

  if (isWarehouseFormType(values.createType)) {
    if (!parentId) {
      return { orgUnits, warehouses, newId: '', kind: 'warehouse', pathToExpand: [] }
    }
    const wid = makeId('wh')
    const wh: WarehouseItem = {
      id: wid,
      name: values.name,
      codeName: values.codeName || undefined,
      code: mockCode(values.name),
      city: values.city || '—',
      type: mapFormTypeToWarehouseCategory(values.createType),
      status: 'Онлайн',
      orgUnitId: parentId,
      leader: values.leader || '—',
      createdAt: today,
      description: values.description,
      fullAddress: values.fullAddress || undefined,
      phone: values.phone || undefined,
    }
    const nextWh = [...warehouses, wh]
    const nextOrg = orgUnits.map((o) =>
      o.id === parentId ? { ...o, warehousesCount: o.warehousesCount + 1 } : o,
    )
    return {
      orgUnits: nextOrg,
      warehouses: nextWh,
      newId: wid,
      kind: 'warehouse',
      pathToExpand: pathIdsFromRoot(nextOrg, parentId),
    }
  }

  const ouType = getOrgUnitTypeFromForm(values.createType)
  if (!ouType) {
    return { orgUnits, warehouses, newId: '', kind: 'org', pathToExpand: [] }
  }

  const oid = makeId('ou')
  const org: OrgUnitItem = {
    id: oid,
    name: values.name,
    codeName: values.codeName.trim() || undefined,
    type: ouType,
    code: mockCode(values.name),
    city: values.city || '—',
    parentId,
    warehousesCount: 0,
    leader: values.leader || '—',
    createdAt: today,
    description: values.description,
    status: 'active',
    fullAddress: values.fullAddress || undefined,
    phone: values.phone || undefined,
  }
  const nextOrg = [...orgUnits, org]
  return {
    orgUnits: nextOrg,
    warehouses,
    newId: oid,
    kind: 'org',
    pathToExpand: pathIdsFromRoot(nextOrg, oid),
  }
}
