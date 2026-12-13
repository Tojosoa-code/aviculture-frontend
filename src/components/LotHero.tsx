import { useState } from 'react'
import { joursEntre, parseJour } from '../lib/dates'
import { formatJour } from '../lib/format'
import { useApiData } from '../lib/useApiData'
import { ETAT_VACCINATION } from '../lib/vaccination'
import type { Collection, Lot, Vaccination } from '../types'
import { LotTimeline } from './LotTimeline'

export function LotHero({ lot }: { lot: Lot }) {
  const vaccinations = useApiData<Collection<Vaccination>>(`/lots/${lot.id}/vaccinations`)
  const [aujourdhui] = useState(() => new Date())

  const debut = parseJour(lot.date_debut)
  const total = Math.max(joursEntre(debut, parseJour(lot.date_fin_prevue)), 1)
  const jour = Math.min(Math.max(joursEntre(debut, aujourdhui), 0), total)

  const points = (vaccinations.data?.data ?? []).map((v) => ({
    id: v.id,
    jour: v.age_prevu_jours,
    etat: v.etat,
    titre: `${v.intrant?.nom ?? 'Vaccin'} au jour ${v.age_prevu_jours} : ${ETAT_VACCINATION[v.etat].label}`,
  }))

  return (
    <section className="glass rounded-3xl p-5 sm:p-8" aria-labelledby="lot-titre">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div>
          <p className="text-sm text-wool">{lot.batiment?.nom}</p>
          <h2 id="lot-titre" className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {lot.nom}
          </h2>
        </div>
        <div className="text-sm text-wool sm:text-right">
          <p>{lot.effectif_initial} sujets</p>
          <p>Arrivé le {formatJour(lot.date_debut)}</p>
        </div>
      </div>

      <LotTimeline
        total={total}
        jour={jour}
        points={points}
        debut="Arrivée"
        fin={`Fin prévue le ${formatJour(lot.date_fin_prevue)}`}
      />
    </section>
  )
}
