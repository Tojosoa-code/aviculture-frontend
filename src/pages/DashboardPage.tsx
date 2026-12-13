import { Bird, Building2, Syringe, TriangleAlert, Wallet } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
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
    <div className="glass rounded-2xl p-4">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/70 text-[#24654a]">
        <Icone className="h-4 w-4" aria-hidden="true" />
      </span>
      <p className="mt-3 text-sm text-wool">{label}</p>
      <p className="num mt-0.5 text-2xl font-semibold" style={{ color: couleur }}>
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
    <div className="space-y-6">
      <Seo title="Tableau de bord | Aviculture" noindex />

      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Bonjour {user?.name}</h1>
          <p className="mt-1 text-sm text-wool">Ici, rien ne vous échappe.</p>
        </div>
        <p className="text-sm capitalize text-wool">{dateDuJour}</p>
      </header>

      {(stats.error || lots.error) && (
        <p role="alert" className="pill-late rounded-xl px-3.5 py-2.5 text-sm font-medium">
          {stats.error ?? lots.error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          {lots.loading && <div className="glass h-72 animate-pulse rounded-3xl" />}

          {lotEnCours && <LotHero lot={lotEnCours} />}

          {!lots.loading && !lotEnCours && !lots.error && (
            <div className="glass rounded-3xl p-6 text-sm text-wool">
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
