import { ApiError } from './api'

export interface ErreurFormulaire {
  message: string
  champs: Record<string, string>
}

export function lireErreur(error: unknown): ErreurFormulaire {
  if (error instanceof ApiError) {
    const champs: Record<string, string> = {}
    for (const [nom, messages] of Object.entries(error.errors)) {
      champs[nom] = messages[0]
    }
    const premier = Object.values(champs)[0]
    return { message: error.status === 422 ? (premier ?? error.message) : error.message, champs }
  }
  return { message: 'Impossible de joindre le serveur.', champs: {} }
}
