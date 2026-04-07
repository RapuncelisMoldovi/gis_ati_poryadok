import type { OrgTreeNodeItem, OrgUnitItem, WarehouseItem } from './types'

export const orgUnitsMock: OrgUnitItem[] = [
  {
    id: 'ou-head',
    name: 'Главное командование',
    codeName: 'ГК',
    type: 'HEAD',
    code: 'HEAD',
    city: 'Москва',
    parentId: null,
    warehousesCount: 2,
    leader: 'Генерал-майор С. В. Орлов',
    createdAt: '2015-02-10',
    description: 'Центральный орган управления и контроля.',
    status: 'active',
  },
  {
    id: 'ou-branch-mow',
    name: 'Объединение Москва',
    type: 'BRANCH',
    code: 'MOW',
    city: 'Москва',
    parentId: 'ou-head',
    warehousesCount: 2,
    leader: 'Полковник А. Н. Мельников',
    createdAt: '2016-03-14',
    description: 'Координирует воинские части московского региона.',
    status: 'active',
  },
  {
    id: 'ou-division-mow',
    name: 'Соединение связи',
    type: 'DIVISION',
    code: 'DIV-MOW',
    city: 'Москва',
    parentId: 'ou-branch-mow',
    warehousesCount: 0,
    leader: 'Подполковник В. Р. Козлов',
    createdAt: '2016-08-01',
    description: 'Оперативное соединение по направлению связи.',
    status: 'active',
  },
  {
    id: 'ou-service-comms',
    name: 'Воинская часть связи',
    type: 'SERVICE',
    code: 'SV-01',
    city: 'Москва',
    parentId: 'ou-division-mow',
    warehousesCount: 1,
    leader: 'Подполковник И. П. Иванов',
    createdAt: '2017-06-01',
    description: 'Обеспечивает связь и радиотехническое взаимодействие.',
    status: 'active',
  },
  {
    id: 'ou-unit-rto',
    name: 'Подразделение РТО',
    type: 'UNIT',
    code: 'RTO-11',
    city: 'Москва',
    parentId: 'ou-service-comms',
    warehousesCount: 0,
    leader: 'Капитан Д. С. Сидоров',
    createdAt: '2019-09-12',
    description: 'Радиотехническое обеспечение и эксплуатация оборудования.',
    status: 'active',
  },
  {
    id: 'ou-unit-cable',
    name: 'Кабельное подразделение',
    type: 'UNIT',
    code: 'CBL-12',
    city: 'Москва',
    parentId: 'ou-service-comms',
    warehousesCount: 0,
    leader: 'Старший лейтенант К. А. Попов',
    createdAt: '2020-01-20',
    description: 'Прокладка и обслуживание кабельных линий.',
    status: 'active',
  },
  {
    id: 'ou-service-repair',
    name: 'Воинская часть ремонта',
    type: 'SERVICE',
    code: 'SV-02',
    city: 'Москва',
    parentId: 'ou-branch-mow',
    warehousesCount: 0,
    leader: 'Подполковник М. В. Федоров',
    createdAt: '2018-04-30',
    description: 'Ремонт и сопровождение имущества по заявкам.',
    status: 'active',
  },
  {
    id: 'ou-unit-workshop',
    name: 'Ремонтное подразделение',
    type: 'UNIT',
    code: 'RPR-21',
    city: 'Москва',
    parentId: 'ou-service-repair',
    warehousesCount: 1,
    leader: 'Майор Н. О. Смирнов',
    createdAt: '2019-11-03',
    description: 'Проведение капитального и среднего ремонта.',
    status: 'active',
  },
]

