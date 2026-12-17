import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import type { Role } from '../types'

/** Masque une page à un rôle qui n'y a pas droit (l'API refuse de toute façon avec un 403). */
export function RequireRole({ roles }: { roles: Role[] }) {
  const { user } = useAuth()

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/app" replace />
  }

  return <Outlet />
}
