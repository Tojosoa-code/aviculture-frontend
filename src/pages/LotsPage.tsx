import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Plus } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { Champ, CLASSE_CHAMP } from '../components/Champ'
import { Formulaire } from '../components/Formulaire'
import { Modal } from '../components/Modal'
import { Alerte, BoutonAction, Chargement, EtatVide, PageHeader } from '../components/PageHeader'
import { Pagination } from '../components/Pagination'
import { Seo } from '../components/Seo'
import { aujourdhuiISO } from '../lib/dates'
import { lireErreur } from '../lib/erreurs'
import { formatJour, formatNombre, libelle } from '../lib/format'
import { useApiData } from '../lib/useApiData'
import { useEnvoi } from '../lib/useEnvoi'
import { peutGererLots } from '../navigation'
import type { Batiment, Collection, Lot, Paginated } from '../types'

function NouveauLot({ onClose }: { onClose: () => void }) {
  const batiments = useApiData<Collection<Batiment>>('/batiments')
  const envoi = useEnvoi()
  const [form, setForm] = useState({
    batiment_id: '',
    nom: '',
    date_debut: aujourdhuiISO(),
    date_fin_prevue: '',
    effectif_initial: '',
    type_production: 'chair',
  })
  const erreur = envoi.error ? lireErreur(envoi.error) : null
  const libres = (batiments.data?.data ?? []).filter((b) => b.etat === 'actif' && !b.lot_actif)

  const maj = (champ: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [champ]: e.target.value }))

  async function soumettre() {
    try {
      await envoi.mutateAsync({
        path: '/lots',
        body: {
          ...form,
          batiment_id: Number(form.batiment_id) || null,
          effectif_initial: Number(form.effectif_initial) || null,
        },
      })
      onClose()
    } catch {
      // affichée par le formulaire
    }
  }

  return (
    <Modal titre="Nouveau lot" onClose={onClose}>
      <Formulaire onSubmit={soumettre} erreur={erreur?.message ?? null} envoi={envoi.isPending} action="Créer le lot" onAnnuler={onClose}>
        <Champ label="Bâtiment" erreur={erreur?.champs.batiment_id} aide={libres.length === 0 && !batiments.loading ? 'Aucun bâtiment libre : un seul lot en cours par bâtiment.' : undefined}>
          <select className={CLASSE_CHAMP} value={form.batiment_id} onChange={maj('batiment_id')}>
            <option value="">Choisir…</option>
            {libres.map((b) => (
              <option key={b.id} value={b.id}>
                {b.code} · {b.nom} ({formatNombre(b.capacite)} places)
              </option>
            ))}
          </select>
        </Champ>
        <Champ label="Nom du lot" erreur={erreur?.champs.nom}>
          <input className={CLASSE_CHAMP} value={form.nom} onChange={maj('nom')} />
        </Champ>
        <div className="grid grid-cols-2 gap-3">
          <Champ label="Arrivée" erreur={erreur?.champs.date_debut}>
            <input className={CLASSE_CHAMP} type="date" value={form.date_debut} onChange={maj('date_debut')} />
          </Champ>
          <Champ label="Fin prévue" erreur={erreur?.champs.date_fin_prevue}>
            <input className={CLASSE_CHAMP} type="date" value={form.date_fin_prevue} onChange={maj('date_fin_prevue')} />
          </Champ>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Champ label="Effectif de départ" erreur={erreur?.champs.effectif_initial}>
            <input className={CLASSE_CHAMP} type="number" min="1" inputMode="numeric" value={form.effectif_initial} onChange={maj('effectif_initial')} />
          </Champ>
          <Champ label="Production" erreur={erreur?.champs.type_production}>
            <select className={CLASSE_CHAMP} value={form.type_production} onChange={maj('type_production')}>
              <option value="chair">Chair</option>
              <option value="ponte">Ponte</option>
            </select>
          </Champ>
        </div>
      </Formulaire>
    </Modal>
  )
}

export function LotsPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [ouvert, setOuvert] = useState(false)
  const lots = useApiData<Paginated<Lot>>(`/lots?page=${page}`)
  const liste = lots.data?.data ?? []

  return (
    <div className="space-y-5">
      <Seo title="Lots | Aviculture" noindex />

      <PageHeader
        titre="Lots"
        sousTitre="Une bande de volailles, de l’arrivée à la fin prévue."
        action={
          peutGererLots(user?.role) && (
            <BoutonAction onClick={() => setOuvert(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nouveau lot
            </BoutonAction>
          )
        }
      />

      <Alerte message={lots.error} />

      <div className="surface overflow-hidden rounded-xl">
        {lots.loading && <Chargement />}
        {!lots.loading && liste.length === 0 && <EtatVide message="Aucun lot pour le moment." />}

        <ul className="divide-line">
          {liste.map((lot) => (
            <li key={lot.id}>
              <Link to={`/app/lots/${lot.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#1e2b28]/[0.025]">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{lot.nom}</p>
                  <p className="truncate text-xs text-wool">
                    {lot.batiment?.nom ?? 'Bâtiment'} · {formatNombre(lot.effectif_initial)} sujets · {libelle(lot.type_production)}
                  </p>
                  <p className="text-xs text-wool">
                    {formatJour(lot.date_debut)} → {formatJour(lot.date_fin_prevue)}
                  </p>
                </div>
                <span className={`pill ${lot.statut === 'en_cours' ? 'pill-ok' : 'pill-idle'}`}>{libelle(lot.statut)}</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-wool" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>

        {lots.data && <Pagination page={lots.data.meta.current_page} derniere={lots.data.meta.last_page} total={lots.data.meta.total} onChange={setPage} />}
      </div>

      {ouvert && <NouveauLot onClose={() => setOuvert(false)} />}
    </div>
  )
}
