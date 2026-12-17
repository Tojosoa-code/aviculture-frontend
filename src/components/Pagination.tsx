import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  page: number
  derniere: number
  total: number
  onChange: (page: number) => void
}

export function Pagination({ page, derniere, total, onChange }: PaginationProps) {
  if (derniere <= 1) return null

  const bouton = 'btn-quiet grid h-8 w-8 place-items-center rounded-lg disabled:opacity-40'

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs text-wool">
      <span>
        Page {page} sur {derniere} · {total} lignes
      </span>
      <div className="flex gap-1.5">
        <button type="button" className={bouton} disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Page précédente">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button type="button" className={bouton} disabled={page >= derniere} onClick={() => onChange(page + 1)} aria-label="Page suivante">
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
