import type {
  CreateOrderDraft,
  CreateOrderFileRow,
  CreateOrderItemRow,
  CreateOrderPurposeCode,
  ParticipantOption,
} from './types'

export const PURPOSE_OPTIONS: { value: CreateOrderPurposeCode; label: string }[] = [
  { value: '01', label: '01 — Выдача' },
  { value: '07', label: '07 — Закладка на ДХ' },
  { value: '14', label: '14 — Освежение' },
  { value: '19', label: '19 — Прием' },
  { value: '20', label: '20 — Передача' },
  { value: '23', label: '23 — Ремонт' },
  { value: '29', label: '29 — Сдача' },
  { value: '40', label: '40 — Рекламация' },
  { value: '45', label: '45 — Реализация' },
  { value: '50', label: '50 — Утилизация' },
  { value: '55', label: '55 — Исследование' },
]

export const MOCK_PARTICIPANTS: ParticipantOption[] = [
  { id: 'dep-1-2', label: 'Склад комплектующих' },
  { id: 'dep-1-1', label: 'Участок сборки' },
  { id: 'dep-2-1', label: 'Испытательный стенд' },
  { id: 'dep-2', label: 'Цех №2' },
  { id: 'dep-3-1', label: 'Технический отряд' },
  { id: 'dep-3', label: 'Авиационная база' },
  { id: 'dep-1', label: 'Цех №1' },
]

const today = new Date().toISOString().slice(0, 10)
const in30 = new Date()
in30.setDate(in30.getDate() + 30)

export const MOCK_INITIAL_ORDER: CreateOrderDraft = {
  purpose: '20',
  basis: 'Заявка на перемещение № 14 от 02.04.2026',
  name: 'Наряд',
  number: '1/26/—',
  date: today,
  validUntil: in30.toISOString().slice(0, 10),
  sender: 'dep-1-2',
  receiver: 'dep-2-1',
  comment: '',
}

export const MOCK_INITIAL_ITEMS: CreateOrderItemRow[] = [
  {
    id: 'it-1',
    name: 'Парашют запасной З-5',
    nomenclature: '1776306011',
    category: 'II',
    qty: 2,
    comment: '',
  },
  {
    id: 'it-2',
    name: 'Стропы парашютные С-1',
    nomenclature: '1776402001',
    category: 'I',
    qty: 6,
    comment: 'Комплект',
  },
]

export const MOCK_INITIAL_FILES: CreateOrderFileRow[] = [
  {
    id: 'f-1',
    name: 'Заявка_скан.pdf',
    size: 428 * 1024,
    url: '#mock-1',
  },
]
