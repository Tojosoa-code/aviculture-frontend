import type { ReactNode } from 'react'

interface ChampProps {
  label: string
  erreur?: string
  aide?: string
  children: ReactNode
}

export function Champ({ label, erreur, aide, children }: ChampProps) {
  return (
    <label className="block">
      <span className="t-label text-wool">{label}</span>
      <span className="mt-1 block">{children}</span>
      {aide && !erreur && <span className="mt-1 block text-xs text-wool">{aide}</span>}
      {erreur && <span className="mt-1 block text-xs font-medium text-[#a3302a]">{erreur}</span>}
    </label>
  )
}

export const CLASSE_CHAMP = 'field rounded-lg px-3 py-2 text-[13px]'
