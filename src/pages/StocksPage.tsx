import { Package, Syringe, Wheat } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { formatNombre } from '../lib/format'
import { useApiData } from '../lib/useApiData'
import type { Collection, Intrant } from '../types'
import { Seo } from '../components/Seo'

const ICONES: Record<string, LucideIcon> = {
  aliment: Wheat,
  vaccin: Syringe,
}

function StockCard({ intrant }: { intrant: Intrant }) {
  const Icone = ICONES[intrant.categorie] ?? Package
  const quantite = intrant.quantite_disponible
  const seuil = intrant.seuil_minimum
  const critique = quantite <= seuil
  const echelle = Math.max(seuil * 2, quantite, 1)
  const remplissage = (quantite / echelle) * 100
  const repere = (seuil / echelle) * 100

  return (
    <article className="glass rounded-2xl p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/70 text-[#24654a]">
            <Icone className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-semibold leading-tight">{intrant.nom}</h2>
            <p className="text-xs capitalize text-wool">{intrant.categorie}</p>
          </div>
        </div>
        <span className={`pill ${critique ? 'pill-late' : 'pill-ok'}`}>
          {critique ? 'Sous le seuil' : 'Stock normal'}
        </span>
      </div>

      <p className="num mt-4 text-2xl font-semibold">
        {formatNombre(quantite)} <span className="text-base font-medium text-wool">{intrant.unite}</span>
      </p>

      <div className="relative mt-3 h-2.5 rounded-full bg-[#1e2b28]/10">
        <div
          className="h-full rounded-full"
          style={{
            width: `${remplissage}%`,
            background: critique ? 'var(--comb)' : 'var(--pasture)',
          }}
        />
        <span
          className="absolute -top-1 h-[18px] w-0.5 bg-[#1e2b28]/70"
          style={{ left: `${repere}%` }}
          aria-hidden="true"
        />
      </div>
      <p className="mt-2 text-xs text-wool">
        Seuil d’alerte : {formatNombre(seuil)} {intrant.unite}
      </p>
    </article>
  )
}

export function StocksPage() {
  const { data, error, loading } = useApiData<Collection<Intrant>>('/intrants')

  return (
    <div className="space-y-6">
      <Seo title="Stocks | Aviculture" noindex />
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Stocks</h1>
        <p className="mt-1 text-sm text-wool">Chaque sortie est vérifiée. Aucune ne passe si elle dépasse ce qu’il reste.</p>
      </header>

      {loading && <div className="glass h-32 animate-pulse rounded-2xl" />}

      {error && (
        <p role="alert" className="pill-late rounded-xl px-3.5 py-2.5 text-sm font-medium">
          {error}
        </p>
      )}

      {data && data.data.length === 0 && (
        <div className="glass rounded-2xl p-6 text-sm text-wool">Aucun intrant enregistré.</div>
      )}

      {data && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {data.data.map((intrant) => (
            <StockCard key={intrant.id} intrant={intrant} />
          ))}
        </div>
      )}
    </div>
  )
}
