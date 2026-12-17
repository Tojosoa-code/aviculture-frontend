import type { ReactNode } from 'react'

interface PageHeaderProps {
  titre: string
  sousTitre?: string
  action?: ReactNode
}

export function PageHeader({ titre, sousTitre, action }: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="t-page">{titre}</h1>
        {sousTitre && <p className="t-small mt-1 text-wool">{sousTitre}</p>}
      </div>
      {action}
    </header>
  )
}

export function BoutonAction({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px]">
      {children}
    </button>
  )
}

export function Alerte({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <p role="alert" className="pill-late rounded-lg px-3 py-2 text-[13px] font-medium">
      {message}
    </p>
  )
}

export function EtatVide({ message }: { message: string }) {
  return <p className="px-4 py-8 text-center text-[13px] text-wool">{message}</p>
}

export function Chargement() {
  return <div className="h-24 animate-pulse bg-[#1e2b28]/[0.03]" />
}
