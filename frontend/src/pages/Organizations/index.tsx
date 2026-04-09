import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Box, CircularProgress, Typography } from '@mui/material'
import axios from 'axios'
import {
  createOrganizationOrWarehouse,
  deleteOrgUnitApi,
  deleteWarehouseApi,
  fetchOrganizationsCatalog,
  updateOrgUnitApi,
  updateWarehouseApi,
} from '../../api/organizations'
import { buildTree, getDescendantsCount } from './mockData'
import { OrgToolbar } from './components/OrgToolbar'
import { OrgTree } from './components/OrgTree'
import { OrgUnitCard } from './components/OrgUnitCard'
import { WarehouseCard } from './components/WarehouseCard'
import { AddOrganizationModal } from './components/AddOrganizationModal'
import type { AddOrganizationSubmitMode } from './components/AddOrganizationModal'
import { DeleteOrganizationDialog } from './components/DeleteOrganizationDialog'
import { pathIdsFromRoot } from './addOrgFormUtils'
import type { AddOrganizationFormValues, OrganizationsTab, OrgTreeNodeItem, OrgUnitItem, WarehouseItem } from './types'

type CatalogState = {
  orgUnits: OrgUnitItem[]
  warehouses: WarehouseItem[]
  lookupOrgUnits: OrgUnitItem[]
  systemRootOrgUnitIds: string[]
}

