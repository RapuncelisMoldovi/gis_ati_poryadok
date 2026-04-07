export type OrgUnitType = 'HEAD' | 'BRANCH' | 'DIVISION' | 'SERVICE' | 'UNIT'

export interface OrgUnitItem {
  id: string
  name: string
  /** Условное наименование (code_name) */
  codeName?: string
  type: OrgUnitType
  code: string
  city: string
  parentId: string | null
  warehousesCount: number
  leader: string
  createdAt: string
  description: string
  status: 'active' | 'inactive'
  /** Полный адрес (mock) */
  fullAddress?: string
  /** Телефон (mock) */
  phone?: string
}

export interface WarehouseItem {
  id: string
  name: string
  /** Условное наименование (code_name) */
  codeName?: string
  code: string
  city: string
  type: 'Основной' | 'Окружной' | 'Локальный'
  status: 'Онлайн' | 'Офлайн'
  orgUnitId: string
  leader: string
  createdAt: string
  description: string
  /** Почтовый адрес: `adress` из warehouse_properties */
  fullAddress?: string
  phone?: string
}

/** Тип создаваемой сущности в форме добавления */
export type CreateEntityFormType =
  | 'HEAD'
  | 'BRANCH'
  | 'DIVISION'
  | 'SERVICE'
  | 'UNIT'
  | 'WH_CENTRAL'
  | 'WH_BRANCH'
  | 'WH_LOCAL'

export interface AddOrganizationFormValues {
  name: string
  codeName: string
  parentId: string
  createType: CreateEntityFormType
  city: string
  leader: string
  fullAddress: string
  phone: string
  description: string
}

export interface OrgTreeNodeOrgItem extends OrgUnitItem {
  nodeKind: 'org'
  childCountBadge: string
  children: OrgTreeNodeItem[]
}

export interface OrgTreeNodeWarehouseItem {
  id: string
  nodeKind: 'warehouse'
  name: string
  /** Условное наименование (code_name) */
  codeName?: string
  code: string
  city: string
  parentId: string
  parentOrgType: OrgUnitType
  warehouseType: WarehouseItem['type']
  status: WarehouseItem['status']
  children: OrgTreeNodeItem[]
}

export type OrgTreeNodeItem = OrgTreeNodeOrgItem | OrgTreeNodeWarehouseItem

export type OrganizationsTab = 'info' | 'children' | 'history'
