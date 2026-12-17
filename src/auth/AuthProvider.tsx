import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { api, ApiError, tokenStore } from '../lib/api'
import { queryClient } from '../lib/queryClient'
import type { User } from '../types'
import { AuthContext } from './auth-context'

interface LoginResponse {
  token: string
  user: User
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState<boolean>(() => tokenStore.get() !== null)

  useEffect(() => {
    if (tokenStore.get() === null) return

    api<User>('/me')
      .then(setUser)
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          tokenStore.clear()
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const data = await api<LoginResponse>('/login', {
      method: 'POST',
      body: { email, password },
    })
    // Le cache appartient à l'utilisateur précédent : on repart de zéro.
    queryClient.clear()
    tokenStore.set(data.token)
    setUser(data.user)
  }, [])

  const logout = useCallback(async () => {
    try {
      await api('/logout', { method: 'POST' })
    } catch {
      // Même si le serveur est injoignable, on se déconnecte côté navigateur.
    } finally {
      tokenStore.clear()
      queryClient.clear()
      setUser(null)
    }
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
