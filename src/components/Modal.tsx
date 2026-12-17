import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  titre: string
  onClose: () => void
  children: ReactNode
}

export function Modal({ titre, onClose, children }: ModalProps) {
  useEffect(() => {
    const surEchap = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', surEchap)
    return () => document.removeEventListener('keydown', surEchap)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-end bg-[#1e2b28]/30 p-0 sm:place-items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={titre}
        className="surface max-h-[90vh] w-full overflow-y-auto rounded-t-2xl p-5 shadow-2xl sm:max-w-md sm:rounded-2xl"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="t-section">{titre}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="grid h-7 w-7 place-items-center rounded-lg text-wool hover:bg-[#1e2b28]/[0.06]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
