const JOUR_MS = 86_400_000

function debutDeJour(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

export function parseJour(jour: string): Date {
  return new Date(`${jour}T00:00:00`)
}

export function joursEntre(depuis: Date, jusqua: Date): number {
  return Math.round((debutDeJour(jusqua) - debutDeJour(depuis)) / JOUR_MS)
}

export function aujourdhuiISO(): string {
  const d = new Date()
  const mois = String(d.getMonth() + 1).padStart(2, '0')
  const jour = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mois}-${jour}`
}