export const warehousesMock: WarehouseItem[] = [
  {
    id: 'wh-1',
    name: 'Центральный склад №1',
    code: 'HEAD-WH-1',
    city: 'Москва',
    type: 'Основной',
    status: 'Онлайн',
    orgUnitId: 'ou-head',
    leader: 'Полковник В. П. Соколов',
    createdAt: '2015-03-01',
    description: 'Центральное хранение и учёт имущества главного командования.',
  },
  {
    id: 'wh-2',
    name: 'Центральный склад №2',
    code: 'HEAD-WH-2',
    city: 'Москва',
    type: 'Окружной',
    status: 'Онлайн',
    orgUnitId: 'ou-head',
    leader: 'Подполковник А. Ю. Волков',
    createdAt: '2016-08-15',
    description: 'Резервное хранение и распределение по окружным объединениям.',
  },
  {
    id: 'wh-3',
    name: 'Склад объединения Москва',
    code: 'MOW-WH-1',
    city: 'Москва',
    type: 'Основной',
    status: 'Онлайн',
    orgUnitId: 'ou-branch-mow',
    leader: 'Майор С. Н. Громов',
    createdAt: '2016-04-20',
    description: 'Основной склад объединения для оперативной выдачи имущества.',
  },
  {
    id: 'wh-4',
    name: 'Резервный склад объединения',
    code: 'MOW-WH-2',
    city: 'Москва',
    type: 'Локальный',
    status: 'Офлайн',
    orgUnitId: 'ou-branch-mow',
    leader: 'Капитан Д. Л. Орлов',
    createdAt: '2018-11-05',
    description: 'Резервное хранение, вывод из эксплуатации по графику.',
  },
  {
    id: 'wh-5',
    name: 'Склад воинской части связи',
    code: 'SV01-WH-1',
    city: 'Москва',
    type: 'Локальный',
    status: 'Онлайн',
    orgUnitId: 'ou-service-comms',
    leader: 'Старший лейтенант П. К. Белов',
    createdAt: '2018-02-12',
    description: 'Локальное хранение имущества воинской части связи.',
  },
  {
    id: 'wh-7',
    name: 'Склад воинской части ремонта',
    code: 'SV02-WH-1',
    city: 'Москва',
    type: 'Окружной',
    status: 'Онлайн',
    orgUnitId: 'ou-service-repair',
    leader: 'Майор И. С. Крылов',
    createdAt: '2019-05-30',
    description: 'Хранение запасных частей и ремонтного фонда.',
  },
]

export function buildTree(
  items: OrgUnitItem[],
  warehouses: WarehouseItem[],
  options?: { systemRootOrgUnitIds?: Set<string> },
): OrgTreeNodeItem[] {
  const systemRoots = options?.systemRootOrgUnitIds
  const map = new Map<string, OrgTreeNodeItem>()
  const roots: OrgTreeNodeItem[] = []

  const childCounts = new Map<string, number>()
  const countBadgeChildren = (parent: OrgUnitItem): number => {
    const direct = items.filter((c) => c.parentId === parent.id)
    if (parent.type === 'SERVICE') {
      return direct.filter((c) => c.type === 'UNIT').length
    }
    return direct.filter((c) => c.type === 'BRANCH' || c.type === 'DIVISION' || c.type === 'SERVICE').length
  }
  items.forEach((parent) => {
    childCounts.set(parent.id, countBadgeChildren(parent))
  })

  items.forEach((item) =>
    map.set(item.id, {
      ...item,
      nodeKind: 'org',
      childCountBadge: `${childCounts.get(item.id) ?? 0} ${item.type === 'SERVICE' ? 'подразделений' : 'служб'}`,
      children: [],
    }),
  )
  map.forEach((node) => {
    if (node.nodeKind !== 'org') return
    if (!node.parentId) {
      roots.push(node)
      return
    }
    const parent = map.get(node.parentId)
    if (parent) parent.children.push(node)
  })

  warehouses.forEach((warehouse) => {
    const parent = map.get(warehouse.orgUnitId)
    if (parent && parent.nodeKind === 'org') {
      if (parent.type === 'UNIT') return
      parent.children.push({
        id: warehouse.id,
        nodeKind: 'warehouse',
        name: warehouse.name,
        codeName: warehouse.codeName,
        code: warehouse.code,
        city: warehouse.city,
        parentId: warehouse.orgUnitId,
        parentOrgType: parent.type,
        warehouseType: warehouse.type,
        status: warehouse.status,
        children: [],
      })
      return
    }
    if (systemRoots?.has(warehouse.orgUnitId)) {
      roots.push({
        id: warehouse.id,
        nodeKind: 'warehouse',
        name: warehouse.name,
        codeName: warehouse.codeName,
        code: warehouse.code,
        city: warehouse.city,
        parentId: warehouse.orgUnitId,
        parentOrgType: 'HEAD',
        warehouseType: warehouse.type,
        status: warehouse.status,
        children: [],
      })
    }
  })

  const byNodeOrder = (a: OrgTreeNodeItem, b: OrgTreeNodeItem) => {
    if (a.nodeKind !== b.nodeKind) return a.nodeKind === 'warehouse' ? -1 : 1
    return a.name.localeCompare(b.name, 'ru')
  }

  map.forEach((node) => {
    if (node.nodeKind !== 'org') return
    node.children.sort(byNodeOrder)
  })

  roots.sort(byNodeOrder)
  return roots
}

export function getDescendantsCount(items: OrgUnitItem[], orgUnitId: string): number {
  const childrenMap = new Map<string, string[]>()
  items.forEach((item) => {
    if (!item.parentId) return
    const arr = childrenMap.get(item.parentId) ?? []
    arr.push(item.id)
    childrenMap.set(item.parentId, arr)
  })

  let count = 0
  const stack = [...(childrenMap.get(orgUnitId) ?? [])]
  while (stack.length > 0) {
    const current = stack.pop()
    if (!current) continue
    count += 1
    const children = childrenMap.get(current) ?? []
    stack.push(...children)
  }
  return count
}
