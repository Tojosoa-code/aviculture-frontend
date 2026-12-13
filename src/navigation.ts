import { LayoutDashboard, Warehouse } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  short: string
  icon: LucideIcon
  end?: boolean
}

export const navigation: NavItem[] = [
  { to: '/app', label: 'Tableau de bord', short: 'Accueil', icon: LayoutDashboard, end: true },
  { to: '/app/stocks', label: 'Stocks', short: 'Stocks', icon: Warehouse },
]
