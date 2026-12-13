export function formatMontant(valeur: number): string {
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(valeur)} Ar`
}

export function formatNombre(valeur: number): string {
  return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(valeur)
}

export function formatJour(jour: string): string {
  return new Date(`${jour}T00:00:00`).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
