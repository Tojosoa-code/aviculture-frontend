import { useState } from 'react'
import { Ban, Plus, Search } from 'lucide-react'
import { Champ, CLASSE_CHAMP } from '../components/Champ'
import { ActionDialog } from '../components/ActionDialog'
import { Formulaire } from '../components/Formulaire'
import { Modal } from '../components/Modal'
import { Alerte, BoutonAction, Chargement, EtatVide, PageHeader } from '../components/PageHeader'
import { Pagination } from '../components/Pagination'
import { Seo } from '../components/Seo'
import { aujourdhuiISO } from '../lib/dates'
import { lireErreur } from '../lib/erreurs'
import { formatJourCourt, formatMontant, libelle } from '../lib/format'
import { useApiData } from '../lib/useApiData'
import { useEnvoi } from '../lib/useEnvoi'
import type { Collection, DashboardStats, Depense, Lot, Paginated, Recette } from '../types'

type Vue = 'depenses' | 'recettes'

const CATEGORIES = ['achat', 'aliment', 'soins', 'main_oeuvre', 'energie', 'entretien', 'transport', 'autre']
const SOURCES = ['vente_poulets', 'vente_oeufs', 'fumier', 'autre']

function Ecriture({ vue, onClose }: { vue: Vue; onClose: () => void }) {
  const lots = useApiData<Collection<Lot>>('/lots')
  const envoi = useEnvoi()
  const [form, setForm] = useState({
    date: aujourdhuiISO(),
    libelle: '',
    montant: '',
    lot_id: '',
    choix: vue === 'depenses' ? 'aliment' : 'vente_poulets',
  })
  const erreur = envoi.error ? lireErreur(envoi.error) : null
  const [erreurLot, setErreurLot] = useState(false)
  const maj = (champ: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [champ]: e.target.value }))
  const depense = vue === 'depenses'

  async function soumettre() {
    if (!depense && !form.lot_id) { setErreurLot(true); return }
    setErreurLot(false)
    const body: Record<string, unknown> = {
      date: form.date,
      libelle: form.libelle,
      montant: form.montant === '' ? null : Number(form.montant),
      lot_id: form.lot_id ? Number(form.lot_id) : null,
    }
    body[depense ? 'categorie' : 'source'] = form.choix
    try {
      await envoi.mutateAsync({ path: depense ? '/depenses' : '/recettes', body })
      onClose()
    } catch {
      // affichée par le formulaire
    }
  }

  return (
    <Modal titre={depense ? 'Nouvelle dépense' : 'Nouvelle recette'} onClose={onClose}>
      <Formulaire onSubmit={soumettre} erreur={erreur?.message ?? null} envoi={envoi.isPending} action="Enregistrer" onAnnuler={onClose}>
        <Champ label="Libellé" erreur={erreur?.champs.libelle}>
          <input className={CLASSE_CHAMP} value={form.libelle} onChange={maj('libelle')} />
        </Champ>
        <div className="grid grid-cols-2 gap-3">
          <Champ label="Montant (Ar)" erreur={erreur?.champs.montant}>
            <input className={CLASSE_CHAMP} type="number" min="0" inputMode="decimal" value={form.montant} onChange={maj('montant')} />
          </Champ>
          <Champ label="Date" erreur={erreur?.champs.date}>
            <input className={CLASSE_CHAMP} type="date" value={form.date} onChange={maj('date')} />
          </Champ>
        </div>
        <Champ label={depense ? 'Catégorie' : 'Source'} erreur={erreur?.champs[depense ? 'categorie' : 'source']}>
          <select className={CLASSE_CHAMP} value={form.choix} onChange={maj('choix')}>
            {(depense ? CATEGORIES : SOURCES).map((c) => (
              <option key={c} value={c}>
                {libelle(c)}
              </option>
            ))}
          </select>
        </Champ>
        <Champ label={depense ? 'Lot (facultatif)' : 'Lot'} erreur={erreur?.champs.lot_id ?? (erreurLot ? 'Veuillez sélectionner le lot concerné.' : undefined)}>
          <select className={CLASSE_CHAMP} value={form.lot_id} onChange={(e) => { setErreurLot(false); maj('lot_id')(e) }}>
            <option value="">{depense ? 'Dépense générale' : 'Choisir un lot…'}</option>
            {(lots.data?.data ?? []).map((l) => (
              <option key={l.id} value={l.id}>
                {l.nom}
              </option>
            ))}
          </select>
        </Champ>
      </Formulaire>
    </Modal>
  )
}

