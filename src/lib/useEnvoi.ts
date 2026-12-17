import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from './api'

interface Envoi {
  path: string
  method?: 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
}

/**
 * Envoie une écriture à l'API puis invalide tout le cache de lecture :
 * un mouvement de stock change aussi le tableau de bord, une vaccination
 * change le stock, etc. Simple et toujours cohérent.
 */
export function useEnvoi<T = unknown>() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ path, method = 'POST', body }: Envoi) => api<T>(path, { method, body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['api'] }),
  })
}
