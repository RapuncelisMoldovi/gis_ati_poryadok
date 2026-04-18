/** Код цели операции (форма создания). */
export type CreateOrderPurposeCode =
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

export type CreateOrderTabValue = 'main' | 'items' | 'files'

/** Черновик распоряжения (основные поля + участники). */
export interface CreateOrderDraft {
  purpose: CreateOrderPurposeCode | ''
  basis: string
  name: string
  number: string
  date: string
  validUntil: string
  sender: string
  receiver: string
  comment: string
}

export interface CreateOrderItemRow {
  id: string
  name: string
  nomenclature: string
  category: string
  qty: number
  comment: string
}

export interface CreateOrderFileRow {
  id: string
  name: string
  size: number
  url: string
}

export interface ParticipantOption {
  id: string
  label: string
}
