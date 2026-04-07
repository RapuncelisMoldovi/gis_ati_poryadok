import { Box, Tab, Tabs } from '@mui/material'
import type { OrgUnitType, OrganizationsTab } from '../types'

interface OrgTabsProps {
  value: OrganizationsTab
  onChange: (tab: OrganizationsTab) => void
  /** Для HEAD, BRANCH и DIVISION — «воинские части и склады»; для SERVICE — «подразделения» */
  orgUnitType: OrgUnitType
  /** У подразделений (UNIT) вкладки списка детей нет */
  showChildrenTab: boolean
}

export function OrgTabs({ value, onChange, orgUnitType, showChildrenTab }: OrgTabsProps) {
  const childrenTabLabel =
    orgUnitType === 'HEAD' || orgUnitType === 'BRANCH' || orgUnitType === 'DIVISION'
      ? 'Подчиненные воинские части и склады'
      : orgUnitType === 'SERVICE'
        ? 'Подразделения'
        : 'Дочерние подразделения'

  const tabsValue = !showChildrenTab && value === 'children' ? 'info' : value

  return (
    <Box sx={{ borderBottom: 1, borderColor: '#e6edf5', bgcolor: 'background.paper', px: 2 }}>
      <Tabs value={tabsValue} onChange={(_, tab: OrganizationsTab) => onChange(tab)}>
        <Tab value="info" label="Информация" />
        {showChildrenTab ? <Tab value="children" label={childrenTabLabel} /> : null}
        <Tab value="history" label="История" />
      </Tabs>
    </Box>
  )
}
