import { useState } from 'react'
import type { FormEvent } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Modal } from './Modal'

interface ActionDialogProps {
  titre: string
  description: string
  action: string
  requiresReason?: boolean
  pending?: boolean
  error?: string | null
  onClose: () => void
  onConfirm: (motif?: string) => Promise<void> | void
}

export function ActionDialog({
  titre,
  description,
  action,
  requiresReason = false,
  pending = false,
  error,
  onClose,
  onConfirm,
}: ActionDialogProps) {
  const [motif, setMotif] = useState('')

  async function confirmer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await onConfirm(requiresReason ? motif.trim() : undefined)
  }

  return (
    <Modal titre={titre} onClose={pending ? () => undefined : onClose}>
      <form onSubmit={confirmer} className="space-y-4">
        <div className="flex items-start gap-3 rounded-xl bg-[#fbf3e7] p-3 text-[#80551e]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p className="text-[13px] leading-5">{description}</p>
        </div>
        {requiresReason && (
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-wool">Motif obligatoire</span>
            <textarea
              className="field min-h-24 w-full resize-y rounded-lg px-3 py-2 text-sm"
              value={motif}
              onChange={(event) => setMotif(event.target.value)}
              minLength={5}
              maxLength={1000}
              required
              placeholder="Expliquez pourquoi cette opération doit être annulée…"
            />
          </label>
        )}
        {error && <p role="alert" className="pill-late rounded-lg px-3 py-2 text-[13px]">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" disabled={pending} onClick={onClose} className="btn-quiet rounded-lg px-3.5 py-2 text-[13px]">Retour</button>
          <button
            type="submit"
            disabled={pending || (requiresReason && motif.trim().length < 5)}
            className="inline-flex items-center justify-center rounded-lg bg-[#a84436] px-3.5 py-2 text-[13px] font-semibold text-white transition hover:bg-[#8f392e] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? 'Traitement…' : action}
          </button>
        </div>
      </form>
    </Modal>
  )
}
