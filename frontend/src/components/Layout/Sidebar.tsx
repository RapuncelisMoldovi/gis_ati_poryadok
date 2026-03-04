import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Box, Typography, List, ListItemButton, ListItemIcon, ListItemText, Collapse } from '@mui/material'
import {
  Dashboard as DashboardIcon,
  Inventory2 as AssetsIcon,
  Assignment as OrdersIcon,
  SwapHoriz as OperationsIcon,
  Assessment as ReportsIcon,
  Business as DepartmentsIcon,
  MenuBook as HandbooksIcon,
  AdminPanelSettings as AdminIcon,
  Check as CheckIcon,
  FlightTakeoff,
  ExpandLess,
  ExpandMore,
  List as ListIcon,
  CorporateFare as OrganizationsIcon,
  ListAlt as RegistryIcon,
  AddCircleOutline as CreateIcon,
  HowToReg as RegisterIcon,
  Description as ReportRequestIcon,
  PlayCircleOutline as PlayCircleOutlineIcon,
} from '@mui/icons-material'
import { palette } from '../../theme'

const SIDEBAR_WIDTH = 275

const menuItemsBeforeOrders = [
  { path: '/dashboard', label: 'Обзор', icon: <DashboardIcon /> },
  { path: '/assets', label: 'Имущество', icon: <AssetsIcon /> },
]

const ordersSubItems = [
  { path: '/orders/registry', label: 'Реестр', icon: <RegistryIcon /> },
  { path: '/orders/create', label: 'Сформировать', icon: <CreateIcon /> },
  { path: '/orders/register', label: 'Зарегистрировать', icon: <RegisterIcon /> },
]

const operationsSubItems = [
  { path: '/operations/registry', label: 'Реестр', icon: <ListIcon /> },
  { path: '/operations/execute', label: 'Провести', icon: <PlayCircleOutlineIcon /> },
]

const reportsSubItems = [
  { path: '/reports/request', label: 'Отчет-заявка', icon: <ReportRequestIcon /> },
]

const menuItemsAfterReports = [
  { path: '/departments', label: 'Подразделения', icon: <DepartmentsIcon /> },
]

const handbooksSubItems = [
  { path: '/handbooks/nomenclature', label: 'Номенклатор', icon: <ListIcon /> },
  { path: '/handbooks/organizations', label: 'Организации', icon: <OrganizationsIcon /> },
]

const menuItemsAfterHandbooks = [
  { path: '/admin', label: 'Администрирование', icon: <AdminIcon /> },
]

