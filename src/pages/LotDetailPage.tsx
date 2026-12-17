import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Archive, ArrowLeft, Check, Plus, XCircle } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { Champ, CLASSE_CHAMP } from '../components/Champ'
import { ActionDialog } from '../components/ActionDialog'
import { Formulaire } from '../components/Formulaire'
import { LotHero } from '../components/LotHero'
import { Modal } from '../components/Modal'
import { Alerte, BoutonAction, Chargement, EtatVide } from '../components/PageHeader'
import { Pagination } from '../components/Pagination'
import { Seo } from '../components/Seo'
import { aujourdhuiISO } from '../lib/dates'
import { lireErreur } from '../lib/erreurs'
import { formatJour, formatJourCourt, formatMontant, formatNombre, libelle } from '../lib/format'
import { useApiData } from '../lib/useApiData'
import { useEnvoi } from '../lib/useEnvoi'
import { ETAT_VACCINATION } from '../lib/vaccination'
import { peutGererLots } from '../navigation'
import type { Activite, Collection, Intrant, Lot, Paginated, Production, Vaccination } from '../types'

type Onglet = 'vaccinations' | 'activites' | 'production'

/* ---------- Vaccinations ---------- */

function ProgrammerVaccin({ lot, onClose }: { lot: Lot; onClose: () => void }) {
  const intrants = useApiData<Collection<Intrant>>('/intrants')
  const envoi = useEnvoi()
  const [intrantId, setIntrantId] = useState('')
  const [age, setAge] = useState('')
  const erreur = envoi.error ? lireErreur(envoi.error) : null
  const vaccins = (intrants.data?.data ?? []).filter((i) => i.categorie === 'vaccin' && i.actif)

  async function soumettre() {
    try {
      await envoi.mutateAsync({
        path: `/lots/${lot.id}/vaccinations`,
        body: { intrant_id: Number(intrantId) || null, age_prevu_jours: age === '' ? null : Number(age) },
      })
      onClose()
    } catch {
      // affichée par le formulaire
    }
  }

  return (
    <Modal titre="Programmer une vaccination" onClose={onClose}>
      <Formulaire onSubmit={soumettre} erreur={erreur?.message ?? null} envoi={envoi.isPending} action="Programmer" onAnnuler={onClose}>
        <Champ label="Vaccin" erreur={erreur?.champs.intrant_id}>
          <select className={CLASSE_CHAMP} value={intrantId} onChange={(e) => setIntrantId(e.target.value)}>
            <option value="">Choisir…</option>
            {vaccins.map((v) => (
              <option key={v.id} value={v.id}>
                {v.nom}
              </option>
            ))}
          </select>
        </Champ>
        <Champ
          label="Âge du lot (en jours)"
          erreur={erreur?.champs.age_prevu_jours}
          aide="La date limite est calculée : jour d’arrivée + cet âge."
        >
          <input className={CLASSE_CHAMP} type="number" min="0" max="365" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} />
        </Champ>
      </Formulaire>
    </Modal>
  )
}

function RealiserVaccin({ vaccination, onClose }: { vaccination: Vaccination; onClose: () => void }) {
  const envoi = useEnvoi()
  const [quantite, setQuantite] = useState('')
  const erreur = envoi.error ? lireErreur(envoi.error) : null

  async function soumettre() {
    try {
      await envoi.mutateAsync({
        path: `/vaccinations/${vaccination.id}/realiser`,
        body: { quantite: Number(quantite) },
      })
      onClose()
    } catch {
      // affichée par le formulaire
    }
  }

  return (
    <Modal titre={`Réaliser : ${vaccination.intrant?.nom ?? 'vaccin'}`} onClose={onClose}>
      <Formulaire onSubmit={soumettre} erreur={erreur?.message ?? null} envoi={envoi.isPending} action="Valider" onAnnuler={onClose}>
        <p className="text-xs text-wool">
          Date limite : {formatJour(vaccination.date_limite)}. La validation enregistre l’activité et retire les doses du stock, en une seule opération.
        </p>
        <Champ label="Doses utilisées" erreur={erreur?.champs.quantite}>
          <input className={CLASSE_CHAMP} type="number" min="0" step="any" inputMode="decimal" value={quantite} onChange={(e) => setQuantite(e.target.value)} />
        </Champ>
      </Formulaire>
    </Modal>
  )
}

