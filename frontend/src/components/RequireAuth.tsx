import { Navigate, useLocation } from 'react-router-dom'
import { getStoredAccessToken } from '../api/auth'

/**
 * Доступ только при наличии JWT (после успешного POST /api/token/).
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  if (!getStoredAccessToken()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <>{children}</>
}
