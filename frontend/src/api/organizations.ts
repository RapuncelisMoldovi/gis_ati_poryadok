import { api } from './client'
import {
  getOrgUnitTypeFromForm,
  isWarehouseFormType,
} from '../pages/Organizations/addOrgFormUtils'
import type {
  AddOrganizationFormValues,
  OrgUnitItem,
  OrgUnitType,
  WarehouseItem,
} from '../pages/Organizations/types'

interface ApiOrgUnitRow {
  id: number
  name: string
  code_name: string | null
  type: OrgUnitType
  code: string | null
  city: string | null
  parent_id: number | null
  warehouses_count: number
  leader: string
  description: string
  full_address: string
  phone: string
  created_at: string
  status: 'active' | 'inactive'
}

interface ApiWarehouseRow {
  id: number
  name: string
  code_name: string | null
  code: string
  city: string | null
  type: WarehouseItem['type']
  status: WarehouseItem['status']
  org_unit_id: number
  leader: string
  created_at: string
  description: string
  full_address: string
  phone: string
}

function mapOrgUnit(o: ApiOrgUnitRow): OrgUnitItem {
  return {
    id: String(o.id),
    name: o.name,
    codeName: o.code_name?.trim() ? o.code_name : undefined,
    type: o.type,
    code: o.code?.trim() ? o.code : '',
    city: o.city?.trim() ? o.city : '—',
    parentId: o.parent_id != null ? String(o.parent_id) : null,
    warehousesCount: o.warehouses_count,
    leader: o.leader || '',
    createdAt: o.created_at,
    description: o.description || '',
    status: o.status,
    fullAddress: o.full_address?.trim() ? o.full_address : undefined,
    phone: o.phone?.trim() ? o.phone : undefined,
  }
}

function mapWarehouse(w: ApiWarehouseRow): WarehouseItem {
  return {
    id: String(w.id),
    name: w.name,
    codeName: w.code_name?.trim() ? w.code_name : undefined,
    code: w.code || `WH-${w.id}`,
    city: w.city?.trim() ? w.city : '—',
    type: w.type,
    status: w.status,
    orgUnitId: String(w.org_unit_id),
    leader: w.leader || '',
    createdAt: w.created_at,
    description: w.description || '',
    fullAddress: w.full_address?.trim() ? w.full_address : undefined,
    phone: w.phone?.trim() ? w.phone : undefined,
  }
}

export async function fetchOrganizationsCatalog(): Promise<{
  orgUnits: OrgUnitItem[]
  warehouses: WarehouseItem[]
  /** Системный корень (только для разрешения FK), не показывается в дереве */
  lookupOrgUnits: OrgUnitItem[]
  systemRootOrgUnitIds: string[]
}> {
  const { data } = await api.get<{
    org_units: ApiOrgUnitRow[]
    warehouses: ApiWarehouseRow[]
    lookup_org_units?: ApiOrgUnitRow[]
    system_root_org_unit_ids?: number[]
  }>('/api/organizations/catalog/')
  return {
    orgUnits: data.org_units.map(mapOrgUnit),
    warehouses: data.warehouses.map(mapWarehouse),
    lookupOrgUnits: (data.lookup_org_units ?? []).map(mapOrgUnit),
    systemRootOrgUnitIds: (data.system_root_org_unit_ids ?? []).map(String),
  }
}

export async function createOrgUnitApi(values: AddOrganizationFormValues): Promise<OrgUnitItem> {
  const ouType = getOrgUnitTypeFromForm(values.createType)
  if (!ouType) {
    throw new Error('Некорректный тип организации')
  }
  const parentId = values.parentId.trim()
  const { data } = await api.post<ApiOrgUnitRow>('/api/organizations/org-units/', {
    parent_id: parentId ? Number(parentId) : null,
    name: values.name,
    code_name: values.codeName.trim() || '',
    city: values.city.trim(),
    code: '',
    type: ouType,
    leader: values.leader.trim(),
    adress: values.fullAddress.trim(),
    phone_number: values.phone.trim(),
    description: values.description.trim(),
  })
  return mapOrgUnit(data)
}

export async function createWarehouseApi(values: AddOrganizationFormValues): Promise<WarehouseItem> {
  const parentId = values.parentId.trim()
  if (!parentId) {
    throw new Error('Для склада нужен довольствующий орган')
  }
  const { data } = await api.post<ApiWarehouseRow>('/api/organizations/warehouses/', {
    org_unit_id: Number(parentId),
    name: values.name,
    code_name: values.codeName.trim() || '',
    city: values.city.trim(),
    warehouse_type: values.createType,
    leader: values.leader.trim(),
    adress: values.fullAddress.trim(),
    phone_number: values.phone.trim(),
    description: values.description.trim(),
  })
  return mapWarehouse(data)
}

export async function createOrganizationOrWarehouse(
  values: AddOrganizationFormValues,
): Promise<{ kind: 'org' | 'warehouse'; id: string }> {
  if (isWarehouseFormType(values.createType)) {
    const w = await createWarehouseApi(values)
    return { kind: 'warehouse', id: w.id }
  }
  const o = await createOrgUnitApi(values)
  return { kind: 'org', id: o.id }
}

export async function deleteOrgUnitApi(id: string): Promise<void> {
  await api.delete(`/api/organizations/org-units/${id}/`)
}

export async function deleteWarehouseApi(id: string): Promise<void> {
  await api.delete(`/api/organizations/warehouses/${id}/`)
}

export async function updateOrgUnitApi(
  id: string,
  values: AddOrganizationFormValues,
  code: string,
): Promise<OrgUnitItem> {
  const ouType = getOrgUnitTypeFromForm(values.createType)
  if (!ouType) {
    throw new Error('Некорректный тип организации')
  }
  const { data } = await api.patch<ApiOrgUnitRow>(`/api/organizations/org-units/${id}/`, {
    name: values.name,
    code_name: values.codeName.trim() || '',
    city: values.city.trim(),
    code: code.trim(),
    type: ouType,
    leader: values.leader.trim(),
    adress: values.fullAddress.trim(),
    phone_number: values.phone.trim(),
    description: values.description.trim(),
  })
  return mapOrgUnit(data)
}

export async function updateWarehouseApi(
  id: string,
  values: AddOrganizationFormValues,
): Promise<WarehouseItem> {
  const parentId = values.parentId.trim()
  if (!parentId) {
    throw new Error('Для склада нужен довольствующий орган')
  }
  const { data } = await api.patch<ApiWarehouseRow>(`/api/organizations/warehouses/${id}/`, {
    org_unit_id: Number(parentId),
    name: values.name,
    code_name: values.codeName.trim() || '',
    city: values.city.trim(),
    warehouse_type: values.createType,
    leader: values.leader.trim(),
    adress: values.fullAddress.trim(),
    phone_number: values.phone.trim(),
    description: values.description.trim(),
  })
  return mapWarehouse(data)
}
