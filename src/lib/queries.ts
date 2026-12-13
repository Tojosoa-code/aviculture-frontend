import type { QueryClient } from '@tanstack/react-query'
import type { Collection, Lot } from '../types'
import { api } from './api'

export function apiQuery<T>(path: string) {
  return {
    queryKey: ['api', path],
    queryFn: () => api<T>(path),
  }
}

export function prefetchEssentiel(client: QueryClient): void {
  void client.prefetchQuery(apiQuery('/tableau-de-bord'))
  void client.prefetchQuery(apiQuery('/intrants'))

  client
    .fetchQuery(apiQuery<Collection<Lot>>('/lots'))
    .then((lots) => {
      const lot = lots.data.find((l) => l.statut === 'en_cours')
      if (lot) void client.prefetchQuery(apiQuery(`/lots/${lot.id}/vaccinations`))
    })
    .catch(() => undefined)
}
