import {
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Link,
  Skeleton,
} from '@mui/material'
import type { LastOperation } from '../../api/dashboard'

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export interface OperationsTableProps {
  operations: LastOperation[]
  loading: boolean
}

export function OperationsTable({ operations, loading }: OperationsTableProps) {
  return (
    <Card variant="outlined" sx={{ borderRadius: 2 }}>
      <CardContent>
        <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2, color: 'text.primary' }}>
          Последние операции
        </Typography>
        <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden', boxShadow: 'none' }}>
          <Table size="medium">
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell sx={{ fontWeight: 600 }}>Дата</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Тип операции</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Имущество</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>Подразделение</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton width={80} /></TableCell>
                    <TableCell><Skeleton width={100} /></TableCell>
                    <TableCell><Skeleton width={140} /></TableCell>
                    <TableCell><Skeleton width={120} /></TableCell>
                  </TableRow>
                ))
              ) : operations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                    <Typography color="text.secondary">Нет операций</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                operations.map((op) => (
                  <TableRow key={op.id} hover sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                    <TableCell>{formatDate(op.date)}</TableCell>
                    <TableCell>
                      <Link href="#" underline="hover" sx={{ color: 'primary.main', fontWeight: 500 }}>
                        {op.typeLabel}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href="#" underline="hover" sx={{ color: 'primary.main', fontWeight: 500 }}>
                        {op.assetName}
                      </Link>
                      {op.assetInventoryNumber && (
                        <Typography component="span" variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                          ({op.assetInventoryNumber})
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>{op.departmentName}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  )
}
