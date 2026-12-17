import { Bell, Check, CheckCheck } from 'lucide-react'
import { Alerte, Chargement, EtatVide, PageHeader } from '../components/PageHeader'
import { Seo } from '../components/Seo'
import { formatDateHeure } from '../lib/format'
import { useApiData } from '../lib/useApiData'
import { useEnvoi } from '../lib/useEnvoi'
import type { NotificationItem } from '../types'

export function NotificationsPage() {
  const donnees = useApiData<NotificationItem[]>('/notifications')
  const envoi = useEnvoi()
  const liste = donnees.data ?? []
  const nonLues = liste.filter((n) => !n.lue).length

  async function marquerCommeLue(id: string) {
    try { await envoi.mutateAsync({ path: `/notifications/${id}/read`, method: 'PATCH' }) } catch { /* l'erreur reste visible via l'API */ }
  }

  return <div className="space-y-5">
    <Seo title="Notifications | Aviculture" noindex />
    <PageHeader titre="Notifications" sousTitre="Stocks critiques et vaccinations en retard, vérifiés chaque jour à 7 h." action={nonLues > 0 ? <span className="pill pill-soon">{nonLues} non lue(s)</span> : <span className="pill pill-ok">Tout est lu</span>} />
    <Alerte message={donnees.error ?? (envoi.isError ? 'Impossible de mettre à jour cette notification.' : null)} />
    <div className="surface overflow-hidden rounded-xl">
      {donnees.loading && <Chargement />}
      {!donnees.loading && liste.length === 0 && <EtatVide message="Rien à signaler. Tout est à jour." />}
      <ul className="divide-line">
        {liste.map((n) => <li key={n.id} className={`flex items-start gap-3 px-4 py-4 ${!n.lue ? 'bg-[#f8fbf8]' : ''}`}>
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#1e2b28]/[0.05] text-[#24654a]"><Bell className="h-4 w-4" aria-hidden="true" /></span>
          <div className="min-w-0 flex-1"><p className="text-sm font-medium">{n.message}</p><p className="mt-1 text-xs text-wool">{formatDateHeure(n.date)}</p></div>
          {!n.lue ? <button type="button" disabled={envoi.isPending} onClick={() => void marquerCommeLue(n.id)} className="btn-quiet inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium"><Check size={14}/> Marquer comme lue</button> : <span className="inline-flex items-center gap-1 text-xs text-wool"><CheckCheck size={14}/> Lue</span>}
        </li>)}
      </ul>
    </div>
  </div>
}
