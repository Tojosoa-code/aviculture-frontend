import { useQuery } from '@tanstack/react-query'
import { apiQuery } from './queries'

export function useApiData<T>(path: string | null) {
  const query = useQuery({
    ...apiQuery<T>(path ?? ''),
    enabled: path !== null,
  })

  return {
    data: query.data ?? null,
    error: query.isError ? 'Impossible de charger les données.' : null,
    loading: path !== null && query.isPending,
  }
}
