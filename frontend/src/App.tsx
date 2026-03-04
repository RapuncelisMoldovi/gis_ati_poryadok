import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Dashboard } from './pages/Dashboard'
import { Assets } from './pages/Assets'
import { OperationsRegistry } from './pages/OperationsRegistry'
import { OperationsExecute } from './pages/OperationsExecute'
import { Departments } from './pages/Departments'
import { OrdersRegistry } from './pages/OrdersRegistry'
import { OrdersCreate } from './pages/OrdersCreate'
import { OrdersRegister } from './pages/OrdersRegister'
import { ReportRequest } from './pages/ReportRequest'
import { Nomenclature } from './pages/Nomenclature'
import { Organizations } from './pages/Organizations'
import { Admin } from './pages/Admin'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="assets" element={<Assets />} />
        <Route path="orders">
          <Route index element={<Navigate to="/orders/registry" replace />} />
          <Route path="registry" element={<OrdersRegistry />} />
          <Route path="create" element={<OrdersCreate />} />
          <Route path="register" element={<OrdersRegister />} />
        </Route>
        <Route path="operations">
          <Route index element={<Navigate to="/operations/registry" replace />} />
          <Route path="registry" element={<OperationsRegistry />} />
          <Route path="execute" element={<OperationsExecute />} />
        </Route>
        <Route path="reports">
          <Route index element={<Navigate to="/reports/request" replace />} />
          <Route path="request" element={<ReportRequest />} />
        </Route>
        <Route path="departments" element={<Departments />} />
        <Route path="handbooks">
          <Route index element={<Navigate to="/handbooks/nomenclature" replace />} />
          <Route path="nomenclature" element={<Nomenclature />} />
          <Route path="organizations" element={<Organizations />} />
        </Route>
        <Route path="admin" element={<Admin />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App
