import {
  Bell,
  Building2,
  LayoutDashboard,
  Users,
  Wallet,
  Warehouse,
  Bird,
  ShieldCheck,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Role } from './types'

export interface NavItem {
  to: string
  label: string
  short: string
  icon: LucideIcon
  end?: boolean
  roles?: Role[]
}

export const navigation: NavItem[] = [
  { to: '/app', label: 'Tableau de bord', short: 'Accueil', icon: LayoutDashboard, end: true },
  { to: '/app/lots', label: 'Lots', short: 'Lots', icon: Bird },
  { to: '/app/stocks', label: 'Stocks', short: 'Stocks', icon: Warehouse },
  { to: '/app/finances', label: 'Finances', short: 'Finances', icon: Wallet, roles: ['administrateur', 'responsable'] },
  { to: '/app/batiments', label: 'Bâtiments', short: 'Bâtiments', icon: Building2 },
  { to: '/app/utilisateurs', label: 'Utilisateurs', short: 'Équipe', icon: Users, roles: ['administrateur'] },
  { to: '/app/notifications', label: 'Notifications', short: 'Alertes', icon: Bell },
  { to: '/app/registre', label: 'Registre sécurisé', short: 'Registre', icon: ShieldCheck, roles: ['administrateur', 'responsable'] },
]

export function navigationPour(role: Role | undefined): NavItem[] {
  return navigation.filter((item) => !item.roles || (role !== undefined && item.roles.includes(role)))
}

export function peutGererLots(role: Role | undefined): boolean {
  return role === 'administrateur' || role === 'responsable'
}
