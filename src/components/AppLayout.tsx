import { useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  Bell, Bird, ChevronDown, CircleHelp, LayoutDashboard,
  LogOut, Menu, Package, ShieldCheck, Users, Wallet, Warehouse, X,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { prefetchEssentiel } from '../lib/queries'
import type { Role } from '../types'

const ROLE_LABEL: Record<Role, string> = {
  administrateur: 'Administrateur', responsable: 'Responsable', technicien: 'Technicien',
}

type NavEntry = { to: string; label: string; icon: typeof LayoutDashboard; end?: boolean; roles?: Role[] }
const NAV_GROUPS: { label: string; items: NavEntry[] }[] = [
  {
    label: 'PILOTAGE',
    items: [
      { to: '/app', label: 'Vue générale', icon: LayoutDashboard, end: true },
      { to: '/app/lots', label: 'Lots & cycles', icon: Bird },
      { to: '/app/batiments', label: 'Bâtiments', icon: Warehouse },
    ],
  },
  {
    label: 'OPÉRATIONS',
    items: [
      { to: '/app/stocks', label: 'Stocks & intrants', icon: Package },
      { to: '/app/notifications', label: 'Notifications', icon: Bell },
    ],
  },
  {
    label: 'ANALYSE & CONTRÔLE',
    items: [
      { to: '/app/finances', label: 'Finances', icon: Wallet, roles: ['administrateur', 'responsable'] as Role[] },
      { to: '/app/registre', label: 'Registre sécurisé', icon: ShieldCheck, roles: ['administrateur', 'responsable'] as Role[] },
    ],
  },
  {
    label: 'ADMINISTRATION',
    items: [{ to: '/app/utilisateurs', label: 'Équipe & accès', icon: Users, roles: ['administrateur'] as Role[] }],
  },
]

export function AppLayout() {
  const { user, logout } = useAuth()
  const queryClient = useQueryClient()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => { prefetchEssentiel(queryClient) }, [queryClient])
  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  const groupes = useMemo(() => NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((item) => !item.roles || (user && item.roles.includes(user.role))),
  })).filter((g) => g.items.length > 0), [user])

  const initiale = (user?.name ?? 'A').trim().charAt(0).toUpperCase()
  const date = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

  const sidebar = (
    <>
      <div className="brand-lockup">
        <div className="brand-symbol"><Bird size={20} strokeWidth={2.3} /></div>
        <div><div className="brand-name">aviculture<span>.</span></div><div className="brand-subtitle">POULTRY MANAGEMENT</div></div>
      </div>
      <div className="farm-switcher">
        <div className="farm-avatar">{(user?.exploitation ?? 'E').charAt(0).toUpperCase()}</div>
        <div className="farm-meta"><strong>{user?.exploitation ?? 'Mon exploitation'}</strong><span>{ROLE_LABEL[user?.role ?? 'technicien']}</span></div>
        <ChevronDown size={15} className="farm-chevron" />
      </div>
      <nav aria-label="Navigation principale" className="sidebar-nav">
        {groupes.map((g) => <div className="nav-group" key={g.label}>
          <p className="nav-group-label">{g.label}</p>
          {g.items.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={17} strokeWidth={1.9} /><span>{label}</span>
            {label === 'Notifications' && <span className="nav-live-dot" />}
          </NavLink>)}
        </div>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-help"><div className="help-icon"><CircleHelp size={17}/></div><div><strong>Besoin d'aide ?</strong><span>Guide de présentation</span></div></div>
        <div className="user-profile">
          <div className="user-avatar">{initiale}</div>
          <div className="user-meta"><strong>{user?.name}</strong><span>{user?.email}</span></div>
          <button className="icon-button logout-button" onClick={logout} title="Se déconnecter" aria-label="Se déconnecter"><LogOut size={17}/></button>
        </div>
      </div>
    </>
  )

  return <div className="app-shell">
    <aside className="app-sidebar">{sidebar}</aside>
    {mobileOpen && <div className="mobile-sidebar-wrap"><button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Fermer le menu"/><aside className="app-sidebar mobile-sidebar"><button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Fermer"><X size={20}/></button>{sidebar}</aside></div>}
    <main className="app-main">
      <header className="topbar">
        <div className="topbar-left"><button className="icon-button mobile-menu-button" onClick={() => setMobileOpen(true)} aria-label="Ouvrir le menu"><Menu size={20}/></button><div className="breadcrumb"><span>Exploitation</span><span className="breadcrumb-slash">/</span><strong>{location.pathname === '/app' ? 'Vue générale' : (NAV_GROUPS.flatMap((g) => g.items).find((item) => item.to === location.pathname)?.label ?? 'Gestion')}</strong></div></div>
        <div className="topbar-right"><div className="topbar-date">{date}</div><Link to="/app/notifications" className="icon-button topbar-bell" aria-label="Notifications"><Bell size={18}/></Link><div className="topbar-user"><div className="user-avatar small">{initiale}</div><span>{user?.name}</span></div></div>
      </header>
      <div className="page-content"><Outlet /></div>
      <footer className="app-footer"><span>AVICULTURE MANAGEMENT</span><span>Gestion claire. Élevage maîtrisé.</span></footer>
    </main>
  </div>
}
