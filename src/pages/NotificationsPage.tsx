import { Bell } from 'lucide-react'
import { Alerte, Chargement, EtatVide, PageHeader } from '../components/PageHeader'
import { Seo } from '../components/Seo'
import { formatDateHeure } from '../lib/format'
import { useApiData } from '../lib/useApiData'
import type { NotificationItem } from '../types'

export function NotificationsPage() {
  const donnees = useApiData<NotificationItem[]>('/notifications')
  const liste = donnees.data ?? []

  return (
    <div className="space-y-5">
      <Seo title="Notifications | Aviculture" noindex />

      <PageHeader titre="Notifications" sousTitre="Stocks critiques et vaccinations en retard, vérifiés chaque jour à 7 h." />

      <Alerte message={donnees.error} />

      <div className="surface overflow-hidden rounded-xl">
        {donnees.loading && <Chargement />}
        {!donnees.loading && liste.length === 0 && <EtatVide message="Rien à signaler. Tout est à jour." />}

        <ul className="divide-line">
          {liste.map((n) => (
            <li key={n.id} className="flex items-start gap-3 px-4 py-3">
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#1e2b28]/[0.05] text-[#24654a]">
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm">{n.message}</p>
                <p className="text-xs text-wool">{formatDateHeure(n.date)}</p>
              </div>
              {!n.lue && <span className="pill pill-soon">Nouvelle</span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
