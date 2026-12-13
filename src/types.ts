export type Role = 'administrateur' | 'responsable' | 'technicien'

export interface User {
  id: number
  name: string
  email: string
  role: Role
  exploitation_id: number
  exploitation?: string | null
}

export interface DashboardStats {
  batiments: number
  lots_actifs: number
  alertes: {
    stocks_critiques: number
    vaccinations_en_retard: number
  }
  stocks: {
    id: number
    nom: string
    unite: string
    quantite_disponible: number
    seuil_minimum: number
    critique: boolean
  }[]
  finances?: {
    depenses: number
    recettes: number
    marge: number
  }
}

export interface Lot {
  id: number
  nom: string
  date_debut: string
  date_fin_prevue: string
  effectif_initial: number
  type_production: string
  statut: string
  batiment?: { id: number; nom: string }
}

export type EtatVaccination = 'a_venir' | 'en_retard' | 'fait' | 'fait_en_retard'

export interface Vaccination {
  id: number
  lot_id: number
  intrant?: { id: number; nom: string }
  age_prevu_jours: number
  date_limite: string
  date_realisee: string | null
  statut: string
  etat: EtatVaccination
}

export interface Intrant {
  id: number
  nom: string
  categorie: string
  unite: string
  quantite_disponible: number
  seuil_minimum: number
}

export interface Collection<T> {
  data: T[]
}
