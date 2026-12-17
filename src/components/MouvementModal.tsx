import { useState } from 'react'
import { Champ, CLASSE_CHAMP } from './Champ'
import { Formulaire } from './Formulaire'
import { Modal } from './Modal'
import { lireErreur } from '../lib/erreurs'
import { formatNombre } from '../lib/format'
import { useEnvoi } from '../lib/useEnvoi'
import type { Intrant } from '../types'

const TYPES = [
  { valeur: 'entree', label: 'Entrée (achat, livraison)' },
  { valeur: 'sortie', label: 'Sortie (perte, don)' },
  { valeur: 'stock_initial', label: 'Stock initial' },
]

export function MouvementModal({ intrant, onClose }: { intrant: Intrant; onClose: () => void }) {
  const envoi = useEnvoi()
  const [type, setType] = useState('entree')
  const [quantite, setQuantite] = useState('')
  const erreur = envoi.error ? lireErreur(envoi.error) : null

  async function soumettre() {
    try {
      await envoi.mutateAsync({
        path: `/intrants/${intrant.id}/mouvements`,
        body: { type, quantite: Number(quantite) },
      })
      onClose()
    } catch {
      // l'erreur est affichée par le formulaire
    }
  }

  return (
    <Modal titre={`Mouvement : ${intrant.nom}`} onClose={onClose}>
      <Formulaire onSubmit={soumettre} erreur={erreur?.message ?? null} envoi={envoi.isPending} action="Enregistrer" onAnnuler={onClose}>
        <p className="text-xs text-wool">
          En stock : {formatNombre(intrant.quantite_disponible)} {intrant.unite}. Une sortie qui ferait passer le stock sous zéro est refusée.
        </p>
        <Champ label="Type" erreur={erreur?.champs.type}>
          <select className={CLASSE_CHAMP} value={type} onChange={(e) => setType(e.target.value)}>
            {TYPES.map((t) => (
              <option key={t.valeur} value={t.valeur}>
                {t.label}
              </option>
            ))}
          </select>
        </Champ>
        <Champ label={`Quantité (${intrant.unite})`} erreur={erreur?.champs.quantite}>
          <input className={CLASSE_CHAMP} type="number" step="any" min="0" inputMode="decimal" value={quantite} onChange={(e) => setQuantite(e.target.value)} />
        </Champ>
      </Formulaire>
    </Modal>
  )
}
