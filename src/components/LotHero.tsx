import { useState } from 'react'
import { joursEntre, parseJour } from '../lib/dates'
import { formatJour, pluriel } from '../lib/format'
import { useApiData } from '../lib/useApiData'
import { ETAT_VACCINATION } from '../lib/vaccination'
import type { Collection, Lot, Vaccination } from '../types'
import { LotTimeline } from './LotTimeline'

function Fait({ label, valeur, detail }: { label: string; valeur: string; detail?: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-wool">{label}</p>
      <p className="num mt-0.5 text-sm font-medium">{valeur}</p>
      {detail && <p className="text-xs text-wool">{detail}</p>}
    </div>
  )
}

export function LotHero({ lot }: { lot: Lot }) {
  const vaccinations = useApiData<Collection<Vaccination>>(`/lots/${lot.id}/vaccinations`)
  const [aujourdhui] = useState(() => new Date())

  const debut = parseJour(lot.date_debut)
  const total = Math.max(joursEntre(debut, parseJour(lot.date_fin_prevue)), 1)
  const jour = Math.min(Math.max(joursEntre(debut, aujourdhui), 0), total)

  const liste = vaccinations.data?.data ?? []
  const retards = liste.filter((v) => v.etat === 'en_retard').length
  const prochaine = liste
    .filter((v) => v.etat === 'a_venir')
    .sort((a, b) => a.date_limite.localeCompare(b.date_limite))[0]

  const points = liste.map((v) => ({
    id: v.id,
    jour: v.age_prevu_jours,
    etat: v.etat,
    titre: `${v.intrant?.nom ?? 'Vaccin'} au jour ${v.age_prevu_jours} : ${ETAT_VACCINATION[v.etat].label}`,
  }))

  return (
    <section className="surface rounded-xl p-5" aria-labelledby="lot-titre">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-wool">{lot.batiment?.nom}</p>
          <h2 id="lot-titre" className="t-page mt-0.5">
            {lot.nom}
          </h2>
        </div>

        {!vaccinations.loading && (
          <span className={`pill ${retards > 0 ? 'pill-late' : 'pill-ok'}`}>
            {retards > 0 ? `${pluriel(retards, 'vaccination')} en retard` : 'Vaccinations à jour'}
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Fait label="Effectif" valeur={pluriel(lot.effectif_initial, 'sujet')} />
        <Fait
          label="Fin prévue"
          valeur={formatJour(lot.date_fin_prevue)}
          detail={`dans ${pluriel(total - jour, 'jour')}`}
        />
        <div className="col-span-2 sm:col-span-1">
          {prochaine ? (
            <Fait
              label="Prochaine vaccination"
              valeur={`${prochaine.intrant?.nom ?? 'Vaccin'}, jour ${prochaine.age_prevu_jours}`}
              detail={`dans ${pluriel(joursEntre(aujourdhui, parseJour(prochaine.date_limite)), 'jour')}`}
            />
          ) : (
            <Fait label="Prochaine vaccination" valeur="Aucune planifiée" />
          )}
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
