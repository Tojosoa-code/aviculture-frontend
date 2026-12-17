import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

export function RequireAuth() {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="grid min-h-screen place-items-center text-wool">Chargement…</div>
  }

  if (!user) {
    return <Navigate to="/connexion" replace />
  }

  return <Outlet />
}
