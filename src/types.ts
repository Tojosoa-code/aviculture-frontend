export type Role = 'administrateur' | 'responsable' | 'technicien'

export interface User {
  id: number
  name: string
  email: string
  role: Role
  exploitation_id: number
  exploitation?: string | null
}

export interface StockResume {
  id: number
  nom: string
  unite: string
  quantite_disponible: number
  seuil_minimum: number
  critique: boolean
}

export interface DashboardStats {
  batiments: number
  lots_actifs: number
  stocks?: StockResume[]
  alertes: {
    stocks_critiques: number
    vaccinations_en_retard: number
  }
  activites_recentes?: { date: string; type: string; lot: string; par: string }[]
  finances?: {
    depenses: number
    recettes: number
    marge: number
  }
  marge_par_lot?: { lot: string; recettes: number; depenses: number; marge: number }[]
  taux_vaccinations_dans_les_delais?: number | null
  tendance_mensuelle?: { mois: string; label: string; depenses: number; recettes: number }[]
}

export interface Lot {
  id: number
  nom: string
  date_debut: string
  date_fin_prevue: string
  effectif_initial: number
  type_production: 'chair' | 'ponte' | string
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

export interface MouvementStock {
  id: number
  intrant_id: number
  type: 'stock_initial' | 'entree' | 'sortie' | 'consommation' | string
  quantite: number
  date: string
  activite?: { type: string; description: string | null; lot: string | null } | null
}

export interface Intrant {
  id: number
  nom: string
  categorie: string
  unite: string
  quantite_disponible: number
  seuil_minimum: number
}

export interface Batiment {
  id: number
  code: string
  nom: string
  capacite: number
  etat: 'actif' | 'hors_service'
  lot_actif?: string | null
}

export interface Utilisateur {
  id: number
  name: string
  email: string
  role: Role
}

export interface Activite {
  id: number
  lot_id: number
  date: string
  type: string
  description: string | null
  cout: number
  par?: string
}

export interface Production {
  id: number
  lot_id: number
  date: string
  nature: string
  quantite: number
  unite: string
}

export interface Depense {
  id: number
  lot_id: number | null
  date: string
  libelle: string
  montant: number
  categorie: string
}

export interface Recette {
  id: number
  lot_id: number
  date: string
  libelle: string
  montant: number
  source: string
}

export interface NotificationItem {
  id: string
  message: string
  lue: boolean
  date: string
}

export interface Collection<T> {
  data: T[]
}

export interface Paginated<T> extends Collection<T> {
  meta: { current_page: number; last_page: number; total: number; per_page: number }
}
