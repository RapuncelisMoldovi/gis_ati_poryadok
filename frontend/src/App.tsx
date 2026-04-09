import { Routes, Route, Navigate } from 'react-router-dom'
import { Layout } from './components/Layout'
import { RequireAuth } from './components/RequireAuth'
import { Login } from './pages/Login'
import { ForgotPassword } from './pages/ForgotPassword'
import { Dashboard } from './pages/Dashboard'
import { Assets } from './pages/Assets'
import { OperationsRegistry } from './pages/OperationsRegistry'
import { OperationsCreate } from './pages/OperationsCreate'
import { OperationsExecute } from './pages/OperationsExecute'
import { OrgUnit } from './pages/OrgUnit'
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
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route
        path="/"
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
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
          <Route path="create" element={<OperationsCreate />} />
          <Route path="execute" element={<OperationsExecute />} />
        </Route>
        <Route path="reports">
          <Route index element={<Navigate to="/reports/request" replace />} />
          <Route path="request" element={<ReportRequest />} />
        </Route>
        <Route path="org-units" element={<OrgUnit />} />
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
