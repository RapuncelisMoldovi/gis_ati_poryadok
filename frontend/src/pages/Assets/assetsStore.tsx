import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type {
  AssetsFiltersState,
  AssetsPageState,
  AssetsViewMode,
  PaginationState,
  SortState,
} from './types'

const defaultFilters: AssetsFiltersState = {
  subdivisionId: '',
  category: '',
  type: '',
  resourceMin: 0,
  resourceMax: 100,
  status: '',
  dateFrom: '',
  dateTo: '',
}

const defaultPagination: PaginationState = {
  page: 1,
  pageSize: 20,
  totalCount: 0,
}

const defaultSort: SortState = {
  field: 'name',
  order: 'asc',
}

const initialState: AssetsPageState = {
  viewMode: 'list',
  selectedSubdivisionId: null,
  expandedRowId: null,
  searchQuery: '',
  filters: defaultFilters,
  pagination: defaultPagination,
  sorting: defaultSort,
  selectedRowIds: new Set(),
}

type AssetsStoreContextValue = {
  state: AssetsPageState
  setViewMode: (mode: AssetsViewMode) => void
  setSelectedSubdivisionId: (id: string | null) => void
  setExpandedRowId: (id: string | null) => void
  setSearchQuery: (q: string) => void
  setFilters: (f: AssetsFiltersState | ((prev: AssetsFiltersState) => AssetsFiltersState)) => void
  setPagination: (p: Partial<PaginationState>) => void
  setSorting: (s: Partial<SortState>) => void
  toggleRowSelection: (id: string) => void
  clearFilters: () => void
}

const AssetsStoreContext = createContext<AssetsStoreContextValue | null>(null)

export function AssetsStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AssetsPageState>(initialState)

  const setViewMode = useCallback((viewMode: AssetsViewMode) => {
    setState((s) => ({ ...s, viewMode }))
  }, [])

  const setSelectedSubdivisionId = useCallback((selectedSubdivisionId: string | null) => {
    setState((s) => ({ ...s, selectedSubdivisionId }))
  }, [])

  const setExpandedRowId = useCallback((expandedRowId: string | null) => {
    setState((s) => ({ ...s, expandedRowId }))
  }, [])

  const setSearchQuery = useCallback((searchQuery: string) => {
    setState((s) => ({ ...s, searchQuery }))
  }, [])

  const setFilters = useCallback(
    (payload: AssetsFiltersState | ((prev: AssetsFiltersState) => AssetsFiltersState)) => {
      setState((s) => ({
        ...s,
        filters: typeof payload === 'function' ? payload(s.filters) : payload,
      }))
    },
    []
  )

  const setPagination = useCallback((payload: Partial<PaginationState>) => {
    setState((s) => ({
      ...s,
      pagination: { ...s.pagination, ...payload },
    }))
  }, [])

  const setSorting = useCallback((payload: Partial<SortState>) => {
    setState((s) => ({
      ...s,
      sorting: { ...s.sorting, ...payload },
    }))
  }, [])

  const toggleRowSelection = useCallback((id: string) => {
    setState((s) => {
      const next = new Set(s.selectedRowIds)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return { ...s, selectedRowIds: next }
    })
  }, [])

  const clearFilters = useCallback(() => {
    setState((s) => ({
      ...s,
      filters: defaultFilters,
      searchQuery: '',
    }))
  }, [])

  const value = useMemo<AssetsStoreContextValue>(
    () => ({
      state,
      setViewMode,
      setSelectedSubdivisionId,
      setExpandedRowId,
      setSearchQuery,
      setFilters,
      setPagination,
      setSorting,
      toggleRowSelection,
      clearFilters,
    }),
    [
      state,
      setViewMode,
      setSelectedSubdivisionId,
      setExpandedRowId,
      setSearchQuery,
      setFilters,
      setPagination,
      setSorting,
      toggleRowSelection,
      clearFilters,
    ]
  )

  return (
    <AssetsStoreContext.Provider value={value}>
      {children}
    </AssetsStoreContext.Provider>
  )
}

export function useAssetsStore() {
  const ctx = useContext(AssetsStoreContext)
  if (!ctx) throw new Error('useAssetsStore must be used within AssetsStoreProvider')
  return ctx
}
