import { useState } from 'react'
import { Power, PowerOff, Pencil, Plus } from 'lucide-react'
import { Champ, CLASSE_CHAMP } from '../components/Champ'
import { ActionDialog } from '../components/ActionDialog'
import { Formulaire } from '../components/Formulaire'
import { Modal } from '../components/Modal'
import { Alerte, BoutonAction, Chargement, EtatVide, PageHeader } from '../components/PageHeader'
import { Seo } from '../components/Seo'
import { lireErreur } from '../lib/erreurs'
import { useAuth } from '../auth/useAuth'
import { useApiData } from '../lib/useApiData'
import { useEnvoi } from '../lib/useEnvoi'
import type { Collection, Role, Utilisateur } from '../types'

const ROLES: { valeur: Role; label: string }[] = [
  { valeur: 'administrateur', label: 'Administrateur' },
  { valeur: 'responsable', label: 'Responsable' },
  { valeur: 'technicien', label: 'Technicien' },
]

function FormulaireUtilisateur({ utilisateur, onClose }: { utilisateur: Utilisateur | null; onClose: () => void }) {
  const envoi = useEnvoi()
  const [name, setName] = useState(utilisateur?.name ?? '')
  const [email, setEmail] = useState(utilisateur?.email ?? '')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>(utilisateur?.role ?? 'technicien')
  const erreur = envoi.error ? lireErreur(envoi.error) : null

  async function soumettre() {
    try {
      if (utilisateur) {
        const body: Record<string, unknown> = { name, role }
        if (password) body.password = password
        await envoi.mutateAsync({ path: `/utilisateurs/${utilisateur.id}`, method: 'PATCH', body })
      } else {
        await envoi.mutateAsync({ path: '/utilisateurs', body: { name, email, password, role } })
      }
      onClose()
    } catch {
      // affichée par le formulaire
    }
  }

  return (
    <Modal titre={utilisateur ? `Modifier ${utilisateur.name}` : 'Nouvel utilisateur'} onClose={onClose}>
      <Formulaire onSubmit={soumettre} erreur={erreur?.message ?? null} envoi={envoi.isPending} action="Enregistrer" onAnnuler={onClose}>
        <Champ label="Nom" erreur={erreur?.champs.name}>
          <input className={CLASSE_CHAMP} value={name} onChange={(e) => setName(e.target.value)} />
        </Champ>
        {!utilisateur && (
          <Champ label="Adresse e-mail" erreur={erreur?.champs.email}>
            <input className={CLASSE_CHAMP} type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Champ>
        )}
        <Champ
          label={utilisateur ? 'Nouveau mot de passe (facultatif)' : 'Mot de passe'}
          erreur={erreur?.champs.password}
          aide="8 caractères minimum."
        >
          <input className={CLASSE_CHAMP} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Champ>
        <Champ label="Rôle" erreur={erreur?.champs.role}>
          <select className={CLASSE_CHAMP} value={role} onChange={(e) => setRole(e.target.value as Role)}>
            {ROLES.map((r) => (
              <option key={r.valeur} value={r.valeur}>
                {r.label}
              </option>
            ))}
          </select>
        </Champ>
      </Formulaire>
    </Modal>
  )
}

export function UtilisateursPage() {
  const { user } = useAuth()
  const donnees = useApiData<Collection<Utilisateur>>('/utilisateurs')
  const lifecycle = useEnvoi()
  const [cibleAction, setCibleAction] = useState<Utilisateur | null>(null)
  const [edition, setEdition] = useState<Utilisateur | 'nouveau' | null>(null)
  const liste = donnees.data?.data ?? []

  return (
    <div className="space-y-5">
      <Seo title="Utilisateurs | Aviculture" noindex />

      <PageHeader
        titre="Utilisateurs"
        sousTitre="Qui peut faire quoi dans votre exploitation."
        action={
          <BoutonAction onClick={() => setEdition('nouveau')}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Nouvel utilisateur
          </BoutonAction>
        }
      />

      <Alerte message={donnees.error} />

      <div className="surface overflow-hidden rounded-xl">
        {donnees.loading && <Chargement />}
        {!donnees.loading && liste.length === 0 && <EtatVide message="Aucun utilisateur." />}

        <ul className="divide-line">
          {liste.map((u) => (
            <li key={u.id} className="flex items-center gap-3 px-4 py-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#2e7d5b] text-sm font-semibold text-white">{u.name.charAt(0).toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{u.name}</p>
                <p className="truncate text-xs text-wool">{u.email}</p>
              </div>
              <span className="pill pill-idle">{ROLES.find((r) => r.valeur === u.role)?.label}</span>
              <span className={`pill ${u.actif ? 'pill-ok' : 'pill-late'}`}>{u.actif ? 'Actif' : 'Désactivé'}</span>
              {user?.id !== u.id && <button type="button" onClick={() => setCibleAction(u)} title={u.actif ? 'Désactiver le compte' : 'Réactiver le compte'} aria-label={u.actif ? `Désactiver ${u.name}` : `Réactiver ${u.name}`} className="btn-quiet grid h-7 w-7 place-items-center rounded-lg">{u.actif ? <PowerOff className="h-3.5 w-3.5"/> : <Power className="h-3.5 w-3.5"/>}</button>}
              <button type="button" onClick={() => setEdition(u)} aria-label={`Modifier ${u.name}`} className="btn-quiet grid h-7 w-7 place-items-center rounded-lg">
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {edition && <FormulaireUtilisateur utilisateur={edition === 'nouveau' ? null : edition} onClose={() => setEdition(null)} />}
      {cibleAction && <ActionDialog titre={cibleAction.actif ? 'Désactiver ce compte ?' : 'Réactiver ce compte ?'} description={cibleAction.actif ? 'L’utilisateur ne pourra plus se connecter. Ses historiques et opérations restent conservés. Ses sessions et jetons actuels seront révoqués.' : 'L’utilisateur pourra de nouveau se connecter avec ses identifiants.'} action={cibleAction.actif ? 'Désactiver' : 'Réactiver'} pending={lifecycle.isPending} error={lifecycle.error instanceof Error ? lifecycle.error.message : null} onClose={() => setCibleAction(null)} onConfirm={async () => { try { await lifecycle.mutateAsync({ path: `/utilisateurs/${cibleAction.id}`, method: 'PATCH', body: { actif: !cibleAction.actif } }); setCibleAction(null) } catch { /* erreur affichée */ } }} />}
    </div>
  )
}
