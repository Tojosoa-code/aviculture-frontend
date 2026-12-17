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

export function formatJourCourt(jour: string): string {
  return new Date(`${jour}T00:00:00`).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
  })
}

export function formatDateHeure(valeur: string): string {
  return new Date(valeur.replace(' ', 'T')).toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function pluriel(n: number, mot: string): string {
  return `${n} ${mot}${n > 1 ? 's' : ''}`
}

export function libelle(code: string): string {
  const texte = code.replace(/_/g, ' ')
  return texte.charAt(0).toUpperCase() + texte.slice(1)
}
