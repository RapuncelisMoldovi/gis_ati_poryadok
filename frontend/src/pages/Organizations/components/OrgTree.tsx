import { Box, Typography } from '@mui/material'
import type { OrgTreeNodeItem } from '../types'
import { OrgTreeNode } from './OrgTreeNode'

interface OrgTreeProps {
  tree: OrgTreeNodeItem[]
  selectedId: string
  selectedKind: 'org' | 'warehouse'
  expandedIds: Set<string>
  onToggleExpand: (id: string) => void
  onSelect: (node: OrgTreeNodeItem) => void
  onAddChild: (parentOrgId: string) => void
  onRequestDelete: (node: OrgTreeNodeItem) => void
  onRequestEdit: (node: OrgTreeNodeItem) => void
}

export function OrgTree({
  tree,
  selectedId,
  selectedKind,
  expandedIds,
  onToggleExpand,
  onSelect,
  onAddChild,
  onRequestDelete,
  onRequestEdit,
}: OrgTreeProps) {
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        border: '1px solid #e6edf5',
        borderRadius: 2,
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
        overflow: 'hidden',
      }}
    >
      <Box sx={{ p: 1.5, borderBottom: '1px solid #e6edf5' }}>
        <Typography variant="subtitle1" fontWeight={700}>
          Иерархия подразделений
        </Typography>
      </Box>

      <Box sx={{ overflowY: 'auto', minHeight: 0, p: 1 }}>
        {tree.map((node) => (
          <OrgTreeNode
            key={node.id}
            node={node}
            level={0}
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
    </Box>
  )
}

