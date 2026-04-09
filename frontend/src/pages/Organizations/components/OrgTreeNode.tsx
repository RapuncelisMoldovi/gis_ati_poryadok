import { useState, type MouseEvent } from 'react'
import { Box, Chip, IconButton, Menu, MenuItem, Typography } from '@mui/material'
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined'
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined'
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined'
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined'
import CropSquareOutlinedIcon from '@mui/icons-material/CropSquareOutlined'
import WarehouseOutlinedIcon from '@mui/icons-material/WarehouseOutlined'
import AddIcon from '@mui/icons-material/Add'
import MoreHorizIcon from '@mui/icons-material/MoreHoriz'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import type { OrgTreeNodeItem, OrgUnitType } from '../types'

interface OrgTreeNodeProps {
  node: OrgTreeNodeItem
  level: number
  selectedId: string
  selectedKind: 'org' | 'warehouse'
  expandedIds: Set<string>
  onToggleExpand: (id: string) => void
  onSelect: (node: OrgTreeNodeItem) => void
  onAddChild: (parentOrgId: string) => void
  onRequestDelete: (node: OrgTreeNodeItem) => void
  onRequestEdit: (node: OrgTreeNodeItem) => void
}

function getTypeIcon(type: OrgUnitType) {
  if (type === 'HEAD') return <BusinessOutlinedIcon sx={{ color: '#6a8fbf', fontSize: 20 }} />
  if (type === 'BRANCH') return <ApartmentOutlinedIcon sx={{ color: '#6a8fbf', fontSize: 20 }} />
  if (type === 'DIVISION') return <AccountTreeOutlinedIcon sx={{ color: '#6a8fbf', fontSize: 20 }} />
  if (type === 'SERVICE') return <LayersOutlinedIcon sx={{ color: '#6a8fbf', fontSize: 20 }} />
  return <CropSquareOutlinedIcon sx={{ color: '#6a8fbf', fontSize: 20 }} />
}

export function OrgTreeNode({
  node,
  level,
  selectedId,
  selectedKind,
  expandedIds,
  onToggleExpand,
  onSelect,
  onAddChild,
  onRequestDelete,
  onRequestEdit,
}: OrgTreeNodeProps) {
  const [moreAnchor, setMoreAnchor] = useState<null | HTMLElement>(null)
  const hasChildren = node.children.length > 0
  const isExpanded = expandedIds.has(node.id)
  const isSelected =
    selectedId === node.id && selectedKind === (node.nodeKind === 'warehouse' ? 'warehouse' : 'org')
  const isWarehouseNode = node.nodeKind === 'warehouse'
  const isUnitNode = !isWarehouseNode && node.type === 'UNIT'
  const hideSecondary = isWarehouseNode
    ? node.parentOrgType === 'SERVICE' && node.warehouseType === 'Локальный'
    : node.type === 'UNIT'
  const secondaryLabel = hideSecondary ? '' : (isWarehouseNode ? node.city : node.city)

  const handleMoreClick = (event: MouseEvent<HTMLElement>) => setMoreAnchor(event.currentTarget)

  return (
    <Box>
      <Box
        onClick={() => onSelect(node)}
        sx={{
          pl: `${level * 16 + 8}px`,
          pr: 1,
          py: 0.75,
          borderRadius: 1.5,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          cursor: 'pointer',
          bgcolor: isSelected ? 'rgba(47, 128, 237, 0.12)' : 'transparent',
          '&:hover': { bgcolor: isSelected ? 'rgba(47, 128, 237, 0.18)' : '#f1f6ff' },
        }}
      >
        <IconButton
          size="small"
          onClick={(event) => {
            event.stopPropagation()
            if (hasChildren) onToggleExpand(node.id)
          }}
          sx={{ width: 20, height: 20 }}
        >
          {hasChildren ? (isExpanded ? <ExpandMoreIcon fontSize="small" /> : <ChevronRightIcon fontSize="small" />) : null}
        </IconButton>
        {isWarehouseNode ? <WarehouseOutlinedIcon sx={{ color: '#6a8fbf', fontSize: 20 }} /> : getTypeIcon(node.type)}
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="body2" sx={{ fontWeight: isSelected ? 700 : 500 }} noWrap>
            {node.name}
          </Typography>
          {!hideSecondary && (
            <Typography variant="caption" color="text.secondary">
              {secondaryLabel}
            </Typography>
          )}
        </Box>
        {!isWarehouseNode && !isUnitNode && (
          <Chip
            size="small"
            label={node.childCountBadge}
            sx={{ bgcolor: '#e8f7e8', color: '#2e7d32', fontSize: 11, height: 22 }}
          />
        )}
        {!isWarehouseNode && !isUnitNode && (
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation()
              onAddChild(node.id)
            }}
          >
            <AddIcon fontSize="small" />
          </IconButton>
        )}
        <IconButton size="small" onClick={handleMoreClick}>
          <MoreHorizIcon fontSize="small" />
        </IconButton>
      </Box>

      <Menu
        anchorEl={moreAnchor}
        open={Boolean(moreAnchor)}
        onClose={() => setMoreAnchor(null)}
        disableScrollLock
      >
        <MenuItem
          onClick={() => {
            setMoreAnchor(null)
            onRequestEdit(node)
          }}
        >
          Редактировать
        </MenuItem>
        <MenuItem
          onClick={() => {
            setMoreAnchor(null)
            onRequestDelete(node)
          }}
        >
          Удалить
        </MenuItem>
      </Menu>

      {hasChildren && isExpanded && (
        <Box>
          {node.children.map((child) => (
            <OrgTreeNode
              key={child.id}
              node={child}
              level={level + 1}
              selectedId={selectedId}
              selectedKind={selectedKind}
              expandedIds={expandedIds}
              onToggleExpand={onToggleExpand}
              onSelect={onSelect}
              onAddChild={onAddChild}
              onRequestDelete={onRequestDelete}
              onRequestEdit={onRequestEdit}
            />
          ))}
        </Box>
      )}
    </Box>
  )
}

