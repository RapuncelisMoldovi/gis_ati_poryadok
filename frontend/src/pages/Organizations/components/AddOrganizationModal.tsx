import { useEffect, useRef, useState } from 'react'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material'
import type {
  AddOrganizationFormValues,
  CreateEntityFormType,
  OrgTreeNodeItem,
  OrgUnitItem,
  OrgUnitType,
  WarehouseItem,
} from '../types'
import {
  cityToFormField,
  getAllowedCreateTypes,
  orderedOrgUnits,
  warehouseCategoryToFormType,
} from '../addOrgFormUtils'

export type AddOrganizationSubmitMode = 'close' | 'another'

export type OrganizationModalVariant = 'add' | 'edit'

interface AddOrganizationModalProps {
  open: boolean
  onClose: () => void
  variant: OrganizationModalVariant
  /** Только для variant === 'add' */
  defaultParentId: string | null
  /** Только для variant === 'edit' */
  editNode: OrgTreeNodeItem | null
  orgUnits: OrgUnitItem[]
  warehouses: WarehouseItem[]
  onSubmitAdd: (values: AddOrganizationFormValues, mode: AddOrganizationSubmitMode) => void | Promise<void>
  onSubmitEdit: (values: AddOrganizationFormValues) => void | Promise<void>
}

function emptyForm(parentId: string, firstType: CreateEntityFormType): AddOrganizationFormValues {
  return {
    name: '',
    codeName: '',
    parentId,
    createType: firstType,
    city: '',
    leader: '',
    fullAddress: '',
    phone: '',
    description: '',
  }
}

const ORG_TYPE_LABELS: Record<OrgUnitType, string> = {
  HEAD: 'Главное командование',
  BRANCH: 'Объединение',
  DIVISION: 'Соединение',
  SERVICE: 'Воинская часть',
  UNIT: 'Подразделение',
}

type PanelTab = 'main' | 'extra'

