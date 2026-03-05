import { memo, useState, useCallback } from 'react'
import { Box, Typography } from '@mui/material'
import type { SubdivisionNode } from '../types'

export interface SubdivisionTreeProps {
  nodes: SubdivisionNode[]
  selectedId: string | null
  onSelect: (id: string) => void
  heatmap?: Record<string, number>
}

function TreeNode({
  node,
  selectedId,
  onSelect,
  onToggleExpand,
  expandedIds,
  depth,
  heatmap,
}: {
  node: SubdivisionNode
  selectedId: string | null
  onSelect: (id: string) => void
  onToggleExpand: (id: string) => void
  expandedIds: Set<string>
  depth: number
  heatmap?: Record<string, number>
}) {
  const isSelected = selectedId === node.id
  const hasChildren = node.children.length > 0
  const isExpanded = expandedIds.has(node.id)
  const ratio = heatmap?.[node.id] ?? 0

  const handleClick = useCallback(() => {
    if (node.id === 'root') return
    if (hasChildren) onToggleExpand(node.id)
    onSelect(node.id)
  }, [node.id, hasChildren, onToggleExpand, onSelect])

  return (
    <Box sx={{ mb: 0.5 }}>
      <Box
        onClick={handleClick}
        sx={{
          pl: depth * 2 + 1,
          pr: 1,
          py: 1,
          borderRadius: 1,
          cursor: node.id === 'root' ? 'default' : 'pointer',
          bgcolor: isSelected ? 'primary.main' : 'transparent',
          color: isSelected ? 'primary.contrastText' : 'text.primary',
          transition: 'background-color 200ms, color 200ms',
          '&:hover': node.id !== 'root' ? { bgcolor: isSelected ? 'primary.dark' : 'action.hover' } : {},
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
        }}
      >
        {hasChildren && (
          <Box component="span" sx={{ display: 'inline-flex', transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)', transition: 'transform 200ms', fontSize: '0.75rem' }}>
            ▶
          </Box>
        )}
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="body2" fontWeight={isSelected ? 600 : 500} noWrap>
            {node.name}
          </Typography>
          {node.responsible && (
            <Typography variant="caption" sx={{ opacity: isSelected ? 0.9 : 0.7 }} noWrap display="block">
              {node.responsible}
            </Typography>
          )}
          {heatmap != null && node.id !== 'root' && (
            <Box
              sx={{
                mt: 0.5,
                height: 4,
                borderRadius: 1,
                bgcolor: 'action.hover',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  width: `${Math.min(100, ratio * 100)}%`,
                  height: '100%',
                  bgcolor: ratio > 0.3 ? 'error.main' : ratio > 0.15 ? 'warning.main' : 'primary.main',
                  transition: 'width 200ms',
                }}
              />
            </Box>
          )}
        </Box>
      </Box>
      {hasChildren && isExpanded && node.children.map((child) => (
        <TreeNode
          key={child.id}
          node={child}
          selectedId={selectedId}
          onSelect={onSelect}
          onToggleExpand={onToggleExpand}
          expandedIds={expandedIds}
          depth={depth + 1}
          heatmap={heatmap}
        />
      ))}
    </Box>
  )
}

export const SubdivisionTree = memo(function SubdivisionTree({
  nodes,
  selectedId,
  onSelect,
  heatmap,
}: SubdivisionTreeProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(['root']))

  const onToggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  return (
    <Box sx={{ overflow: 'auto' }}>
      {nodes.map((node) => (
        <TreeNode
          key={node.id}
          node={node}
          selectedId={selectedId}
          onSelect={onSelect}
          onToggleExpand={onToggleExpand}
          expandedIds={expandedIds}
          depth={0}
          heatmap={heatmap}
        />
      ))}
    </Box>
  )
})
