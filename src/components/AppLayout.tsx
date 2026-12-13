import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { LogOut } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { prefetchEssentiel } from '../lib/queries'
import { navigation } from '../navigation'
import type { Role } from '../types'
import { Backdrop } from './Backdrop'
import { EggMark } from './EggMark'

const ROLE_LABEL: Record<Role, string> = {
  administrateur: 'Administrateur',
  responsable: 'Responsable',
  technicien: 'Technicien',
}

export function AppLayout() {
  const { user, logout } = useAuth()
  const queryClient = useQueryClient()

  useEffect(() => {
    prefetchEssentiel(queryClient)
  }, [queryClient])

  const initiale = (user?.exploitation ?? user?.name ?? 'A').charAt(0).toUpperCase()

  return (
    <>
      <Backdrop />

      <div className="mx-auto grid min-h-screen max-w-7xl md:grid-cols-[17rem_1fr] md:gap-2 md:px-3">
        <aside className="glass-deep sticky top-4 hidden h-[calc(100vh-2rem)] flex-col rounded-3xl p-4 md:my-4 md:flex">
          <Link to="/app" className="flex items-center gap-2.5 px-2 pb-5 pt-2">
            <EggMark />
            <span className="text-lg font-semibold tracking-tight">Aviculture</span>
          </Link>

          <div className="mb-4 flex items-center gap-3 rounded-2xl bg-white/55 p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#2e7d5b] text-sm font-semibold text-white">
              {initiale}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight">
                {user?.exploitation ?? 'Mon exploitation'}
              </p>
              <p className="text-xs text-wool">{user ? ROLE_LABEL[user.role] : ''}</p>
            </div>
          </div>

          <nav aria-label="Navigation principale" className="flex flex-1 flex-col gap-1">
            {navigation.map(({ to, label, icon: Icone, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-white/80 text-[#24654a] shadow-sm' : 'text-wool hover:bg-white/50'
                  }`
                }
              >
                <Icone className="h-[18px] w-[18px]" aria-hidden="true" />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="rounded-2xl bg-white/55 p-3">
            <p className="truncate text-sm font-medium">{user?.name}</p>
            <p className="truncate text-xs text-wool">{user?.email}</p>
            <button
              onClick={logout}
              className="btn-quiet mt-3 flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-medium"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Se déconnecter
            </button>
          </div>
        </aside>

        <main className="min-w-0 px-4 pb-28 pt-6 md:px-8 md:pb-10 md:pt-8">
          <Outlet />
        </main>
      </div>

      <nav
        aria-label="Navigation principale"
        className="glass-deep fixed inset-x-4 bottom-4 z-20 flex items-center justify-around rounded-3xl p-2 md:hidden"
      >
        {navigation.map(({ to, short, icon: Icone, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex min-w-[4rem] flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[11px] font-medium ${isActive ? 'bg-white/80 text-[#24654a]' : 'text-wool'
              }`
            }
          >
            <Icone className="h-5 w-5" aria-hidden="true" />
            {short}
          </NavLink>
        ))}
        <button
          onClick={logout}
          className="text-wool flex min-w-[4rem] flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[11px] font-medium"
        >
          <LogOut className="h-5 w-5" aria-hidden="true" />
          Quitter
        </button>
      </nav>
    </>
  )
}
