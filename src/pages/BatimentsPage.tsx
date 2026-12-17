import { useState } from 'react'
import { Archive, ArchiveRestore, Pencil, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '../auth/useAuth'
import { Champ, CLASSE_CHAMP } from '../components/Champ'
import { ActionDialog } from '../components/ActionDialog'
import { Formulaire } from '../components/Formulaire'
import { Modal } from '../components/Modal'
import { Alerte, BoutonAction, Chargement, EtatVide, PageHeader } from '../components/PageHeader'
import { Seo } from '../components/Seo'
import { lireErreur } from '../lib/erreurs'
import { formatNombre } from '../lib/format'
import { useApiData } from '../lib/useApiData'
import { useEnvoi } from '../lib/useEnvoi'
import { peutGererLots } from '../navigation'
import type { Batiment, Collection } from '../types'

function FormulaireBatiment({ batiment, onClose }: { batiment: Batiment | null; onClose: () => void }) {
  const envoi = useEnvoi()
  const [code, setCode] = useState(batiment?.code ?? '')
  const [nom, setNom] = useState(batiment?.nom ?? '')
  const [capacite, setCapacite] = useState(batiment ? String(batiment.capacite) : '')
  const [etat, setEtat] = useState<string>(batiment?.etat ?? 'actif')
  const erreur = envoi.error ? lireErreur(envoi.error) : null

  async function soumettre() {
    const valeurs = { nom, capacite: capacite === '' ? null : Number(capacite) }
    try {
      if (batiment) {
        await envoi.mutateAsync({ path: `/batiments/${batiment.id}`, method: 'PATCH', body: { ...valeurs, etat } })
      } else {
        await envoi.mutateAsync({ path: '/batiments', body: { code, ...valeurs } })
      }
      onClose()
    } catch {
      // affichée par le formulaire
    }
  }

  return (
    <Modal titre={batiment ? `Modifier ${batiment.code}` : 'Nouveau bâtiment'} onClose={onClose}>
      <Formulaire onSubmit={soumettre} erreur={erreur?.message ?? null} envoi={envoi.isPending} action="Enregistrer" onAnnuler={onClose}>
        {!batiment && (
          <Champ label="Code" erreur={erreur?.champs.code} aide="Unique dans votre exploitation (ex. B3).">
            <input className={CLASSE_CHAMP} value={code} onChange={(e) => setCode(e.target.value)} />
          </Champ>
        )}
        <Champ label="Nom" erreur={erreur?.champs.nom}>
          <input className={CLASSE_CHAMP} value={nom} onChange={(e) => setNom(e.target.value)} />
        </Champ>
        <Champ label="Capacité (sujets)" erreur={erreur?.champs.capacite}>
          <input className={CLASSE_CHAMP} type="number" min="1" inputMode="numeric" value={capacite} onChange={(e) => setCapacite(e.target.value)} />
        </Champ>
        {batiment && (
          <Champ label="État" erreur={erreur?.champs.etat}>
            <select className={CLASSE_CHAMP} value={etat} onChange={(e) => setEtat(e.target.value)}>
              <option value="actif">Actif</option>
              <option value="hors_service">Hors service</option>
            </select>
          </Champ>
        )}
      </Formulaire>
    </Modal>
  )
}

export function BatimentsPage() {
  const { user } = useAuth()
  const donnees = useApiData<Collection<Batiment>>('/batiments')
  const [edition, setEdition] = useState<Batiment | 'nouveau' | null>(null)
  const [action, setAction] = useState<{ type: 'etat' | 'supprimer'; batiment: Batiment } | null>(null)
  const lifecycle = useEnvoi()
  const peutModifier = peutGererLots(user?.role)
  const liste = donnees.data?.data ?? []

  return (
    <div className="space-y-5">
      <Seo title="Bâtiments | Aviculture" noindex />

      <PageHeader
        titre="Bâtiments"
        sousTitre="Chaque bâtiment accueille un seul lot en cours à la fois."
        action={
          peutModifier && (
            <BoutonAction onClick={() => setEdition('nouveau')}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nouveau bâtiment
            </BoutonAction>
          )
        }
      />

      <Alerte message={donnees.error} />

      <div className="surface overflow-hidden rounded-xl">
        {donnees.loading && <Chargement />}
        {!donnees.loading && liste.length === 0 && <EtatVide message="Aucun bâtiment enregistré." />}

        <ul className="divide-line">
          {liste.map((b) => (
            <li key={b.id} className="flex items-center gap-3 px-4 py-3">
              <span className="grid h-8 w-10 shrink-0 place-items-center rounded-lg bg-[#1e2b28]/[0.05] text-xs font-semibold text-[#24654a]">{b.code}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{b.nom}</p>
                <p className="truncate text-xs text-wool">
                  {formatNombre(b.capacite)} places · {b.lot_actif ? `lot en cours : ${b.lot_actif}` : 'aucun lot en cours'}
                </p>
              </div>
              <span className={`pill ${b.etat === 'actif' ? 'pill-ok' : 'pill-late'}`}>{b.etat === 'actif' ? 'Actif' : 'Hors service'}</span>
              {peutModifier && !b.lot_actif && (
                <button type="button" onClick={() => setAction({ type: 'etat', batiment: b })} title={b.etat === 'actif' ? 'Mettre hors service' : 'Remettre en service'} className="btn-quiet grid h-7 w-7 place-items-center rounded-lg">
                  {b.etat === 'actif' ? <Archive className="h-3.5 w-3.5"/> : <ArchiveRestore className="h-3.5 w-3.5"/>}
                </button>
              )}
              {peutModifier && b.peut_supprimer && (
                <button type="button" onClick={() => setAction({ type: 'supprimer', batiment: b })} aria-label={`Supprimer ${b.nom}`} title="Supprimer le bâtiment sans historique" className="btn-quiet grid h-7 w-7 place-items-center rounded-lg text-[#a84436]">
                  <Trash2 className="h-3.5 w-3.5"/>
                </button>
              )}
              {peutModifier && (
                <button type="button" onClick={() => setEdition(b)} aria-label={`Modifier ${b.nom}`} className="btn-quiet grid h-7 w-7 place-items-center rounded-lg">
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>

      {edition && <FormulaireBatiment batiment={edition === 'nouveau' ? null : edition} onClose={() => setEdition(null)} />}
      {action && <ActionDialog titre={action.type === 'supprimer' ? 'Supprimer ce bâtiment ?' : (action.batiment.etat === 'actif' ? 'Mettre ce bâtiment hors service ?' : 'Remettre ce bâtiment en service ?')} description={action.type === 'supprimer' ? 'La suppression est définitive et n’est autorisée que si aucun lot n’a jamais été rattaché à ce bâtiment.' : 'Le bâtiment sera conservé dans l’historique. Il ne pourra pas accueillir de nouveau lot tant qu’il est hors service.'} action={action.type === 'supprimer' ? 'Supprimer' : 'Confirmer'} pending={lifecycle.isPending} error={lifecycle.error instanceof Error ? lifecycle.error.message : null} onClose={() => setAction(null)} onConfirm={async () => { try { if (action.type === 'supprimer') await lifecycle.mutateAsync({ path: `/batiments/${action.batiment.id}`, method: 'DELETE' }); else await lifecycle.mutateAsync({ path: `/batiments/${action.batiment.id}`, method: 'PATCH', body: { etat: action.batiment.etat === 'actif' ? 'hors_service' : 'actif' } }); setAction(null) } catch { /* erreur affichée */ } }} />}
    </div>
  )
}
