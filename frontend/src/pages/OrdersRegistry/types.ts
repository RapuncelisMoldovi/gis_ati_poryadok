/** Код цели операции (учётная классификация). */
export type OrderPurposeCode =
  | '01'
  | '07'
  | '14'
  | '19'
  | '20'
  | '23'
  | '29'
  | '40'
  | '45'
  | '50'
  | '55'

/** Номер отдела — первая часть номера наряда (1/26/156). */
export type OrderDepartment = 1 | 2 | 3

/** Вид наименования распоряжения. */
export type OrderKind = 'Наряд' | 'Распоряжение' | 'Разнарядка' | 'План сдачи'

export type OrderStatus = 'draft' | 'on_signature' | 'in_progress' | 'cancelled'

export interface OrderAssetItem {
  nomenclatureNumber: string
  name: string
  serialNumber: string
  category: string
  quantity: number
}

export interface OrderAttachment {
  id: string
  name: string
  sizeKb: number
  uploadedAt: string
}

export interface OrderRecord {
  id: string
  purposeCode: OrderPurposeCode
  /** Вид документа: Наряд, Распоряжение, Разнарядка, План сдачи. */
  kind: OrderKind
  department: OrderDepartment
  /** Двузначный год формирования (например 26 → 2026). */
  yearShort: number
  /** Порядковый номер внутри отдела за год. */
  sequence: number
  /** Дата формирования / документа. */
  documentDate: string
  validUntil: string
  senderSubdivisionId: string
  senderName: string
  receiverSubdivisionId: string
  receiverName: string
  completionPercent: number
  status: OrderStatus
  /** Дата выписывания (для KPI «Выписаны сегодня»). */
  issuedAt: string | null
  author: string
  items: OrderAssetItem[]
  attachments: OrderAttachment[]
}

export interface OrderRegistryFilters {
  purposeCode: OrderPurposeCode | ''
  department: OrderDepartment | ''
  senderSubdivisionId: string
  receiverSubdivisionId: string
  dateFrom: string
  dateTo: string
  author: string
}

export interface TreeNode {
  id: string
  name: string
  children: TreeNode[]
}
