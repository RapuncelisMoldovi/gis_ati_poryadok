import type { OperationRecord, OperationStatus, OperationType, TreeNode } from './types'

export const OPERATION_TYPE_LABELS: Record<OperationType, string> = {
  transfer: 'Передача',
  receive: 'Прием',
  writeoff: 'Списание',
  install: 'Установка',
  withdraw: 'Изъятие',
  category_change: 'Изм. к/с',
}

export const OPERATION_STATUS_LABELS: Record<OperationStatus, string> = {
  draft: 'Черновик',
  on_approval: 'На соглас.',
  ready: 'Готов',
  conducted: 'Проведен',
  cancelled: 'Отменен',
}

export const SUBDIVISION_TREE: TreeNode[] = [
  {
    id: 'dep-1',
    name: 'Цех №1',
    children: [
      { id: 'dep-1-1', name: 'Участок сборки', children: [] },
      { id: 'dep-1-2', name: 'Склад комплектующих', children: [] },
    ],
  },
  {
    id: 'dep-2',
    name: 'Цех №2',
    children: [{ id: 'dep-2-1', name: 'Испытательный стенд', children: [] }],
  },
  {
    id: 'dep-3',
    name: 'Авиационная база',
    children: [{ id: 'dep-3-1', name: 'Технический отряд', children: [] }],
  },
]

function daysAgo(days: number) {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString().slice(0, 10)
}

const SAMPLE_ITEMS = [
  {
    nomenclatureNumber: '1776306011',
    name: 'Парашют запасной З-5',
    serialNumber: 'SN-000013',
    category: 'II',
    quantity: 3,
  },
  {
    nomenclatureNumber: '1776402001',
    name: 'Стропы парашютные С-1',
    serialNumber: 'SN-000125',
    category: 'I',
    quantity: 12,
  },
]

export const OPERATIONS: OperationRecord[] = [
  {
    id: 'op-001',
    type: 'transfer',
    senderSubdivisionId: 'dep-1-2',
    senderSubdivisionName: 'Склад комплектующих',
    receiverSubdivisionId: 'dep-2-1',
    receiverSubdivisionName: 'Испытательный стенд',
    documentNumber: 'ОП-0001/25',
    positionsCount: 2,
    status: 'draft',
    author: 'Иванов И.И.',
    createdAt: daysAgo(4),
    conductedAt: null,
    approvals: [
      { position: 'Начальник службы', fullName: 'Петров П.П.', approvedAt: null, approved: false },
      { position: 'Тех. директор', fullName: 'Сидоров С.С.', approvedAt: null, approved: false },
    ],
    items: SAMPLE_ITEMS,
  },
  {
    id: 'op-002',
    type: 'receive',
    senderSubdivisionId: 'dep-3-1',
    senderSubdivisionName: 'Технический отряд',
    receiverSubdivisionId: 'dep-1-1',
    receiverSubdivisionName: 'Участок сборки',
    documentNumber: 'ОП-0002/25',
    positionsCount: 1,
    status: 'on_approval',
    author: 'Смирнов С.С.',
    createdAt: daysAgo(3),
    conductedAt: null,
    approvals: [
      { position: 'Начальник цеха', fullName: 'Козлов К.К.', approvedAt: daysAgo(2), approved: true },
      { position: 'Главный инженер', fullName: 'Новиков Н.Н.', approvedAt: null, approved: false },
    ],
    items: [SAMPLE_ITEMS[0]],
  },
  {
    id: 'op-003',
    type: 'writeoff',
    senderSubdivisionId: 'dep-2',
    senderSubdivisionName: 'Цех №2',
    receiverSubdivisionId: 'dep-3',
    receiverSubdivisionName: 'Авиационная база',
    documentNumber: 'ОП-0003/25',
    positionsCount: 3,
    status: 'ready',
    author: 'Климов А.А.',
    createdAt: daysAgo(7),
    conductedAt: null,
    approvals: [
      { position: 'Начальник службы', fullName: 'Орлов О.О.', approvedAt: daysAgo(6), approved: true },
    ],
    items: [...SAMPLE_ITEMS, { ...SAMPLE_ITEMS[0], serialNumber: 'SN-000014', quantity: 1 }],
  },
  {
    id: 'op-004',
    type: 'install',
    senderSubdivisionId: 'dep-1',
    senderSubdivisionName: 'Цех №1',
    receiverSubdivisionId: 'dep-1-1',
    receiverSubdivisionName: 'Участок сборки',
    documentNumber: 'ОП-0004/25',
    positionsCount: 1,
    status: 'conducted',
    author: 'Морозов М.М.',
    createdAt: daysAgo(1),
    conductedAt: daysAgo(0),
    approvals: [
      { position: 'Главный инженер', fullName: 'Шестаков Ш.Ш.', approvedAt: daysAgo(1), approved: true },
    ],
    items: [SAMPLE_ITEMS[1]],
  },
  {
    id: 'op-005',
    type: 'withdraw',
    senderSubdivisionId: 'dep-2-1',
    senderSubdivisionName: 'Испытательный стенд',
    receiverSubdivisionId: 'dep-1-2',
    receiverSubdivisionName: 'Склад комплектующих',
    documentNumber: 'ОП-0005/25',
    positionsCount: 2,
    status: 'cancelled',
    author: 'Егоров Е.Е.',
    createdAt: daysAgo(10),
    conductedAt: null,
    approvals: [
      { position: 'Начальник отдела', fullName: 'Лебедев Л.Л.', approvedAt: null, approved: false },
    ],
    items: SAMPLE_ITEMS,
  },
  ...Array.from({ length: 9 }, (_, i) => {
    const idx = i + 6
    const statusPool: OperationStatus[] = ['draft', 'on_approval', 'ready', 'conducted', 'cancelled']
    const typePool: OperationType[] = ['transfer', 'receive', 'writeoff', 'install', 'withdraw', 'category_change']
    const status = statusPool[i % statusPool.length]
    return {
      id: `op-${String(idx).padStart(3, '0')}`,
      type: typePool[i % typePool.length],
      senderSubdivisionId: i % 2 ? 'dep-1-1' : 'dep-2',
      senderSubdivisionName: i % 2 ? 'Участок сборки' : 'Цех №2',
      receiverSubdivisionId: i % 2 ? 'dep-3-1' : 'dep-1-2',
      receiverSubdivisionName: i % 2 ? 'Технический отряд' : 'Склад комплектующих',
      documentNumber: `ОП-${String(idx).padStart(4, '0')}/25`,
      positionsCount: (i % 4) + 1,
      status,
      author: ['Иванов И.И.', 'Петров П.П.', 'Сидоров С.С.', 'Климов А.А.'][i % 4],
      createdAt: daysAgo((i % 8) + 1),
      conductedAt: status === 'conducted' ? daysAgo(i % 2) : null,
      approvals: [
        {
          position: 'Начальник службы',
          fullName: 'Петров П.П.',
          approvedAt: status === 'draft' ? null : daysAgo((i % 5) + 1),
          approved: status !== 'draft',
        },
      ],
      items: [
        {
          nomenclatureNumber: `17763${String(i % 10).padStart(2, '0')}011`,
          name: `Комплект АТИ ${idx}`,
          serialNumber: `SN-${String(1000 + idx)}`,
          category: ['I', 'II', 'III'][i % 3],
          quantity: (i % 6) + 1,
        },
      ],
    } satisfies OperationRecord
  }),
]

