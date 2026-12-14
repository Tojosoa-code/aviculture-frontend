import { useState } from 'react'
import { Bird, Building2, Syringe, TriangleAlert, Wallet } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { LotHero } from '../components/LotHero'
import { Seo } from '../components/Seo'
import { TasksPanel } from '../components/TasksPanel'
import { formatMontant } from '../lib/format'
import { useApiData } from '../lib/useApiData'
import type { Collection, DashboardStats, Lot } from '../types'

function Tile({
  icone: Icone,
  label,
  value,
  couleur,
}: {
  icone: LucideIcon
  label: string
  value: string | number
  couleur?: string
}) {
  return (
    <div className="surface rounded-xl p-3.5">
      <div className="flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#1e2b28]/[0.05] text-[#24654a]">
          <Icone className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <p className="text-xs font-medium text-wool">{label}</p>
      </div>
      <p className="t-kpi mt-2.5" style={{ color: couleur }}>
        {value}
      </p>
    </div>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const stats = useApiData<DashboardStats>('/tableau-de-bord')
  const lots = useApiData<Collection<Lot>>('/lots')
  const [dateDuJour] = useState(() =>
    new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }),
  )

  const lotEnCours = lots.data?.data.find((lot) => lot.statut === 'en_cours')
  const donnees = stats.data

  return (
    <div className="space-y-5">
      <Seo title="Tableau de bord | Aviculture" noindex />

      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="t-page">Bonjour {user?.name}</h1>
          <p className="t-small mt-1 text-wool">Ici, rien ne vous échappe.</p>
        </div>
        <p className="t-small capitalize text-wool">{dateDuJour}</p>
      </header>

      {(stats.error || lots.error) && (
        <p role="alert" className="pill-late rounded-lg px-3 py-2 text-[13px] font-medium">
          {stats.error ?? lots.error}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          {lots.loading && <div className="surface h-64 animate-pulse rounded-xl" />}

          {lotEnCours && <LotHero lot={lotEnCours} />}

          {!lots.loading && !lotEnCours && !lots.error && (
            <div className="surface rounded-xl p-5 text-[13px] text-wool">
              Aucun lot en cours. Le prochain démarre dès que vous le décidez.
            </div>
          )}
        </div>

        <TasksPanel stats={donnees} lot={lotEnCours} />
      </div>

      {donnees && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <Tile icone={Building2} label="Bâtiments" value={donnees.batiments} />
          <Tile icone={Bird} label="Lots en cours" value={donnees.lots_actifs} />
          <Tile
            icone={TriangleAlert}
            label="Stocks critiques"
            value={donnees.alertes.stocks_critiques}
            couleur={donnees.alertes.stocks_critiques > 0 ? 'var(--comb)' : undefined}
          />
          <Tile
            icone={Syringe}
            label="Vaccinations en retard"
            value={donnees.alertes.vaccinations_en_retard}
            couleur={donnees.alertes.vaccinations_en_retard > 0 ? 'var(--comb)' : undefined}
          />
          {donnees.finances && (
            <Tile
              icone={Wallet}
              label="Marge"
              value={formatMontant(donnees.finances.marge)}
              couleur={donnees.finances.marge < 0 ? 'var(--comb)' : 'var(--pasture)'}
            />
          )}
        </div>
      )}
    </div>
  )
}
