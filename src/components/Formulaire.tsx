import type { FormEvent, ReactNode } from 'react'

interface FormulaireProps {
  onSubmit: () => void
  erreur: string | null
  envoi: boolean
  action: string
  onAnnuler: () => void
  children: ReactNode
}

export function Formulaire({ onSubmit, erreur, envoi, action, onAnnuler, children }: FormulaireProps) {
  function soumettre(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form onSubmit={soumettre} className="space-y-3.5" noValidate>
      {children}

      {erreur && (
        <p role="alert" className="pill-late rounded-lg px-3 py-2 text-[13px] font-medium">
          {erreur}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-1">
        <button type="button" onClick={onAnnuler} className="btn-quiet rounded-lg px-3.5 py-2 text-[13px] font-medium">
          Annuler
        </button>
        <button type="submit" disabled={envoi} className="btn-primary rounded-lg px-3.5 py-2 text-[13px]">
          {envoi ? 'Envoi…' : action}
        </button>
      </div>
    </form>
  )
}
