import { useMemo, useState } from 'react'
import { Archive, ArchiveRestore, ArrowLeftRight, History, Package, Search, Syringe, Trash2, Wheat } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { MouvementModal } from '../components/MouvementModal'
import { ActionDialog } from '../components/ActionDialog'
import { Modal } from '../components/Modal'
import { Pagination } from '../components/Pagination'
import { Seo } from '../components/Seo'
import { peutGererLots } from '../navigation'
import { formatJourCourt, formatNombre, libelle } from '../lib/format'
import { useApiData } from '../lib/useApiData'
import { useEnvoi } from '../lib/useEnvoi'
import type { Collection, Intrant, MouvementStock, Paginated } from '../types'

const ICONES: Record<string, LucideIcon> = {
  aliment: Wheat,
  vaccin: Syringe,
}

const COLONNES = 'md:grid-cols-[minmax(0,1.7fr)_7rem_minmax(0,1.2fr)_8.5rem]'

function estCritique(intrant: Intrant): boolean {
  return intrant.quantite_disponible <= intrant.seuil_minimum
}

function Niveau({ intrant }: { intrant: Intrant }) {
  const quantite = intrant.quantite_disponible
  const seuil = intrant.seuil_minimum
  const echelle = Math.max(seuil * 2, quantite, 1)

  return (
    <div>
      <div className="relative h-1.5 rounded-full bg-[#1e2b28]/10">
        <div
          className="h-full rounded-full"
          style={{
            width: `${(quantite / echelle) * 100}%`,
            background: estCritique(intrant) ? 'var(--comb)' : 'var(--pasture)',
          }}
        />
        <span
          aria-hidden="true"
          className="absolute -top-[3px] h-3 w-px bg-[#1e2b28]/60"
          style={{ left: `${(seuil / echelle) * 100}%` }}
        />
      </div>
      <p className="mt-1.5 text-xs text-wool">
        Seuil : {formatNombre(seuil)} {intrant.unite}
      </p>
    </div>
  )
}