function Vaccinations({ lot }: { lot: Lot }) {
  const { user } = useAuth()
  const peutGerer = peutGererLots(user?.role)
  const donnees = useApiData<Collection<Vaccination>>(`/lots/${lot.id}/vaccinations`)
  const [programmer, setProgrammer] = useState(false)
  const [aRealiser, setARealiser] = useState<Vaccination | null>(null)
  const [aAnnuler, setAAnnuler] = useState<Vaccination | null>(null)
  const annulation = useEnvoi()
  const liste = donnees.data?.data ?? []

  return (
    <section className="surface overflow-hidden rounded-xl">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <h2 className="t-section">Vaccinations</h2>
        {peutGererLots(user?.role) && lot.statut === 'en_cours' && (
          <BoutonAction onClick={() => setProgrammer(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Programmer
          </BoutonAction>
        )}
      </div>

      <Alerte message={donnees.error} />
      {donnees.loading && <Chargement />}
      {!donnees.loading && liste.length === 0 && <EtatVide message="Aucune vaccination programmée." />}

      <ul className="divide-line border-t border-[rgba(30,43,40,0.08)]">
        {liste.map((v) => {
          const etat = ETAT_VACCINATION[v.etat]
          return (
            <li key={v.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{v.intrant?.nom ?? 'Vaccin'}</p>
                <p className="text-xs text-wool">
                  Jour {v.age_prevu_jours} · limite {formatJour(v.date_limite)}
                  {v.date_realisee ? ` · faite le ${formatJour(v.date_realisee)}` : ''}
                </p>
              </div>
              <span className={`pill ${etat.pill}`}>{etat.label}</span>
              {!v.date_realisee && v.statut !== 'annule' && (
                <button type="button" onClick={() => setARealiser(v)} className="btn-quiet inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Réaliser
                </button>
              )}
              {v.statut === 'annule' && <span className="pill pill-idle">Annulée</span>}
              {peutGerer && v.peut_annuler && <button type="button" onClick={() => setAAnnuler(v)} className="btn-quiet inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs"><XCircle className="h-3.5 w-3.5"/> Annuler</button>}
            </li>
          )
        })}
      </ul>

      {programmer && <ProgrammerVaccin lot={lot} onClose={() => setProgrammer(false)} />}
      {aRealiser && <RealiserVaccin vaccination={aRealiser} onClose={() => setARealiser(null)} />}
      {aAnnuler && <ActionDialog titre="Annuler cette vaccination ?" description="La programmation sera conservée dans l’historique avec le statut annulé. Une vaccination déjà réalisée et signée ne peut pas être annulée." action="Confirmer l’annulation" pending={annulation.isPending} error={annulation.error instanceof Error ? annulation.error.message : null} onClose={() => setAAnnuler(null)} onConfirm={async () => { try { await annulation.mutateAsync({ path: `/vaccinations/${aAnnuler.id}/annuler`, method: 'PATCH' }); setAAnnuler(null) } catch { /* erreur affichée */ } }} />}
    </section>
  )
}

/* ---------- Activités ---------- */

const TYPES_ACTIVITE = ['alimentation', 'nettoyage', 'pesee', 'soins', 'entretien', 'autre']

function NouvelleActivite({ lot, onClose }: { lot: Lot; onClose: () => void }) {
  const intrants = useApiData<Collection<Intrant>>('/intrants')
  const envoi = useEnvoi()
  const [form, setForm] = useState({ type: 'alimentation', date: aujourdhuiISO(), description: '', cout: '', intrant_id: '', quantite: '' })
  const erreur = envoi.error ? lireErreur(envoi.error) : null
  const consommables = (intrants.data?.data ?? []).filter((i) => i.categorie !== 'vaccin' && i.actif)
  const maj = (champ: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [champ]: e.target.value }))

  async function soumettre() {
    const body: Record<string, unknown> = { type: form.type, date: form.date }
    if (form.description) body.description = form.description
    if (form.cout) body.cout = Number(form.cout)
    if (form.intrant_id) {
      body.intrant_id = Number(form.intrant_id)
      body.quantite = form.quantite === '' ? null : Number(form.quantite)
    }
    try {
      await envoi.mutateAsync({ path: `/lots/${lot.id}/activites`, body })
      onClose()
    } catch {
      // affichée par le formulaire
    }
  }

  return (
    <Modal titre="Nouvelle activité" onClose={onClose}>
      <Formulaire onSubmit={soumettre} erreur={erreur?.message ?? null} envoi={envoi.isPending} action="Enregistrer" onAnnuler={onClose}>
        <div className="grid grid-cols-2 gap-3">
          <Champ label="Type" erreur={erreur?.champs.type}>
            <select className={CLASSE_CHAMP} value={form.type} onChange={maj('type')}>
              {TYPES_ACTIVITE.map((t) => (
                <option key={t} value={t}>
                  {libelle(t)}
                </option>
              ))}
            </select>
          </Champ>
          <Champ label="Date" erreur={erreur?.champs.date}>
            <input className={CLASSE_CHAMP} type="date" value={form.date} onChange={maj('date')} />
          </Champ>
        </div>
        <Champ label="Description (facultatif)" erreur={erreur?.champs.description}>
          <input className={CLASSE_CHAMP} value={form.description} onChange={maj('description')} />
        </Champ>
        <Champ label="Coût en Ar (facultatif)" erreur={erreur?.champs.cout}>
          <input className={CLASSE_CHAMP} type="number" min="0" inputMode="decimal" value={form.cout} onChange={maj('cout')} />
        </Champ>
        <div className="grid grid-cols-2 gap-3">
          <Champ label="Intrant consommé" erreur={erreur?.champs.intrant_id}>
            <select className={CLASSE_CHAMP} value={form.intrant_id} onChange={maj('intrant_id')}>
              <option value="">Aucun</option>
              {consommables.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.nom}
                </option>
              ))}
            </select>
          </Champ>
          <Champ label="Quantité" erreur={erreur?.champs.quantite}>
            <input className={CLASSE_CHAMP} type="number" min="0" step="any" disabled={!form.intrant_id} value={form.quantite} onChange={maj('quantite')} />
          </Champ>
        </div>
      </Formulaire>
    </Modal>
  )
}

