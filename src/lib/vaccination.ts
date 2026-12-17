import type { EtatVaccination } from '../types'

export const ETAT_VACCINATION: Record<
  EtatVaccination,
  { label: string; color: string; pill: string }
> = {
  fait: { label: 'Faite', color: 'var(--pasture)', pill: 'pill-ok' },
  fait_en_retard: { label: 'Faite en retard', color: 'var(--yolk)', pill: 'pill-soon' },
  en_retard: { label: 'En retard', color: 'var(--comb)', pill: 'pill-late' },
  a_venir: { label: 'À venir', color: 'var(--wool)', pill: 'pill-idle' },
  annule: { label: 'Annulée', color: 'var(--wool)', pill: 'pill-idle' },
}