function Ligne({ intrant, onMouvement, onHistorique, onChangerEtat, onSupprimer }: { intrant: Intrant; onMouvement?: () => void; onHistorique: () => void; onChangerEtat?: () => void; onSupprimer?: () => void }) {
  const Icone = ICONES[intrant.categorie] ?? Package
  const critique = estCritique(intrant)

  return (
    <li
      className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-3 transition-colors hover:bg-[#1e2b28]/[0.025] md:gap-y-0 ${COLONNES}`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#1e2b28]/[0.05] text-[#24654a]">
          <Icone className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-medium">{intrant.nom}</p>
          <p className="text-xs capitalize text-wool">{intrant.categorie}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 md:order-4">
        {!intrant.actif && <span className="pill pill-idle">Archivé</span>}
        {onChangerEtat && <button type="button" onClick={onChangerEtat} title={intrant.actif ? 'Archiver' : 'Réactiver'} aria-label={intrant.actif ? `Archiver ${intrant.nom}` : `Réactiver ${intrant.nom}`} className="btn-quiet grid h-7 w-7 place-items-center rounded-lg">
          {intrant.actif ? <Archive className="h-3.5 w-3.5"/> : <ArchiveRestore className="h-3.5 w-3.5"/>}
        </button>}
        {onSupprimer && <button type="button" onClick={onSupprimer} title="Supprimer l’intrant sans historique" aria-label={`Supprimer ${intrant.nom}`} className="btn-quiet grid h-7 w-7 place-items-center rounded-lg text-[#a84436]"><Trash2 className="h-3.5 w-3.5"/></button>}
        <span className={`pill ${critique ? 'pill-late' : 'pill-ok'}`}>
          {critique ? 'Sous le seuil' : 'Normal'}
        </span>
        <button type="button" onClick={onHistorique} aria-label={`Voir l'historique de ${intrant.nom}`} className="btn-quiet grid h-7 w-7 place-items-center rounded-lg" title="Historique des mouvements">
          <History className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        {onMouvement && (
          <button
            type="button"
            onClick={onMouvement}
            aria-label={`Enregistrer un mouvement pour ${intrant.nom}`}
            className="btn-quiet grid h-7 w-7 place-items-center rounded-lg"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <p className="num col-span-2 text-sm md:order-2 md:col-span-1">
        <span className="font-medium">{formatNombre(intrant.quantite_disponible)}</span>{' '}
        <span className="text-wool">{intrant.unite}</span>
      </p>

      <div className="col-span-2 md:order-3 md:col-span-1">
        <Niveau intrant={intrant} />
      </div>
    </li>
  )
}

function HistoriqueMouvements({ intrant, onClose }: { intrant: Intrant; onClose: () => void }) {
  const [page, setPage] = useState(1)
  const mouvements = useApiData<Paginated<MouvementStock>>(`/intrants/${intrant.id}/mouvements?page=${page}`)
  const liste = mouvements.data?.data ?? []
  return <Modal titre={`Historique · ${intrant.nom}`} onClose={onClose}>
    <p className="mb-3 text-xs text-wool">Mouvements enregistrés pour cet intrant. Les sorties et consommations sont contrôlées par Laravel.</p>
    {mouvements.error && <p role="alert" className="pill-late mb-3 rounded-lg px-3 py-2 text-xs">{mouvements.error}</p>}
    {mouvements.loading && <div className="h-20 animate-pulse rounded-lg bg-[#1e2b28]/[0.05]"/>}
    {!mouvements.loading && liste.length === 0 && <p className="py-6 text-center text-sm text-wool">Aucun mouvement enregistré.</p>}
    <ul className="divide-line">{liste.map((m) => <li key={m.id} className="flex items-center gap-3 py-3"><span className={`pill ${m.type === 'entree' || m.type === 'stock_initial' ? 'pill-ok' : 'pill-soon'}`}>{libelle(m.type)}</span><div className="min-w-0 flex-1"><p className="text-sm font-medium">{formatJourCourt(m.date)}</p><p className="truncate text-xs text-wool">{m.annulation_de_id ? `Mouvement inverse du n°${m.annulation_de_id}` : (m.activite?.description ?? m.activite?.lot ?? 'Mouvement de stock')}</p></div><strong className="num text-sm">{formatNombre(m.quantite)} {intrant.unite}</strong></li>)}</ul>
    {mouvements.data && <Pagination page={mouvements.data.meta.current_page} derniere={mouvements.data.meta.last_page} total={mouvements.data.meta.total} onChange={setPage}/>}
  </Modal>
}

export function StocksPage() {
  const { data, error, loading } = useApiData<Collection<Intrant>>('/intrants')
  const [recherche, setRecherche] = useState('')
  const [seulementCritiques, setSeulementCritiques] = useState(false)
  const [choisi, setChoisi] = useState<Intrant | null>(null)
  const [historique, setHistorique] = useState<Intrant | null>(null)
  const [action, setAction] = useState<{ type: 'etat' | 'supprimer'; intrant: Intrant } | null>(null)
  const lifecycle = useEnvoi()
  const [filtreEtat, setFiltreEtat] = useState<'tous' | 'actifs' | 'archives'>('actifs')
  const { user } = useAuth()
  const peutBouger = peutGererLots(user?.role)

  const intrants = useMemo(() => data?.data ?? [], [data])
  const nombreCritiques = intrants.filter((intrant) => intrant.actif && estCritique(intrant)).length

  const visibles = useMemo(() => {
    const terme = recherche.trim().toLowerCase()

    return intrants.filter(
      (intrant) =>
        (!terme || intrant.nom.toLowerCase().includes(terme)) &&
        (filtreEtat === 'tous' || (filtreEtat === 'actifs' ? intrant.actif : !intrant.actif)) &&
        (!seulementCritiques || estCritique(intrant)),
    )
  }, [intrants, recherche, seulementCritiques, filtreEtat])

  return (
    <div className="space-y-5">
      <Seo title="Stocks | Aviculture" noindex />

      <header>
        <h1 className="t-page">Stocks</h1>
        <p className="t-small mt-1 text-wool">Chaque sortie est vérifiée avant d’être enregistrée.</p>
      </header>

      {error && (
        <p role="alert" className="pill-late rounded-lg px-3 py-2 text-[13px] font-medium">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-wool"
            aria-hidden="true"
          />
          <input
            type="search"
            value={recherche}
            onChange={(e) => setRecherche(e.target.value)}
            placeholder="Rechercher un intrant"
            aria-label="Rechercher un intrant"
            className="field rounded-lg py-1.5 pl-8 pr-3 text-[13px]"
          />
        </div>

        <div className="seg" role="group" aria-label="État des intrants">
          <button type="button" aria-pressed={filtreEtat === 'actifs'} onClick={() => setFiltreEtat('actifs')}>Actifs</button>
          <button type="button" aria-pressed={filtreEtat === 'archives'} onClick={() => setFiltreEtat('archives')}>Archivés</button>
          <button type="button" aria-pressed={filtreEtat === 'tous'} onClick={() => setFiltreEtat('tous')}>Tous</button>
        </div>

        <div className="seg" role="group" aria-label="Filtrer les intrants">
          <button type="button" aria-pressed={!seulementCritiques} onClick={() => setSeulementCritiques(false)}>
            Tous
          </button>
          <button type="button" aria-pressed={seulementCritiques} onClick={() => setSeulementCritiques(true)}>
            Sous le seuil{nombreCritiques > 0 ? ` (${nombreCritiques})` : ''}
          </button>
        </div>
      </div>

      <div className="surface overflow-hidden rounded-xl">
        <div
          className={`hidden gap-3 border-b border-[rgba(30,43,40,0.08)] px-4 py-2 text-xs font-medium text-wool md:grid ${COLONNES}`}
        >
          <span>Intrant</span>
          <span>Quantité</span>
          <span>Niveau</span>
          <span>Statut</span>
        </div>

        {loading && <div className="h-24 animate-pulse bg-[#1e2b28]/[0.03]" />}

        {!loading && visibles.length === 0 && (
          <p className="px-4 py-8 text-center text-[13px] text-wool">
            {intrants.length === 0 ? 'Aucun intrant enregistré.' : 'Aucun intrant ne correspond.'}
          </p>
        )}

        <ul className="divide-line">
          {visibles.map((intrant) => (
            <Ligne key={intrant.id} intrant={intrant} onMouvement={peutBouger && intrant.actif ? () => setChoisi(intrant) : undefined} onHistorique={() => setHistorique(intrant)} onChangerEtat={peutBouger ? () => setAction({ type: 'etat', intrant }) : undefined} onSupprimer={peutBouger && intrant.peut_supprimer ? () => setAction({ type: 'supprimer', intrant }) : undefined} />
          ))}
        </ul>
      </div>

      {choisi && <MouvementModal intrant={choisi} onClose={() => setChoisi(null)} />}
      {historique && <HistoriqueMouvements intrant={historique} onClose={() => setHistorique(null)} />}
      {action && <ActionDialog titre={action.type === 'supprimer' ? 'Supprimer cet intrant ?' : (action.intrant.actif ? 'Archiver cet intrant ?' : 'Réactiver cet intrant ?')} description={action.type === 'supprimer' ? 'La suppression définitive est uniquement possible si le stock est à zéro et qu’aucun mouvement ni vaccination ne référence cet intrant.' : 'Un intrant archivé reste visible dans l’historique, mais ne peut plus être utilisé dans une nouvelle consommation ou programmation.'} action={action.type === 'supprimer' ? 'Supprimer' : 'Confirmer'} pending={lifecycle.isPending} error={lifecycle.error instanceof Error ? lifecycle.error.message : null} onClose={() => setAction(null)} onConfirm={async () => { try { if (action.type === 'supprimer') await lifecycle.mutateAsync({ path: `/intrants/${action.intrant.id}`, method: 'DELETE' }); else await lifecycle.mutateAsync({ path: `/intrants/${action.intrant.id}`, method: 'PATCH', body: { actif: !action.intrant.actif } }); setAction(null) } catch { /* erreur affichée */ } }} />}
    </div>
  )
}