export function AddOrganizationModal({
  open,
  onClose,
  variant,
  defaultParentId,
  editNode,
  orgUnits,
  warehouses,
  onSubmitAdd,
  onSubmitEdit,
}: AddOrganizationModalProps) {
  const nameInputRef = useRef<HTMLInputElement | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [panel, setPanel] = useState<PanelTab>('main')
  const [form, setForm] = useState<AddOrganizationFormValues>(() => emptyForm('', 'HEAD'))

  const parentOptions = orderedOrgUnits(orgUnits)
  const isEditOrg = variant === 'edit' && editNode?.nodeKind === 'org'
  const isEditWarehouse = variant === 'edit' && editNode?.nodeKind === 'warehouse'
  const lockOrgStructure = isEditOrg

  const allowedTypes = lockOrgStructure
    ? [{ value: form.createType as CreateEntityFormType, label: ORG_TYPE_LABELS[form.createType as OrgUnitType] }]
    : getAllowedCreateTypes(form.parentId || null, orgUnits)

  useEffect(() => {
    if (!open) return
    setPanel('main')
    if (variant === 'add') {
      const parent = defaultParentId ?? ''
      const types = getAllowedCreateTypes(parent || null, orgUnits)
      const first = types[0]?.value ?? 'HEAD'
      setForm(emptyForm(parent, first))
      return
    }
    if (!editNode) return
    if (editNode.nodeKind === 'warehouse') {
      const w = warehouses.find((x) => x.id === editNode.id)
      if (!w) return
      setForm({
        name: w.name,
        codeName: w.codeName ?? '',
        parentId: w.orgUnitId,
        createType: warehouseCategoryToFormType(w.type),
        city: cityToFormField(w.city),
        leader: w.leader,
        fullAddress: w.fullAddress ?? '',
        phone: w.phone ?? '',
        description: w.description,
      })
      return
    }
    const o = orgUnits.find((x) => x.id === editNode.id)
    if (!o) return
    setForm({
      name: o.name,
      codeName: o.codeName ?? '',
      parentId: o.parentId ?? '',
      createType: o.type,
      city: cityToFormField(o.city),
      leader: o.leader,
      fullAddress: o.fullAddress ?? '',
      phone: o.phone ?? '',
      description: o.description,
    })
  }, [open, variant, defaultParentId, orgUnits, editNode, warehouses])

  useEffect(() => {
    if (!open || variant !== 'add') return
    const types = getAllowedCreateTypes(form.parentId || null, orgUnits)
    if (!types.some((t) => t.value === form.createType)) {
      const first = types[0]?.value
      if (first) setForm((f) => ({ ...f, createType: first }))
    }
  }, [form.parentId, open, orgUnits, variant])

  useEffect(() => {
    if (!open || variant !== 'edit' || !isEditWarehouse) return
    const types = getAllowedCreateTypes(form.parentId || null, orgUnits)
    if (!types.some((t) => t.value === form.createType)) {
      const first = types[0]?.value
      if (first) setForm((f) => ({ ...f, createType: first }))
    }
  }, [form.parentId, open, orgUnits, variant, isEditWarehouse])

  const handleField =
    (key: keyof AddOrganizationFormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value }))
    }

  const buildPayload = (): AddOrganizationFormValues => {
    const name = form.name.trim()
    return {
      ...form,
      name,
      codeName: form.codeName.trim(),
      city: form.city.trim(),
      leader: form.leader.trim(),
      fullAddress: form.fullAddress.trim(),
      phone: form.phone.trim(),
      description: form.description.trim(),
    }
  }

  const submitAdd = async (mode: AddOrganizationSubmitMode) => {
    const name = form.name.trim()
    if (!name || submitting) return
    const types = getAllowedCreateTypes(form.parentId || null, orgUnits)
    if (!types.some((t) => t.value === form.createType)) return

    const payload = buildPayload()

    setSubmitting(true)
    try {
      await Promise.resolve(onSubmitAdd(payload, mode))
    } catch {
      return
    } finally {
      setSubmitting(false)
    }

    if (mode === 'close') {
      onClose()
      return
    }

    const keepParent = form.parentId
    const keepType = form.createType
    setForm({
      ...emptyForm(keepParent, keepType),
      parentId: keepParent,
      createType: keepType,
    })
    setPanel('main')
    window.setTimeout(() => nameInputRef.current?.focus(), 0)
  }

  const submitEdit = async () => {
    const name = form.name.trim()
    if (!name || submitting) return
    if (isEditWarehouse) {
      const types = getAllowedCreateTypes(form.parentId || null, orgUnits)
      if (!types.some((t) => t.value === form.createType)) return
    }

    const payload = buildPayload()

    setSubmitting(true)
    try {
      await Promise.resolve(onSubmitEdit(payload))
    } catch {
      return
    } finally {
      setSubmitting(false)
    }
    onClose()
  }

  const dialogTitle =
    variant === 'edit' ? 'Редактирование организации или склада' : 'Добавление организации'

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth scroll="paper">
      <DialogTitle>{dialogTitle}</DialogTitle>
      <DialogContent dividers sx={{ pt: 1 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
          <Tabs value={panel} onChange={(_, v: PanelTab) => setPanel(v)}>
            <Tab value="main" label="Основное" />
            <Tab value="extra" label="Дополнительно" />
          </Tabs>
        </Box>

        {panel === 'main' && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              inputRef={nameInputRef}
              label="Действительное наименование"
              required
              fullWidth
              size="small"
              value={form.name}
              onChange={handleField('name')}
            />
            <TextField
              label="Условное наименование"
              fullWidth
              size="small"
              value={form.codeName}
              onChange={handleField('codeName')}
            />
            <FormControl fullWidth size="small">
              <InputLabel>Довольствующий орган</InputLabel>
              <Select
                label="Довольствующий орган"
                value={form.parentId}
                disabled={lockOrgStructure}
                onChange={(e) => setForm((f) => ({ ...f, parentId: e.target.value as string }))}
              >
                <MenuItem value="">
                  <Typography component="span" color="text.secondary">
                    &lt;нет&gt;
                  </Typography>
                </MenuItem>
                {parentOptions.map((o) => (
                  <MenuItem key={o.id} value={o.id}>
                    {o.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth size="small" required>
              <InputLabel>Тип</InputLabel>
              <Select
                label="Тип"
                value={form.createType}
                disabled={lockOrgStructure}
                onChange={(e) =>
                  setForm((f) => ({ ...f, createType: e.target.value as CreateEntityFormType }))
                }
              >
                {allowedTypes.map((t) => (
                  <MenuItem key={t.value} value={t.value}>
                    {t.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField label="Населенный пункт" fullWidth size="small" value={form.city} onChange={handleField('city')} />
            <TextField label="Руководитель" fullWidth size="small" value={form.leader} onChange={handleField('leader')} />
          </Box>
        )}

        {panel === 'extra' && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Полный адрес"
              fullWidth
              size="small"
              value={form.fullAddress}
              onChange={handleField('fullAddress')}
            />
            <TextField label="Телефон" fullWidth size="small" value={form.phone} onChange={handleField('phone')} />
            <TextField
              label="Описание"
              fullWidth
              multiline
              minRows={4}
              value={form.description}
              onChange={handleField('description')}
            />
          </Box>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, gap: 1, flexWrap: 'wrap' }}>
        <Button onClick={onClose} color="inherit" disabled={submitting}>
          Отмена
        </Button>
        {variant === 'add' ? (
          <>
            <Box sx={{ flex: 1 }} />
            <Button
              variant="contained"
              onClick={() => void submitAdd('close')}
              disabled={!form.name.trim() || submitting}
            >
              Создать
            </Button>
            <Button
              variant="outlined"
              onClick={() => void submitAdd('another')}
              disabled={!form.name.trim() || submitting}
            >
              Создать и добавить ещё
            </Button>
          </>
        ) : (
          <>
            <Box sx={{ flex: 1 }} />
            <Button
              variant="contained"
              onClick={() => void submitEdit()}
              disabled={!form.name.trim() || submitting}
            >
              Сохранить изменения
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  )
}
