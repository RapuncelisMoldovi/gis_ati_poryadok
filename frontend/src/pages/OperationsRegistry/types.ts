export type OperationType =
  | 'transfer'
  | 'receive'
  | 'writeoff'
  | 'install'
  | 'withdraw'
  | 'category_change'

export type OperationStatus =
  | 'draft'
  | 'on_approval'
  | 'ready'
  | 'conducted'
  | 'cancelled'

export interface ApprovalStep {
  position: string
  fullName: string
  approvedAt: string | null
  approved: boolean
}

export interface OperationItem {
  nomenclatureNumber: string
  name: string
  serialNumber: string
  category: string
  quantity: number
}

export interface OperationRecord {
  id: string
  type: OperationType
  senderSubdivisionId: string
  senderSubdivisionName: string
  receiverSubdivisionId: string
  receiverSubdivisionName: string
  documentNumber: string
  positionsCount: number
  status: OperationStatus
  author: string
  createdAt: string
  conductedAt: string | null
  approvals: ApprovalStep[]
  items: OperationItem[]
}

export interface RegistryFilters {
  type: OperationType | ''
  status: OperationStatus | ''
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