export function Organizations() {
  const [search, setSearch] = useState('')
  const [catalog, setCatalog] = useState<CatalogState>({
    orgUnits: [],
    warehouses: [],
    lookupOrgUnits: [],
    systemRootOrgUnitIds: [],
  })
  const { orgUnits, warehouses, lookupOrgUnits, systemRootOrgUnitIds } = catalog

  const orgUnitsMerged = useMemo(() => [...orgUnits, ...lookupOrgUnits], [orgUnits, lookupOrgUnits])

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const [selectedKind, setSelectedKind] = useState<'org' | 'warehouse'>('org')
  const [tab, setTab] = useState<OrganizationsTab>('info')
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  const [addModalOpen, setAddModalOpen] = useState(false)
  const [addModalParentId, setAddModalParentId] = useState<string | null>(null)
  const [editNode, setEditNode] = useState<OrgTreeNodeItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<OrgTreeNodeItem | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setLoadError(null)
    fetchOrganizationsCatalog()
      .then((data) => {
        if (cancelled) return
        setCatalog(data)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        const msg = err && typeof err === 'object' && 'message' in err ? String((err as Error).message) : 'Не удалось загрузить данные'
        setLoadError(msg)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (loading || orgUnits.length === 0) return
    const ok =
      selectedId &&
      (selectedKind === 'org'
        ? orgUnits.some((o) => o.id === selectedId)
        : warehouses.some((w) => w.id === selectedId))
    if (ok) return
    const nid = orgUnits[0].id
    setSelectedId(nid)
    setSelectedKind('org')
    setExpandedIds(new Set(pathIdsFromRoot(orgUnitsMerged, nid)))
  }, [loading, orgUnits, warehouses, selectedId, selectedKind, orgUnitsMerged])

  const filteredOrgUnits = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return orgUnits
    return orgUnits.filter((item) => {
      const cn = item.codeName?.toLowerCase() ?? ''
      return (
        item.name.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query) ||
        cn.includes(query)
      )
    })
  }, [search, orgUnits])

  const treeData = useMemo(
    () =>
      buildTree(filteredOrgUnits, warehouses, {
        systemRootOrgUnitIds: new Set(systemRootOrgUnitIds),
      }),
    [filteredOrgUnits, warehouses, systemRootOrgUnitIds],
  )

  const selectedWarehouse = useMemo(
    () => (selectedKind === 'warehouse' ? warehouses.find((item) => item.id === selectedId) ?? null : null),
    [selectedId, selectedKind, warehouses],
  )

  const selectedOrgUnit = useMemo(() => {
    if (!orgUnits.length) {
      return null
    }
    if (selectedWarehouse) {
      return (
        orgUnitsMerged.find((item) => item.id === selectedWarehouse.orgUnitId) ?? orgUnits[0]
      )
    }
    return orgUnits.find((item) => item.id === selectedId) ?? orgUnits[0]
  }, [selectedId, selectedWarehouse, orgUnits, orgUnitsMerged])

  const childRows = useMemo(() => {
    if (!selectedOrgUnit) return []
    return orgUnits
      .filter((item) => item.parentId === selectedOrgUnit.id)
      .map((item) => ({
        id: item.id,
        name: item.name,
        leader: item.leader,
        warehousesCount: item.warehousesCount,
        descendantsCount: getDescendantsCount(orgUnits, item.id),
      }))
  }, [selectedOrgUnit, orgUnits])

  const supplyingOrganName = useMemo(() => {
    if (!selectedOrgUnit || !selectedOrgUnit.parentId) return '—'
    return orgUnitsMerged.find((o) => o.id === selectedOrgUnit.parentId)?.name ?? '—'
  }, [selectedOrgUnit, orgUnitsMerged])

  useEffect(() => {
    if (!selectedWarehouse && selectedOrgUnit?.type === 'UNIT' && tab === 'children') {
      setTab('info')
    }
  }, [selectedWarehouse, selectedOrgUnit?.type, tab])

  const handleToggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleSelectNode = (node: OrgTreeNodeItem) => {
    setSelectedId(node.id)
    setSelectedKind(node.nodeKind === 'warehouse' ? 'warehouse' : 'org')
  }

  const closeOrgModal = useCallback(() => {
    setAddModalOpen(false)
    setEditNode(null)
  }, [])

  const openAddModal = useCallback((parentId: string | null) => {
    setSaveError(null)
    setEditNode(null)
    setAddModalParentId(parentId)
    setAddModalOpen(true)
  }, [])

  const handleRequestEdit = useCallback((node: OrgTreeNodeItem) => {
    setSaveError(null)
    setEditNode(node)
    setAddModalOpen(true)
  }, [])

  const handleRequestDelete = useCallback((node: OrgTreeNodeItem) => {
    setSaveError(null)
    setDeleteTarget(node)
  }, [])

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    setSaveError(null)
    try {
      if (deleteTarget.nodeKind === 'warehouse') {
        await deleteWarehouseApi(deleteTarget.id)
      } else {
        await deleteOrgUnitApi(deleteTarget.id)
      }
      const next = await fetchOrganizationsCatalog()
      setCatalog(next)
      setDeleteTarget(null)
    } catch (err: unknown) {
      let msg = 'Не удалось удалить'
      if (axios.isAxiosError(err)) {
        const d = err.response?.data as { detail?: string } | undefined
        if (d?.detail && typeof d.detail === 'string') {
          msg = d.detail
        }
      }
      setSaveError(msg)
    } finally {
      setDeleteLoading(false)
    }
  }, [deleteTarget])

  const handleEditSubmit = useCallback(
    async (values: AddOrganizationFormValues) => {
      if (!editNode) return
      setSaveError(null)
      try {
        if (editNode.nodeKind === 'warehouse') {
          await updateWarehouseApi(editNode.id, values)
        } else {
          const org = orgUnitsMerged.find((o) => o.id === editNode.id)
          await updateOrgUnitApi(editNode.id, values, org?.code ?? '')
        }
        const next = await fetchOrganizationsCatalog()
        setCatalog(next)
      } catch (err: unknown) {
        let msg = 'Не удалось сохранить изменения'
        if (axios.isAxiosError(err)) {
          const d = err.response?.data as { detail?: string } | undefined
          if (d?.detail && typeof d.detail === 'string') {
            msg = d.detail
          }
        }
        setSaveError(msg)
        throw err
      }
    },
    [editNode, orgUnitsMerged],
  )

  const handleAddSubmit = useCallback(async (values: AddOrganizationFormValues, mode: AddOrganizationSubmitMode) => {
    setSaveError(null)
    try {
      const { kind, id } = await createOrganizationOrWarehouse(values)
      const next = await fetchOrganizationsCatalog()
      setCatalog(next)
      if (mode === 'close') {
        queueMicrotask(() => {
          const merged = [...next.orgUnits, ...next.lookupOrgUnits]
          const path =
            kind === 'org'
              ? pathIdsFromRoot(merged, id)
              : pathIdsFromRoot(merged, next.warehouses.find((w) => w.id === id)!.orgUnitId)
          setExpandedIds((prev) => {
            const n = new Set(prev)
            path.forEach((x) => n.add(x))
            return n
          })
          setSelectedId(id)
          setSelectedKind(kind === 'warehouse' ? 'warehouse' : 'org')
          setTab('info')
        })
      }
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as Error).message)
          : 'Не удалось сохранить'
      setSaveError(msg)
      throw err
    }
  }, [])

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 320 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (loadError) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{loadError}</Alert>
      </Box>
    )
  }

  return (
    <Box sx={{ minHeight: '100%', bgcolor: '#f6f8fb' }}>
      <Box sx={{ maxWidth: 1700, mx: 'auto', px: 2, py: 2 }}>
        <Box component="nav" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <Link to="/dashboard" style={{ textDecoration: 'none' }}>
            <Typography component="span" variant="body2" color="text.secondary" sx={{ '&:hover': { color: 'primary.main' } }}>
              Главная
            </Typography>
          </Link>
          <Typography component="span" variant="body2" color="text.secondary">/</Typography>
          <Typography component="span" variant="body2" color="text.secondary">Справочники</Typography>
          <Typography component="span" variant="body2" color="text.secondary">/</Typography>
          <Typography variant="body2" fontWeight={600} color="text.primary">Организации</Typography>
        </Box>

        <Typography variant="h5" fontWeight={600} color="primary.dark" sx={{ mb: 1 }}>
          Организации
        </Typography>

        {saveError ? (
          <Alert severity="error" sx={{ mb: 1 }} onClose={() => setSaveError(null)}>
            {saveError}
          </Alert>
        ) : null}

        <OrgToolbar search={search} onSearchChange={setSearch} onAddClick={() => openAddModal(null)} />

        <Box
          sx={{
            mt: 1.5,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '35% 65%' },
            gap: 2,
            height: 'calc(100vh - 190px)',
            minHeight: 520,
          }}
        >
          <Box sx={{ minHeight: 0 }}>
            <OrgTree
              tree={treeData}
              selectedId={selectedId}
              selectedKind={selectedKind}
              expandedIds={expandedIds}
              onToggleExpand={handleToggleExpand}
              onSelect={handleSelectNode}
              onAddChild={(parentOrgId) => openAddModal(parentOrgId)}
              onRequestDelete={handleRequestDelete}
              onRequestEdit={handleRequestEdit}
            />
          </Box>

          <Box
            sx={{
              minHeight: 0,
              bgcolor: 'background.paper',
              border: '1px solid #e6edf5',
              borderRadius: 2,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {selectedOrgUnit && selectedWarehouse ? (
              <WarehouseCard warehouse={selectedWarehouse} orgUnit={selectedOrgUnit} />
            ) : selectedOrgUnit ? (
              <OrgUnitCard
                tab={tab}
                onTabChange={setTab}
                selectedOrgUnit={selectedOrgUnit}
                supplyingOrganName={supplyingOrganName}
                childRows={childRows}
              />
            ) : (
              <Box sx={{ p: 2 }}>
                <Typography color="text.secondary">Нет данных об организациях.</Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      <AddOrganizationModal
        open={addModalOpen}
        onClose={closeOrgModal}
        variant={editNode ? 'edit' : 'add'}
        defaultParentId={addModalParentId}
        editNode={editNode}
        orgUnits={orgUnitsMerged}
        warehouses={warehouses}
        onSubmitAdd={handleAddSubmit}
        onSubmitEdit={handleEditSubmit}
      />

      <DeleteOrganizationDialog
        open={deleteTarget != null}
        entityName={deleteTarget ? deleteTarget.name : ''}
        loading={deleteLoading}
        onCancel={() => {
          if (!deleteLoading) setDeleteTarget(null)
        }}
        onConfirm={handleDeleteConfirm}
      />
    </Box>
  )
}


