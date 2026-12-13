import { useState } from 'react'
import { Link } from 'react-router-dom'
import { joursEntre, parseJour } from '../lib/dates'
import { formatNombre } from '../lib/format'
import { useApiData } from '../lib/useApiData'
import type { Collection, DashboardStats, Lot, Vaccination } from '../types'

interface Tache {
  id: string
  couleur: string
  titre: string
  detail: string
  to?: string
}

function pluriel(n: number, mot: string): string {
  return `${n} ${mot}${n > 1 ? 's' : ''}`
}

function Ligne({ tache }: { tache: Tache }) {
  const contenu = (
    <>
      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: tache.couleur }} />
      <span className="min-w-0">
        <span className="block text-sm font-medium">{tache.titre}</span>
        <span className="block text-xs text-wool">{tache.detail}</span>
      </span>
    </>
  )

  const classes = 'flex items-start gap-3 rounded-2xl bg-white/55 p-3'

  return tache.to ? (
    <Link to={tache.to} className={`${classes} transition-colors hover:bg-white/85`}>
      {contenu}
    </Link>
  ) : (
    <div className={classes}>{contenu}</div>
  )
}

export function TasksPanel({ stats, lot }: { stats: DashboardStats | null; lot?: Lot }) {
  const vaccinations = useApiData<Collection<Vaccination>>(lot ? `/lots/${lot.id}/vaccinations` : null)
  const [aujourdhui] = useState(() => new Date())

  const retards = (vaccinations.data?.data ?? []).filter((v) => v.etat === 'en_retard')
  const critiques = (stats?.stocks ?? []).filter((s) => s.critique)

  const taches: Tache[] = [
    ...retards.map((v) => ({
      id: `vaccin-${v.id}`,
      couleur: 'var(--comb)',
      titre: `${v.intrant?.nom ?? 'Vaccin'}, jour ${v.age_prevu_jours}`,
      detail: `Date limite dépassée de ${pluriel(joursEntre(parseJour(v.date_limite), aujourdhui), 'jour')} sur ${lot?.nom}`,
    })),
    ...critiques.map((s) => ({
      id: `stock-${s.id}`,
      couleur: 'var(--yolk)',
      titre: s.nom,
      detail: `Il reste ${formatNombre(s.quantite_disponible)} ${s.unite}, seuil à ${formatNombre(s.seuil_minimum)}`,
      to: '/app/stocks',
    })),
  ]

  return (
    <aside className="glass rounded-3xl p-5">
      <h2 className="text-base font-semibold">À traiter maintenant</h2>

      {taches.length === 0 ? (
        <p className="mt-4 text-sm text-wool">Rien d’urgent. Votre exploitation est à jour.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {taches.map((tache) => (
            <li key={tache.id}>
              <Ligne tache={tache} />
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}
