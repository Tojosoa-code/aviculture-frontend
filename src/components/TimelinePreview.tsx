import type { PointVaccin } from './LotTimeline'
import { LotTimeline } from './LotTimeline'

const POINTS: PointVaccin[] = [
  { id: 1, jour: 3, etat: 'fait', titre: 'Jour 3 : faite' },
  { id: 2, jour: 10, etat: 'en_retard', titre: 'Jour 10 : en retard' },
  { id: 3, jour: 28, etat: 'a_venir', titre: 'Jour 28 : à venir' },
  { id: 4, jour: 38, etat: 'a_venir', titre: 'Jour 38 : à venir' },
]

export function TimelinePreview() {
  return (
    <div className="glass rounded-3xl p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-wool">Poulailler 2</p>
          <p className="text-2xl font-semibold tracking-tight sm:text-3xl">Lot A12</p>
        </div>
        <span className="pill pill-idle">Exemple de lot</span>
      </div>

      <LotTimeline total={45} jour={21} points={POINTS} debut="Arrivée" fin="Fin prévue au jour 45" />
    </div>
  )
}