function Total({ label, valeur, couleur }: { label: string; valeur: number; couleur?: string }) {
  return (
    <div className="surface rounded-xl p-3.5">
      <p className="text-xs font-medium text-wool">{label}</p>
      <p className="t-kpi mt-1.5" style={{ color: couleur }}>
        {formatMontant(valeur)}
      </p>
    </div>
  )
}

export function FinancesPage() {
  const stats = useApiData<DashboardStats>('/tableau-de-bord')
  const lots = useApiData<Collection<Lot>>('/lots')
  const [vue, setVue] = useState<Vue>('depenses')
  const [page, setPage] = useState(1)
  const [recherche, setRecherche] = useState('')
  const [categorie, setCategorie] = useState('')
  const [lotId, setLotId] = useState('')
  const [tri, setTri] = useState('date:desc')
  const [ouvert, setOuvert] = useState(false)
  const [ecritureAAnnuler, setEcritureAAnnuler] = useState<{ id: number; libelle: string; annuleeAt?: string | null } | null>(null)
  const annulation = useEnvoi()

  const params = new URLSearchParams({ page: String(page) })
  if (lotId) params.set('lot_id', lotId)
  if (vue === 'depenses') {
    if (recherche.trim()) params.set('q', recherche.trim())
    if (categorie) params.set('categorie', categorie)
    const [champ, ordre] = tri.split(':')
    params.set('tri', champ)
    params.set('ordre', ordre)
  }

  const depenses = useApiData<Paginated<Depense>>(vue === 'depenses' ? `/depenses?${params}` : null)
  const recettes = useApiData<Paginated<Recette>>(vue === 'recettes' ? `/recettes?${params}` : null)
  const actif = vue === 'depenses' ? depenses : recettes
  const erreurPage = actif.error
  const finances = stats.data?.finances

  function changer<T>(setter: (v: T) => void) {
    return (valeur: T) => {
      setter(valeur)
      setPage(1)
    }
  }

  const nomLot = (id: number | null) => (lots.data?.data ?? []).find((l) => l.id === id)?.nom

  const lignes: { id: number; libelle: string; detail: string; montant: number; date: string; annuleeAt?: string | null; motifAnnulation?: string | null }[] =
    vue === 'depenses'
      ? (depenses.data?.data ?? []).map((d) => ({
          id: d.id,
          libelle: d.libelle,
          detail: `${libelle(d.categorie)}${nomLot(d.lot_id) ? ` · ${nomLot(d.lot_id)}` : ''}`,
          montant: d.montant,
          date: d.date,
          annuleeAt: d.annulee_at,
          motifAnnulation: d.motif_annulation,
        }))
      : (recettes.data?.data ?? []).map((r) => ({
          id: r.id,
          libelle: r.libelle,
          detail: `${libelle(r.source)}${nomLot(r.lot_id) ? ` · ${nomLot(r.lot_id)}` : ''}`,
          montant: r.montant,
          date: r.date,
          annuleeAt: r.annulee_at,
          motifAnnulation: r.motif_annulation,
        }))

  return (
    <div className="space-y-5">
      <Seo title="Finances | Aviculture" noindex />

      <PageHeader
        titre="Finances"
        sousTitre="Dépenses, recettes et marge, lot par lot."
        action={
          <BoutonAction onClick={() => setOuvert(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {vue === 'depenses' ? 'Nouvelle dépense' : 'Nouvelle recette'}
          </BoutonAction>
        }
      />

      {finances && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Total label="Dépenses" valeur={finances.depenses} />
          <Total label="Recettes" valeur={finances.recettes} />
          <Total label="Marge" valeur={finances.marge} couleur={finances.marge < 0 ? 'var(--comb)' : 'var(--pasture)'} />
        </div>
      )}

      <Alerte message={erreurPage} />

      <div className="flex flex-wrap items-center gap-2">
        <div className="seg" role="group" aria-label="Type d’écriture">
          <button type="button" aria-pressed={vue === 'depenses'} onClick={() => { setVue('depenses'); setPage(1) }}>
            Dépenses
          </button>
          <button type="button" aria-pressed={vue === 'recettes'} onClick={() => { setVue('recettes'); setPage(1) }}>
            Recettes
          </button>
        </div>

        {vue === 'depenses' && (
          <div className="relative min-w-[10rem] flex-1 sm:max-w-[14rem]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-wool" aria-hidden="true" />
            <input
              type="search"
              value={recherche}
              onChange={(e) => changer(setRecherche)(e.target.value)}
              placeholder="Rechercher"
              aria-label="Rechercher une dépense"
              className="field rounded-lg py-1.5 pl-8 pr-3 text-[13px]"
            />
          </div>
        )}

        {vue === 'depenses' && (
          <select aria-label="Catégorie" className="field field-auto rounded-lg px-2.5 py-1.5 text-[13px]" value={categorie} onChange={(e) => changer(setCategorie)(e.target.value)}>
            <option value="">Toutes catégories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {libelle(c)}
              </option>
            ))}
          </select>
        )}

        <select aria-label="Lot" className="field field-auto rounded-lg px-2.5 py-1.5 text-[13px]" value={lotId} onChange={(e) => changer(setLotId)(e.target.value)}>
          <option value="">Tous les lots</option>
          {(lots.data?.data ?? []).map((l) => (
            <option key={l.id} value={l.id}>
              {l.nom}
            </option>
          ))}
        </select>

        {vue === 'depenses' && (
          <select aria-label="Tri" className="field field-auto rounded-lg px-2.5 py-1.5 text-[13px]" value={tri} onChange={(e) => changer(setTri)(e.target.value)}>
            <option value="date:desc">Plus récentes</option>
            <option value="date:asc">Plus anciennes</option>
            <option value="montant:desc">Montant décroissant</option>
            <option value="montant:asc">Montant croissant</option>
          </select>
        )}
      </div>

      <div className="surface overflow-hidden rounded-xl">
        {actif.loading && <Chargement />}
        {!actif.loading && lignes.length === 0 && <EtatVide message="Aucune écriture pour ces critères." />}

        <ul className="divide-line">
          {lignes.map((l) => (
            <li key={l.id} className={`flex items-center gap-3 px-4 py-3 ${l.annuleeAt ? 'opacity-60' : ''}`}>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{l.libelle} {l.annuleeAt && <span className="pill pill-late ml-1">Annulée</span>}</p>
                <p className="truncate text-xs text-wool">
                  {formatJourCourt(l.date)} · {l.detail}
                </p>
                {l.annuleeAt && l.motifAnnulation && <p className="mt-1 text-xs text-[#a84436]">Motif : {l.motifAnnulation}</p>}
              </div>
              <span className={`num whitespace-nowrap text-sm font-medium ${l.annuleeAt ? 'line-through' : ''}`} style={{ color: vue === 'recettes' ? 'var(--pasture)' : undefined }}>
                {vue === 'recettes' ? '+' : '−'} {formatMontant(l.montant)}
              </span>
              {!l.annuleeAt && <button type="button" onClick={() => setEcritureAAnnuler(l)} title="Annuler cette écriture" aria-label={`Annuler ${l.libelle}`} className="btn-quiet grid h-7 w-7 place-items-center rounded-lg text-[#a84436]"><Ban className="h-3.5 w-3.5"/></button>}
            </li>
          ))}
        </ul>

        {actif.data && <Pagination page={actif.data.meta.current_page} derniere={actif.data.meta.last_page} total={actif.data.meta.total} onChange={setPage} />}
      </div>

      {ouvert && <Ecriture vue={vue} onClose={() => setOuvert(false)} />}
      {ecritureAAnnuler && <ActionDialog titre="Annuler cette écriture financière ?" description="L’écriture restera visible dans l’historique pour la traçabilité, mais elle sera exclue des totaux et du calcul de marge." action="Annuler l’écriture" requiresReason pending={annulation.isPending} error={annulation.error instanceof Error ? annulation.error.message : null} onClose={() => setEcritureAAnnuler(null)} onConfirm={async (motif) => { try { const base = vue === 'depenses' ? '/depenses' : '/recettes'; await annulation.mutateAsync({ path: `${base}/${ecritureAAnnuler.id}/annuler`, method: 'PATCH', body: { motif } }); setEcritureAAnnuler(null) } catch { /* erreur affichée */ } }} />}
    </div>
  )
}
