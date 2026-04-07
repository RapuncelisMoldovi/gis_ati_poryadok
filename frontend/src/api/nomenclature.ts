import { api } from './client'

export interface NomenclatureGroupDto {
  code: string
  name: string
}

export async function fetchNomenclatureGroups(): Promise<NomenclatureGroupDto[]> {
  const { data } = await api.get<NomenclatureGroupDto[]>('/api/nomenclature-groups/')
  return data
}

export const NOMENCLATURE_PAGE_SIZE = 25

export type AvailabilityFilterParam = 'all' | 'has' | 'none'

export interface NomenclatureListItemDto {
  id: number
  nomenclature_number: string | null
  name: string
  unit: string
  quantity_in_system: number
  group_code: string | null
  group_name: string | null
}

export interface PaginatedNomenclatureResponse {
  count: number
  next: string | null
  previous: string | null
  results: NomenclatureListItemDto[]
}

export async function fetchNomenclatureList(params: {
  page: number
  group?: string
  search?: string
  availability: AvailabilityFilterParam
}): Promise<PaginatedNomenclatureResponse> {
  const { data } = await api.get<PaginatedNomenclatureResponse>('/api/nomenclature/', {
    params: {
      page: params.page,
      availability: params.availability,
      ...(params.group ? { group: params.group } : {}),
      ...(params.search ? { search: params.search } : {}),
    },
  })
  return data
}
