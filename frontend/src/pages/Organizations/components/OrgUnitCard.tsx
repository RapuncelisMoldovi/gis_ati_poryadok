import { Box, Chip, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material'
import type { OrgUnitItem, OrganizationsTab } from '../types'
import { OrgTabs } from './OrgTabs'

interface OrgUnitCardProps {
  tab: OrganizationsTab
  onTabChange: (tab: OrganizationsTab) => void
  selectedOrgUnit: OrgUnitItem
  /** Родитель в дереве (довольствующий орган для подразделения) */
  supplyingOrganName: string
  childRows: Array<{
    id: string
    name: string
    leader: string
    warehousesCount: number
    descendantsCount: number
  }>
}

function typeToLabel(type: OrgUnitItem['type']) {
  if (type === 'HEAD') return 'Главное командование'
  if (type === 'BRANCH') return 'Объединение'
  if (type === 'DIVISION') return 'Соединение'
  if (type === 'SERVICE') return 'Воинская часть'
  return 'Подразделение'
}

export function OrgUnitCard({ tab, onTabChange, selectedOrgUnit, supplyingOrganName, childRows }: OrgUnitCardProps) {
  const showCity = selectedOrgUnit.type !== 'UNIT'
  const isHeadBranchOrDivision =
    selectedOrgUnit.type === 'HEAD' || selectedOrgUnit.type === 'BRANCH' || selectedOrgUnit.type === 'DIVISION'
  const descendantsColumnLabel = isHeadBranchOrDivision ? 'Количество воинских частей' : 'Количество подразделений'
  const emptyChildrenMessage = isHeadBranchOrDivision
    ? 'Подчиненные воинские части и склады отсутствуют'
    : selectedOrgUnit.type === 'SERVICE'
      ? 'Подразделения отсутствуют'
      : 'Дочерние подразделения отсутствуют'

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 2,
          bgcolor: 'background.paper',
          borderBottom: '1px solid #e6edf5',
          px: 2,
          py: 1.5,
        }}
      >
        <Typography variant="h6" color="primary.dark">
          {selectedOrgUnit.name}
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
          <Chip label={selectedOrgUnit.status === 'active' ? 'Онлайн' : 'Офлайн'} color="success" size="small" />
          <Chip label={typeToLabel(selectedOrgUnit.type)} variant="outlined" size="small" />
          {showCity && <Chip label={selectedOrgUnit.city} size="small" />}
        </Box>
        <Box sx={{ mt: 1 }}>
          <OrgTabs
            value={tab}
            onChange={onTabChange}
            orgUnitType={selectedOrgUnit.type}
            showChildrenTab={selectedOrgUnit.type !== 'UNIT'}
          />
        </Box>
      </Box>

      <Box sx={{ overflowY: 'auto', minHeight: 0 }}>
        {tab === 'info' && (
          <Box sx={{ p: 2, display: 'grid', gridTemplateColumns: '170px 1fr', rowGap: 1.2, columnGap: 2 }}>
            <Typography color="text.secondary">Действительное наименование</Typography>
            <Typography>{selectedOrgUnit.name}</Typography>
            <Typography color="text.secondary">Условное наименование</Typography>
            <Typography>{selectedOrgUnit.codeName?.trim() ? selectedOrgUnit.codeName : '—'}</Typography>
            <Typography color="text.secondary">Почтовый адрес</Typography>
            <Typography>{selectedOrgUnit.fullAddress?.trim() ? selectedOrgUnit.fullAddress : '—'}</Typography>
            <Typography color="text.secondary">Руководитель</Typography>
            <Typography>{selectedOrgUnit.leader}</Typography>
            <Typography color="text.secondary">Номер телефона</Typography>
            <Typography>{selectedOrgUnit.phone?.trim() ? selectedOrgUnit.phone : '—'}</Typography>
            <Typography color="text.secondary">Описание</Typography>
            <Typography>{selectedOrgUnit.description}</Typography>
            {selectedOrgUnit.type !== 'HEAD' && (
              <>
                <Typography color="text.secondary">Довольствующий орган</Typography>
                <Typography>{supplyingOrganName}</Typography>
              </>
            )}
          </Box>
        )}

        {tab === 'children' && selectedOrgUnit.type !== 'UNIT' && (
          <Box sx={{ p: 2 }}>
            <Box sx={{ border: '1px solid #e6edf5', borderRadius: 2, overflow: 'hidden' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Действительное наименование</TableCell>
                    <TableCell>Руководитель</TableCell>
                    <TableCell align="right">Количество складов</TableCell>
                    <TableCell align="right">{descendantsColumnLabel}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {childRows.map((row) => (
                    <TableRow key={row.id} hover>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>{row.leader}</TableCell>
                      <TableCell align="right">{row.warehousesCount}</TableCell>
                      <TableCell align="right">{row.descendantsCount}</TableCell>
                    </TableRow>
                  ))}
                  {childRows.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                        {emptyChildrenMessage}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>
          </Box>
        )}

        {tab === 'history' && (
          <Box sx={{ p: 2 }}>
            <Typography color="text.secondary">
              История изменений подразделения появится после подключения backend API.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  )
}