export function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const isOrdersActive = location.pathname.startsWith('/orders')
  const isOperationsActive = location.pathname.startsWith('/operations')
  const isReportsActive = location.pathname.startsWith('/reports')
  const isHandbooksActive = location.pathname.startsWith('/handbooks')
  const [ordersOpen, setOrdersOpen] = useState(isOrdersActive)
  const [operationsOpen, setOperationsOpen] = useState(isOperationsActive)
  const [reportsOpen, setReportsOpen] = useState(isReportsActive)
  const [handbooksOpen, setHandbooksOpen] = useState(isHandbooksActive)

  useEffect(() => {
    if (isOrdersActive) setOrdersOpen(true)
  }, [isOrdersActive])
  useEffect(() => {
    if (isOperationsActive) setOperationsOpen(true)
  }, [isOperationsActive])
  useEffect(() => {
    if (isReportsActive) setReportsOpen(true)
  }, [isReportsActive])
  useEffect(() => {
    if (isHandbooksActive) setHandbooksOpen(true)
  }, [isHandbooksActive])

  const handleOrdersClick = () => setOrdersOpen((prev) => !prev)
  const handleOperationsClick = () => setOperationsOpen((prev) => !prev)
  const handleReportsClick = () => setReportsOpen((prev) => !prev)
  const handleHandbooksClick = () => setHandbooksOpen((prev) => !prev)

  return (
    <Box
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        bgcolor: palette.background.sidebar,
        borderRight: 1,
        borderColor: 'divider',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          height: 64,
          minHeight: 64,
          px: 2.5,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <FlightTakeoff sx={{ fontSize: 32, color: 'primary.main' }} />
        <Typography variant="h6" fontWeight={700} color="text.primary">
          ГИС АТИ-ПОРЯДОК
        </Typography>
      </Box>
      <List sx={{ pt: 2, px: 1.5 }}>
        {menuItemsBeforeOrders.map(({ path, label, icon }) => {
          const isSelected = location.pathname === path
          return (
            <ListItemButton
              key={path}
              selected={isSelected}
              onClick={() => navigate(path)}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                bgcolor: isSelected ? 'primary.main' : 'transparent',
                color: isSelected ? 'primary.contrastText' : 'text.primary',
                '&:hover': {
                  bgcolor: isSelected ? 'primary.dark' : 'action.hover',
                },
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  '& .MuiListItemIcon-root': { color: 'inherit' },
                  '&:hover': { bgcolor: 'primary.dark' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
                {isSelected ? <CheckIcon fontSize="small" /> : icon}
              </ListItemIcon>
              <ListItemText primary={label} primaryTypographyProps={{ fontWeight: 500 }} />
            </ListItemButton>
          )
        })}

        {/* Распоряжения — раскрывающийся блок */}
        <ListItemButton
          onClick={handleOrdersClick}
          sx={{
            borderRadius: 2,
            mb: 0.5,
            bgcolor: isOrdersActive ? 'primary.main' : 'transparent',
            color: isOrdersActive ? 'primary.contrastText' : 'text.primary',
            '&:hover': {
              bgcolor: isOrdersActive ? 'primary.dark' : 'action.hover',
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
            <OrdersIcon />
          </ListItemIcon>
          <ListItemText primary="Распоряжения" primaryTypographyProps={{ fontWeight: 500 }} />
          {ordersOpen ? <ExpandLess /> : <ExpandMore />}
        </ListItemButton>
        <Collapse in={ordersOpen} timeout="auto" unmountOnExit>
          <List component="div" disablePadding sx={{ pl: 2 }}>
            {ordersSubItems.map(({ path, label, icon }) => {
              const isSelected = location.pathname === path
              return (
                <ListItemButton
                  key={path}
                  selected={isSelected}
                  onClick={() => navigate(path)}
                  sx={{
                    borderRadius: 2,
                    mb: 0.5,
                    bgcolor: isSelected ? 'primary.main' : 'transparent',
                    color: isSelected ? 'primary.contrastText' : 'text.primary',
                    '&:hover': {
                      bgcolor: isSelected ? 'primary.dark' : 'action.hover',
                    },
                    '&.Mui-selected': {
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      '& .MuiListItemIcon-root': { color: 'inherit' },
                      '&:hover': { bgcolor: 'primary.dark' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                    {isSelected ? <CheckIcon fontSize="small" /> : icon}
                  </ListItemIcon>
                  <ListItemText primary={label} primaryTypographyProps={{ fontWeight: 500 }} />
                </ListItemButton>
              )
            })}
          </List>
        </Collapse>

        {/* Операции — раскрывающийся блок */}
        <ListItemButton
          onClick={handleOperationsClick}
          sx={{
            borderRadius: 2,
            mb: 0.5,
            bgcolor: isOperationsActive ? 'primary.main' : 'transparent',
            color: isOperationsActive ? 'primary.contrastText' : 'text.primary',
            '&:hover': {
              bgcolor: isOperationsActive ? 'primary.dark' : 'action.hover',
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
            <OperationsIcon />
          </ListItemIcon>
          <ListItemText primary="Операции" primaryTypographyProps={{ fontWeight: 500 }} />
          {operationsOpen ? <ExpandLess /> : <ExpandMore />}
        </ListItemButton>
        <Collapse in={operationsOpen} timeout="auto" unmountOnExit>
          <List component="div" disablePadding sx={{ pl: 2 }}>
            {operationsSubItems.map(({ path, label, icon }) => {
              const isSelected = location.pathname === path
              return (
                <ListItemButton
                  key={path}
                  selected={isSelected}
                  onClick={() => navigate(path)}
                  sx={{
                    borderRadius: 2,
                    mb: 0.5,
                    bgcolor: isSelected ? 'primary.main' : 'transparent',
                    color: isSelected ? 'primary.contrastText' : 'text.primary',
                    '&:hover': {
                      bgcolor: isSelected ? 'primary.dark' : 'action.hover',
                    },
                    '&.Mui-selected': {
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      '& .MuiListItemIcon-root': { color: 'inherit' },
                      '&:hover': { bgcolor: 'primary.dark' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                    {isSelected ? <CheckIcon fontSize="small" /> : icon}
                  </ListItemIcon>
                  <ListItemText primary={label} primaryTypographyProps={{ fontWeight: 500 }} />
                </ListItemButton>
              )
            })}
          </List>
        </Collapse>

        {/* Отчеты — раскрывающийся блок */}
        <ListItemButton
          onClick={handleReportsClick}
          sx={{
            borderRadius: 2,
            mb: 0.5,
            bgcolor: isReportsActive ? 'primary.main' : 'transparent',
            color: isReportsActive ? 'primary.contrastText' : 'text.primary',
            '&:hover': {
              bgcolor: isReportsActive ? 'primary.dark' : 'action.hover',
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
            <ReportsIcon />
          </ListItemIcon>
          <ListItemText primary="Отчеты" primaryTypographyProps={{ fontWeight: 500 }} />
          {reportsOpen ? <ExpandLess /> : <ExpandMore />}
        </ListItemButton>
        <Collapse in={reportsOpen} timeout="auto" unmountOnExit>
          <List component="div" disablePadding sx={{ pl: 2 }}>
            {reportsSubItems.map(({ path, label, icon }) => {
              const isSelected = location.pathname === path
              return (
                <ListItemButton
                  key={path}
                  selected={isSelected}
                  onClick={() => navigate(path)}
                  sx={{
                    borderRadius: 2,
                    mb: 0.5,
                    bgcolor: isSelected ? 'primary.main' : 'transparent',
                    color: isSelected ? 'primary.contrastText' : 'text.primary',
                    '&:hover': {
                      bgcolor: isSelected ? 'primary.dark' : 'action.hover',
                    },
                    '&.Mui-selected': {
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      '& .MuiListItemIcon-root': { color: 'inherit' },
                      '&:hover': { bgcolor: 'primary.dark' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                    {isSelected ? <CheckIcon fontSize="small" /> : icon}
                  </ListItemIcon>
                  <ListItemText primary={label} primaryTypographyProps={{ fontWeight: 500 }} />
                </ListItemButton>
              )
            })}
          </List>
        </Collapse>

        {menuItemsAfterReports.map(({ path, label, icon }) => {
          const isSelected = location.pathname === path
          return (
            <ListItemButton
              key={path}
              selected={isSelected}
              onClick={() => navigate(path)}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                bgcolor: isSelected ? 'primary.main' : 'transparent',
                color: isSelected ? 'primary.contrastText' : 'text.primary',
                '&:hover': {
                  bgcolor: isSelected ? 'primary.dark' : 'action.hover',
                },
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  '& .MuiListItemIcon-root': { color: 'inherit' },
                  '&:hover': { bgcolor: 'primary.dark' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
                {isSelected ? <CheckIcon fontSize="small" /> : icon}
              </ListItemIcon>
              <ListItemText primary={label} primaryTypographyProps={{ fontWeight: 500 }} />
            </ListItemButton>
          )
        })}

        {/* Справочники — раскрывающийся блок */}
        <ListItemButton
          onClick={handleHandbooksClick}
          sx={{
            borderRadius: 2,
            mb: 0.5,
            bgcolor: isHandbooksActive ? 'primary.main' : 'transparent',
            color: isHandbooksActive ? 'primary.contrastText' : 'text.primary',
            '&:hover': {
              bgcolor: isHandbooksActive ? 'primary.dark' : 'action.hover',
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
            <HandbooksIcon />
          </ListItemIcon>
          <ListItemText primary="Справочники" primaryTypographyProps={{ fontWeight: 500 }} />
          {handbooksOpen ? <ExpandLess /> : <ExpandMore />}
        </ListItemButton>
        <Collapse in={handbooksOpen} timeout="auto" unmountOnExit>
          <List component="div" disablePadding sx={{ pl: 2 }}>
            {handbooksSubItems.map(({ path, label, icon }) => {
              const isSelected = location.pathname === path
              return (
                <ListItemButton
                  key={path}
                  selected={isSelected}
                  onClick={() => navigate(path)}
                  sx={{
                    borderRadius: 2,
                    mb: 0.5,
                    bgcolor: isSelected ? 'primary.main' : 'transparent',
                    color: isSelected ? 'primary.contrastText' : 'text.primary',
                    '&:hover': {
                      bgcolor: isSelected ? 'primary.dark' : 'action.hover',
                    },
                    '&.Mui-selected': {
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      '& .MuiListItemIcon-root': { color: 'inherit' },
                      '&:hover': { bgcolor: 'primary.dark' },
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                    {isSelected ? <CheckIcon fontSize="small" /> : icon}
                  </ListItemIcon>
                  <ListItemText primary={label} primaryTypographyProps={{ fontWeight: 500 }} />
                </ListItemButton>
              )
            })}
          </List>
        </Collapse>

        {menuItemsAfterHandbooks.map(({ path, label, icon }) => {
          const isSelected = location.pathname === path
          return (
            <ListItemButton
              key={path}
              selected={isSelected}
              onClick={() => navigate(path)}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                bgcolor: isSelected ? 'primary.main' : 'transparent',
                color: isSelected ? 'primary.contrastText' : 'text.primary',
                '&:hover': {
                  bgcolor: isSelected ? 'primary.dark' : 'action.hover',
                },
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  '& .MuiListItemIcon-root': { color: 'inherit' },
                  '&:hover': { bgcolor: 'primary.dark' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}>
                {isSelected ? <CheckIcon fontSize="small" /> : icon}
              </ListItemIcon>
              <ListItemText primary={label} primaryTypographyProps={{ fontWeight: 500 }} />
            </ListItemButton>
          )
        })}
      </List>
    </Box>
  )
}

export { SIDEBAR_WIDTH }