function Activites({ lot }: { lot: Lot }) {
  const { user } = useAuth()
  const peutGerer = peutGererLots(user?.role)
  const [page, setPage] = useState(1)
  const [ouvert, setOuvert] = useState(false)
  const [aAnnuler, setAAnnuler] = useState<Activite | null>(null)
  const annulation = useEnvoi()
  const donnees = useApiData<Paginated<Activite>>(`/lots/${lot.id}/activites?page=${page}`)
  const liste = donnees.data?.data ?? []

  return (
    <section className="surface overflow-hidden rounded-xl">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <h2 className="t-section">Activités</h2>
        {lot.statut === 'en_cours' && <BoutonAction onClick={() => setOuvert(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Ajouter
        </BoutonAction>}
      </div>

      <Alerte message={donnees.error} />
      {donnees.loading && <Chargement />}
      {!donnees.loading && liste.length === 0 && <EtatVide message="Aucune activité enregistrée." />}

      <ul className="divide-line border-t border-[rgba(30,43,40,0.08)]">
        {liste.map((a) => (
          <li key={a.id} className={`flex items-center gap-3 px-4 py-3 ${a.annulee_at ? 'opacity-60' : ''}`}>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{libelle(a.type)} {a.annulee_at && <span className="pill pill-late ml-1">Annulée</span>}</p>
              <p className="truncate text-xs text-wool">
                {formatJourCourt(a.date)}
                {a.par ? ` · ${a.par}` : ''}
                {a.description ? ` · ${a.description}` : ''}
              </p>
              {a.annulee_at && a.motif_annulation && <p className="mt-1 text-xs text-[#a84436]">Motif : {a.motif_annulation}</p>}
            </div>
            {a.cout > 0 && <span className="num text-[13px] text-wool">{formatMontant(a.cout)}</span>}
            {peutGerer && a.peut_annuler && <button type="button" onClick={() => setAAnnuler(a)} className="btn-quiet inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs"><XCircle className="h-3.5 w-3.5"/> Annuler</button>}
          </li>
        ))}
      </ul>

      {donnees.data && <Pagination page={donnees.data.meta.current_page} derniere={donnees.data.meta.last_page} total={donnees.data.meta.total} onChange={setPage} />}
      {ouvert && <NouvelleActivite lot={lot} onClose={() => setOuvert(false)} />}
      {aAnnuler && <ActionDialog titre="Annuler cette activité ?" description="L’activité restera dans l’historique. Si elle a consommé un intrant, Laravel enregistrera un mouvement inverse pour restaurer la quantité." action="Annuler l’activité" requiresReason pending={annulation.isPending} error={annulation.error instanceof Error ? annulation.error.message : null} onClose={() => setAAnnuler(null)} onConfirm={async (motif) => { try { await annulation.mutateAsync({ path: `/activites/${aAnnuler.id}/annuler`, method: 'PATCH', body: { motif } }); setAAnnuler(null) } catch { /* erreur affichée */ } }} />}
    </section>
  )
}

/* ---------- Production ---------- */

const NATURES: Record<string, { label: string; unite: string }> = {
  poulets: { label: 'Poulets', unite: 'pieces' },
  poids_vif: { label: 'Poids vif', unite: 'kg' },
  oeufs: { label: 'Œufs', unite: 'pieces' },
  fumier: { label: 'Fumier', unite: 'kg' },
}

function NouvelleProduction({ lot, onClose }: { lot: Lot; onClose: () => void }) {
  const envoi = useEnvoi()
  const natures = Object.entries(NATURES).filter(([cle]) => cle !== 'oeufs' || lot.type_production === 'ponte')
  const [nature, setNature] = useState(natures[0][0])
  const [date, setDate] = useState(aujourdhuiISO())
  const [quantite, setQuantite] = useState('')
  const erreur = envoi.error ? lireErreur(envoi.error) : null

  async function soumettre() {
    try {
      await envoi.mutateAsync({
        path: `/lots/${lot.id}/productions`,
        body: { date, nature, quantite: Number(quantite), unite: NATURES[nature].unite },
      })
      onClose()
    } catch {
      // affichée par le formulaire
    }
  }

  return (
    <Modal titre="Nouvelle production" onClose={onClose}>
      <Formulaire onSubmit={soumettre} erreur={erreur?.message ?? null} envoi={envoi.isPending} action="Enregistrer" onAnnuler={onClose}>
        <Champ label="Nature" erreur={erreur?.champs.nature}>
          <select className={CLASSE_CHAMP} value={nature} onChange={(e) => setNature(e.target.value)}>
            {natures.map(([cle, n]) => (
              <option key={cle} value={cle}>
                {n.label}
              </option>
            ))}
          </select>
        </Champ>
        <div className="grid grid-cols-2 gap-3">
          <Champ label="Date" erreur={erreur?.champs.date}>
            <input className={CLASSE_CHAMP} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Champ>
          <Champ label={`Quantité (${NATURES[nature].unite === 'pieces' ? 'pièces' : 'kg'})`} erreur={erreur?.champs.quantite}>
            <input className={CLASSE_CHAMP} type="number" min="0" step="any" inputMode="decimal" value={quantite} onChange={(e) => setQuantite(e.target.value)} />
          </Champ>
        </div>
      </Formulaire>
    </Modal>
  )
}

function Productions({ lot }: { lot: Lot }) {
  const { user } = useAuth()
  const peutGerer = peutGererLots(user?.role)
  const [page, setPage] = useState(1)
  const [ouvert, setOuvert] = useState(false)
  const [aAnnuler, setAAnnuler] = useState<Production | null>(null)
  const annulation = useEnvoi()
  const donnees = useApiData<Paginated<Production>>(`/lots/${lot.id}/productions?page=${page}`)
  const liste = donnees.data?.data ?? []

  return (
    <section className="surface overflow-hidden rounded-xl">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <h2 className="t-section">Production</h2>
        {lot.statut === 'en_cours' && <BoutonAction onClick={() => setOuvert(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Ajouter
        </BoutonAction>}
      </div>

      <Alerte message={donnees.error} />
      {donnees.loading && <Chargement />}
      {!donnees.loading && liste.length === 0 && <EtatVide message="Aucune production enregistrée." />}

      <ul className="divide-line border-t border-[rgba(30,43,40,0.08)]">
        {liste.map((p) => (
          <li key={p.id} className={`flex items-center gap-3 px-4 py-3 ${p.annulee_at ? 'opacity-60' : ''}`}>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{NATURES[p.nature]?.label ?? libelle(p.nature)} {p.annulee_at && <span className="pill pill-late ml-1">Annulée</span>}</p>
              <p className="text-xs text-wool">{formatJourCourt(p.date)}</p>
              {p.annulee_at && p.motif_annulation && <p className="mt-1 text-xs text-[#a84436]">Motif : {p.motif_annulation}</p>}
            </div>
            <span className="num text-sm">
              {formatNombre(p.quantite)} <span className="text-wool">{p.unite === 'pieces' ? 'pièces' : p.unite}</span>
            </span>
            {peutGerer && !p.annulee_at && <button type="button" onClick={() => setAAnnuler(p)} className="btn-quiet inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs"><XCircle className="h-3.5 w-3.5"/> Annuler</button>}
          </li>
        ))}
      </ul>

      {donnees.data && <Pagination page={donnees.data.meta.current_page} derniere={donnees.data.meta.last_page} total={donnees.data.meta.total} onChange={setPage} />}
      {ouvert && <NouvelleProduction lot={lot} onClose={() => setOuvert(false)} />}
      {aAnnuler && <ActionDialog titre="Annuler cet enregistrement de production ?" description="La quantité restera visible dans l’historique, mais sera marquée comme annulée. Elle n’est pas effacée." action="Annuler la production" requiresReason pending={annulation.isPending} error={annulation.error instanceof Error ? annulation.error.message : null} onClose={() => setAAnnuler(null)} onConfirm={async (motif) => { try { await annulation.mutateAsync({ path: `/productions/${aAnnuler.id}/annuler`, method: 'PATCH', body: { motif } }); setAAnnuler(null) } catch { /* erreur affichée */ } }} />}
    </section>
  )
}

/* ---------- Page ---------- */

export function LotDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const peutGerer = peutGererLots(user?.role)
  const donnees = useApiData<{ data: Lot }>(id ? `/lots/${id}` : null)
  const [onglet, setOnglet] = useState<Onglet>('vaccinations')
  const [confirmerCloture, setConfirmerCloture] = useState(false)
  const cloture = useEnvoi()
  const lot = donnees.data?.data

  return (
    <div className="space-y-5">
      <Seo title={`${lot?.nom ?? 'Lot'} | Aviculture`} noindex />

      <Link to="/app/lots" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-wool hover:text-[var(--ink)]">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Tous les lots
      </Link>

      <Alerte message={donnees.error ? 'Ce lot est introuvable ou inaccessible.' : null} />
      {donnees.loading && <div className="surface h-64 animate-pulse rounded-xl" />}

      {lot && (
        <>
          <LotHero lot={lot} />
          {peutGerer && lot.statut === 'en_cours' && <div className="flex justify-end"><button type="button" onClick={() => setConfirmerCloture(true)} className="btn-quiet inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold"><Archive className="h-4 w-4"/> Clôturer le lot</button></div>}

          <div className="seg" role="group" aria-label="Rubriques du lot">
            {(
              [
                ['vaccinations', 'Vaccinations'],
                ['activites', 'Activités'],
                ['production', 'Production'],
              ] as [Onglet, string][]
            ).map(([cle, texte]) => (
              <button key={cle} type="button" aria-pressed={onglet === cle} onClick={() => setOnglet(cle)}>
                {texte}
              </button>
            ))}
          </div>

          {onglet === 'vaccinations' && <Vaccinations lot={lot} />}
          {onglet === 'activites' && <Activites lot={lot} />}
          {onglet === 'production' && <Productions lot={lot} />}
          {confirmerCloture && <ActionDialog titre="Clôturer ce lot ?" description="Le lot ne sera plus considéré comme actif. Les données et son historique seront conservés. Toutes les vaccinations programmées doivent d’abord être réalisées ou annulées." action="Clôturer le lot" pending={cloture.isPending} error={cloture.error instanceof Error ? cloture.error.message : null} onClose={() => setConfirmerCloture(false)} onConfirm={async () => { try { await cloture.mutateAsync({ path: `/lots/${lot.id}/cloturer`, method: 'PATCH' }); setConfirmerCloture(false) } catch { /* erreur affichée */ } }} />}
        </>
      )}
    </div>
  )
}
