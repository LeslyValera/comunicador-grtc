import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../features/auth/context/AuthContext'

export default function RutaProtegida() {
  const { sesion } = useAuth()
  const { pathname } = useLocation()
  if (!sesion) return <Navigate to="/login" replace />
  if (sesion.debeCambiarPassword && pathname !== '/cambiar-password') {
    return <Navigate to="/cambiar-password" replace />
  }
  return <Outlet />
}
